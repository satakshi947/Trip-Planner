import { z } from "zod";

export type Trip = {
  id: string;
  name: string;
  destination: string;
  startDate: string; // ISO date
  endDate: string; // ISO date
  totalBudget: number;
  currency: string;
  travellers: [string, string];
  createdAt: string; // ISO date
};

export type Place = {
  id: string;
  name: string;
  time: string;
  activity: string;
  expectedExpense: number;
  category: string;
};

export type DayPlan = {
  id: string;
  tripId: string;
  date: string; // ISO date
  places: Place[];
  notes: string;
};

export type ExpenseCategory = 'hotel' | 'food' | 'transport' | 'sightseeing' | 'shopping' | 'other';

export type Expense = {
  id: string;
  tripId: string;
  date: string; // ISO date
  category: ExpenseCategory;
  amount: number;
  paidBy: string; // references a traveller name
  splitEqually: boolean;
  note: string;
};

export type HotelTier = 'budget' | 'mid' | 'premium';

export type Hotel = {
  id: string;
  tripId: string;
  name: string;
  tier: HotelTier;
  pricePerNight: number;
  amenities: string[];
  rating: number;
  addedToTrip: boolean;
};

export type TransportMode = 'bus' | 'train' | 'flight' | 'taxi';

export type TransportOption = {
  id: string;
  tripId: string;
  mode: TransportMode;
  from: string;
  to: string;
  fare: number;
  duration: string;
  notes: string;
  addedToTrip: boolean;
  provider?: string;
  departureTime?: string;
  arrivalTime?: string;
  trainNumber?: string;
  travelClass?: string;
};

export type FoodPick = {
  id: string;
  tripId: string;
  name: string;
  type: string;
  estCost: number;
  notes: string;
  addedToTrip: boolean;
  area?: string;
};

export type ExploreCategory = 'must-see' | 'nearby' | 'hidden-gem';

export type ExplorePoi = {
  id: string;
  tripId: string;
  name: string;
  dayDate: string; // ISO date
  category: ExploreCategory;
  notes: string;
};

export type JournalEntry = {
  id: string;
  tripId: string;
  date: string; // ISO date
  mood: string;
  text: string;
  photos: string[];
};

export type PackingItem = {
  id: string;
  tripId: string;
  category: string;
  label: string;
  packed: boolean;
  custom: boolean;
};

export type AppState = {
  activeTripId: string | null;
  trips: Trip[];
  dayPlans: DayPlan[];
  expenses: Expense[];
  hotels: Hotel[];
  transport: TransportOption[];
  food: FoodPick[];
  explore: ExplorePoi[];
  journal: JournalEntry[];
  packing: PackingItem[];
};
