export type RecKind = "hotels" | "food" | "transport";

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
};

type ItemMap = {
  hotels: HotelItem;
  food: FoodItem;
  transport: TransportItem;
};

export async function fetchRecommendations<K extends RecKind>(
  kind: K,
  destination: string,
  currency: string,
  fromCity?: string,
): Promise<ItemMap[K][]> {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const res = await fetch(`${base}/api/recommendations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, destination, currency, fromCity }),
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
