export type RecKind = "hotels" | "food" | "transport" | "plan" | "packing" | "explore";

export type HotelItem = {
  name: string;
  tier: "budget" | "mid" | "premium";
  pricePerNight: number;
  amenities: string[];
  rating: number;
  area?: string;
};

export type FoodItem = {
  name: string;
  type: string;
  estCost: number;
  area?: string;
  notes: string;
};

export type TransportItem = {
  mode: "bus" | "train" | "flight" | "taxi";
  from: string;
  to: string;
  fare: number;
  duration: string;
  notes: string;
  provider?: string;
  departureTime?: string;
  arrivalTime?: string;
  trainNumber?: string;
  travelClass?: string;
};

export type TransportSubMode = "train" | "bus" | "flight" | "taxi" | "local" | "any";

export type PlanItem = {
  name: string;
  time: string;
  activity: string;
  expectedExpense: number;
  category: string;
};

export type PackingItemRec = {
  label: string;
  category: string;
};

export type ExploreItem = {
  name: string;
  category: "must-see" | "nearby" | "hidden-gem";
  notes: string;
};

type ItemMap = {
  hotels: HotelItem;
  food: FoodItem;
  transport: TransportItem;
  plan: PlanItem;
  packing: PackingItemRec;
  explore: ExploreItem;
};

export async function fetchRecommendations<K extends RecKind>(
  kind: K,
  destination: string,
  currency: string,
  fromCity?: string,
  subMode?: TransportSubMode,
): Promise<ItemMap[K][]> {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const res = await fetch(`${base}/api/recommendations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, destination, currency, fromCity, subMode }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Failed to load ${kind}`);
  }
  const data = await res.json();
  if (!Array.isArray(data?.items)) {
    throw new Error(`Unexpected response shape for ${kind}`);
  }
  return data.items as ItemMap[K][];
}
