import { Router, type IRouter, type Request, type Response } from "express";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

type RecKind = "hotels" | "food" | "transport" | "plan" | "packing" | "explore";
type TransportSubMode = "train" | "bus" | "flight" | "taxi" | "local" | "any";

const KIND_INSTRUCTIONS: Record<RecKind, string> = {
  hotels: `Return 12 REAL, well-known hotels actually located in the destination across budget tiers. JSON shape:
{ "items": [ { "name": string, "tier": "budget" | "mid" | "premium", "pricePerNight": number, "amenities": string[], "rating": number, "area": string } ] }
Use real hotels travellers can actually find on MakeMyTrip / Booking.com / Goibibo (e.g. Treebo, OYO Townhouse, Lemon Tree, ITC, Taj, Marriott, The Fern, Ginger, FabHotel, well-known local boutique stays and homestays).
Provide EXACTLY 4 budget (₹800-3500), 4 mid (₹3500-7000), 4 premium (₹7000-25000). Use realistic per-night prices in the requested currency. Vary prices within each tier so the user has real choices.
"area" must be a real neighborhood/locality at the destination (e.g. for Goa: "Calangute", "Anjuna", "Panjim", "Baga", "Palolem", "Candolim").
Spread hotels across DIFFERENT areas of the destination — do not put them all in one neighborhood.
Rating between 3.8 and 4.8. Amenities should match the tier (Wi-Fi, breakfast, pool, AC, parking, spa, beach access, gym, restaurant).`,

  food: `Return 8 REAL, recognizable restaurants and famous local dishes at the destination. JSON shape:
{ "items": [ { "name": string, "type": string, "estCost": number, "area": string, "notes": string } ] }
Use restaurants travellers can actually find on Zomato / Swiggy / Google Maps (e.g. for Goa: "Britto's", "Gunpowder", "Vinayak Family Restaurant", "Mum's Kitchen", "Thalassa"; for Delhi: "Karim's", "Saravana Bhavan", "Indian Accent").
"type" describes cuisine and vibe (e.g. "Goan seafood, beachside shack", "South Indian veg, no-frills").
"area" must be a real locality at the destination.
"estCost" is per person in the requested currency (typical meal cost). Mix cheap eats (₹150-400) and nicer spots (₹600-2000+).
"notes" should mention 1-2 must-try dishes.`,

  transport: `Return 6 REAL transport options. JSON shape:
{ "items": [ { "mode": "bus" | "train" | "flight" | "taxi", "from": string, "to": string, "fare": number, "duration": string, "notes": string, "provider": string, "departureTime": string, "arrivalTime": string, "trainNumber": string, "travelClass": string } ] }
Fields trainNumber and travelClass apply mainly to trains; provider applies to buses/flights/taxis. Use empty string "" if unknown.
For TRAINS: use real IRCTC train numbers and names (e.g. "12618 Mangala Lakshadweep Express", "10103 Mandovi Express"). travelClass should be like "3A", "2A", "Sleeper", "CC". Departure/arrival in 24h "HH:MM".
For BUSES: use real operators that show on RedBus / MakeMyTrip (e.g. "VRL Travels", "SRS Travels", "Orange Tours", "Kallada G4", "Paulo Travels Volvo Multi-Axle"). provider should include bus type (Volvo AC Sleeper, Non-AC Seater).
For FLIGHTS: use real airlines (IndiGo, Air India, Vistara, SpiceJet, Akasa) and realistic flight numbers in notes (e.g. "6E-2453"). Set provider to airline name.
"from" should be a major nearby hub city (or major Indian metro if destination is in India).
"fare" is per person in requested currency. Train fares: Sleeper ₹400-900, 3A ₹900-1800, 2A ₹1500-2800. Bus: ₹500-1800. Flight: ₹3000-9000.
"duration" like "12h 30m". "notes" can mention amenities (charging point, WiFi, blanket, meal) or stops.`,

  plan: `Return 5-6 suggested activities / places to visit for a single day at the destination. JSON shape:
{ "items": [ { "name": string, "time": string, "activity": string, "expectedExpense": number, "category": string } ] }
"time" should be a clock time like "9:00 AM" or "2:30 PM" arranged morning to evening.
"category" should be one of: sightseeing, food, transport, shopping, leisure, adventure.
"expectedExpense" is per person in the requested currency (0 if free).
Suggest real, well-known places at the destination.`,

  packing: `Return a destination-aware packing list of 18-25 items grouped into useful categories. JSON shape:
{ "items": [ { "label": string, "category": string } ] }
Categories should be one of: clothing, toiletries, documents, electronics, health, accessories, weather-gear.
Include weather-appropriate and activity-appropriate items based on the destination (e.g. swimwear for beaches, warm jackets for hill stations, raincoat for monsoon spots, snow gear for snowy places, sun hat / sunscreen for hot places).
Always include passport/ID, phone charger, basic medicines, toothbrush.`,

  explore: `Return 12-15 famous places, attractions, and things to do at the destination. JSON shape:
{ "items": [ { "name": string, "category": "must-see" | "nearby" | "hidden-gem", "notes": string } ] }
"must-see" = the most famous landmarks tourists visit.
"nearby" = popular spots a short trip from the destination.
"hidden-gem" = lesser-known but loved local spots.
Use real, well-known places at or around the destination. Notes should be a 1-line description (what it is, why visit).
Provide a good mix: at least 6 must-see, 3-4 nearby, 3-4 hidden-gem.`,
};

router.post("/recommendations", async (req: Request, res: Response) => {
  try {
    const { kind, destination, currency, fromCity, subMode } = (req.body ?? {}) as {
      kind?: RecKind;
      destination?: string;
      currency?: string;
      fromCity?: string;
      subMode?: TransportSubMode;
    };

    if (!kind || !KIND_INSTRUCTIONS[kind]) {
      return res.status(400).json({ error: "Invalid 'kind'." });
    }
    if (!destination || typeof destination !== "string" || !destination.trim()) {
      return res.status(400).json({ error: "'destination' is required." });
    }

    const cur = (currency ?? "₹").trim() || "₹";
    const dest = destination.trim();
    const origin = (fromCity ?? "").trim();

    let extra = "";
    if (kind === "transport" && subMode && subMode !== "any") {
      const subInstr: Record<Exclude<TransportSubMode, "any">, string> = {
        train: `IMPORTANT: ALL 6 items MUST be mode: "train". Provide 6 real, currently-running IRCTC trains from ${origin || "the nearest major Indian metro"} to a railway station near ${dest}. Include train number + name in "provider", train number alone in "trainNumber", a typical "travelClass" (Sleeper / 3A / 2A) and matching fare. Departure and arrival in 24h time.`,
        bus: `IMPORTANT: ALL 6 items MUST be mode: "bus". Provide 6 real bus operators that run from ${origin || "a major nearby city"} to ${dest} (the kind that show up on RedBus / MakeMyTrip Bus). Include operator + bus type in "provider" (e.g. "VRL Travels Volvo Multi-Axle AC Sleeper", "Paulo Travels AC Seater"). Departure/arrival in 24h time.`,
        flight: `IMPORTANT: ALL 6 items MUST be mode: "flight". Provide 6 realistic flight options from ${origin || "a major Indian metro"} to the airport nearest ${dest}. Include airline in "provider" (IndiGo, Air India, Vistara, SpiceJet, Akasa) and a sample flight number in "notes" (e.g. "6E-2453"). Departure/arrival in 24h time.`,
        taxi: `IMPORTANT: ALL 6 items MUST be mode: "taxi". Provide 6 INTERCITY taxi/cab options from ${origin || "the nearest major hub"} to ${dest} via Ola Outstation / Uber Intercity / Savaari / Zoomcar self-drive / local outstation taxi unions. provider should include service + car type (e.g. "Savaari Sedan (Dzire/Etios)", "Zoomcar Self-Drive Hatchback"). Use realistic distance-based fares for the full route. departureTime/arrivalTime can be flexible / "On demand".`,
        local: `IMPORTANT: ALL 6 items MUST be mode: "taxi" representing LOCAL transport options AT ${dest} (NOT intercity travel). from = "${dest}" and to = "${dest}". Provide 6 different real local transport choices a tourist can use to get around ${dest}, such as:
- App cabs available locally (Ola, Uber — note availability honestly; some destinations like Goa have limited Ola/Uber)
- Local taxi services / unions (e.g. for Goa: "GoaMiles app", "Goa Tourism Taxi"; for Bangalore: "Namma Yatri")
- Auto-rickshaw / tuk-tuk if applicable
- Two-wheeler rentals (e.g. Royal Brothers, Wicked Ride, local scooter rentals — typical for Goa, Hampi, Pondicherry)
- Self-drive car rentals (Zoomcar, Revv) at the destination
- Local bus / metro / rapid transit (e.g. Mumbai Local, Delhi Metro, Kadamba bus in Goa)
provider must be the actual service/company name. fare is a typical starting fare or per-day rate in the requested currency (e.g. scooter rental ₹400-700/day, GoaMiles short ride ₹150-400, full-day cab ₹2000-4000). Put unit in notes (e.g. "per day", "per 10km", "starting fare"). duration can be "On demand" or rental period like "24 hours". Skip departureTime/arrivalTime (use "").`,
      };
      extra = "\n\n" + subInstr[subMode];
    }

    const prompt = `You are a knowledgeable travel assistant who knows real-world Indian travel data (IRCTC trains, RedBus operators, Zomato restaurants, MakeMyTrip hotels). The traveller is going to: ${dest}.
${origin ? `Departure / nearest hub city: ${origin}.` : ""}
Currency: ${cur}.

${KIND_INSTRUCTIONS[kind]}${extra}

Return ONLY valid JSON matching the shape above. Do not include any commentary, markdown fences, or extra fields. All numeric prices must be plain numbers (no currency symbols, no commas). Use empty string "" for unknown text fields, never null.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: {
        responseMimeType: "application/json",
        maxOutputTokens: 8192,
      },
    });

    const text = response.text ?? "";
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      req.log.error({ err, text }, "Failed to parse Gemini JSON response");
      return res.status(502).json({ error: "Model returned invalid JSON." });
    }

    return res.json(parsed);
  } catch (err) {
    req.log.error({ err }, "recommendations route failed");
    return res.status(500).json({ error: "Failed to generate recommendations." });
  }
});

export default router;
