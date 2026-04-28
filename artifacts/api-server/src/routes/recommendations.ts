import { Router, type IRouter, type Request, type Response } from "express";
import { ai } from "@workspace/integrations-gemini-ai";

const router: IRouter = Router();

type RecKind = "hotels" | "food" | "transport" | "plan" | "packing" | "explore";

const KIND_INSTRUCTIONS: Record<RecKind, string> = {
  hotels: `Return 6 hotels at the destination across budget tiers. JSON shape:
{ "items": [ { "name": string, "tier": "budget" | "mid" | "premium", "pricePerNight": number, "amenities": string[], "rating": number, "area": string } ] }
Use realistic, well-known hotels actually located at the destination when possible.
Prices in the requested currency, per night. Provide 2 budget, 2 mid, 2 premium.`,

  food: `Return 8 food / restaurant recommendations at the destination. JSON shape:
{ "items": [ { "name": string, "type": string, "estCost": number, "area": string, "notes": string } ] }
Use real, recognizable local restaurants or famous local dishes. Mix cheap eats and nicer spots. estCost is per person in the requested currency.`,

  transport: `Return 6 transport options to reach the destination plus local transport tips. JSON shape:
{ "items": [ { "mode": "bus" | "train" | "flight" | "taxi", "from": string, "to": string, "fare": number, "duration": string, "notes": string } ] }
"from" should be a major nearby hub city (or major Indian metro if the destination is in India). Include at least one of each mode where realistic. Fares in the requested currency.`,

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
    const { kind, destination, currency, fromCity } = (req.body ?? {}) as {
      kind?: RecKind;
      destination?: string;
      currency?: string;
      fromCity?: string;
    };

    if (!kind || !KIND_INSTRUCTIONS[kind]) {
      return res.status(400).json({ error: "Invalid 'kind'. Must be hotels | food | transport." });
    }
    if (!destination || typeof destination !== "string" || !destination.trim()) {
      return res.status(400).json({ error: "'destination' is required." });
    }

    const cur = (currency ?? "₹").trim() || "₹";
    const dest = destination.trim();
    const origin = (fromCity ?? "").trim();

    const prompt = `You are a knowledgeable travel assistant. The traveller is going to: ${dest}.
${origin ? `Departure / nearest hub city: ${origin}.` : ""}
Currency: ${cur}.

${KIND_INSTRUCTIONS[kind]}

Return ONLY valid JSON matching the shape above. Do not include any commentary, markdown fences, or extra fields. All numeric prices must be plain numbers (no currency symbols, no commas).`;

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
