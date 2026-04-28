import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Trip, DayPlan, Place, Expense, Hotel, TransportOption, FoodPick, ExplorePoi, JournalEntry, PackingItem, AppState, ExpenseCategory } from "./types";
import { format, addDays } from "date-fns";

const STORE_KEY = "trip-control-center:v1";

const today = new Date();
const todayStr = format(today, "yyyy-MM-dd");
const tmrStr = format(addDays(today, 1), "yyyy-MM-dd");

const defaultTripId = "trip-1";

const defaultState: AppState = {
  activeTripId: defaultTripId,
  trips: [
    {
      id: defaultTripId,
      name: "Goa Getaway",
      destination: "Goa, India",
      startDate: format(new Date(today.getFullYear(), today.getMonth(), 1), "yyyy-MM-dd"),
      endDate: format(new Date(today.getFullYear(), today.getMonth(), 8), "yyyy-MM-dd"),
      totalBudget: 20000,
      currency: "₹",
      travellers: ["You", "Partner"],
      createdAt: todayStr,
    }
  ],
  dayPlans: [
    {
      id: "dp-1",
      tripId: defaultTripId,
      date: format(new Date(today.getFullYear(), today.getMonth(), 1), "yyyy-MM-dd"),
      places: [
        { id: "p-1", name: "Baga Beach", time: "10:00", activity: "Relaxing by the shack", expectedExpense: 500, category: "sightseeing" },
        { id: "p-2", name: "Thalassa", time: "13:30", activity: "Lunch with a view", expectedExpense: 2000, category: "food" },
      ],
      notes: "First day in Goa, take it easy."
    }
  ],
  expenses: [
    { id: "e-1", tripId: defaultTripId, date: format(new Date(today.getFullYear(), today.getMonth(), 1), "yyyy-MM-dd"), category: "transport", amount: 1200, paidBy: "You", splitEqually: true, note: "Taxi from airport" },
    { id: "e-2", tripId: defaultTripId, date: format(new Date(today.getFullYear(), today.getMonth(), 1), "yyyy-MM-dd"), category: "food", amount: 2000, paidBy: "Partner", splitEqually: true, note: "Lunch at Thalassa" },
  ],
  hotels: [
    { id: "h-1", tripId: defaultTripId, name: "Sunset Beach Resort", tier: "mid", pricePerNight: 3500, amenities: ["Pool", "Beachfront", "Breakfast included"], rating: 4.2, addedToTrip: true },
    { id: "h-2", tripId: defaultTripId, name: "Goa Backpacker Hostel", tier: "budget", pricePerNight: 800, amenities: ["WiFi", "Common Room"], rating: 4.5, addedToTrip: false },
    { id: "h-3", tripId: defaultTripId, name: "Taj Exotica", tier: "premium", pricePerNight: 15000, amenities: ["Spa", "Private Beach", "Luxury Dining"], rating: 4.9, addedToTrip: false },
  ],
  transport: [
    { id: "t-1", tripId: defaultTripId, mode: "flight", from: "Mumbai", to: "Goa", fare: 4500, duration: "1h 15m", notes: "IndiGo morning flight", addedToTrip: false },
  ],
  food: [
    { id: "f-1", tripId: defaultTripId, name: "Vinayak Family Restaurant", type: "Seafood/Local", estCost: 800, notes: "Best Goan fish thali", addedToTrip: false },
  ],
  explore: [
    { id: "ex-1", tripId: defaultTripId, name: "Chapora Fort", dayDate: format(new Date(today.getFullYear(), today.getMonth(), 2), "yyyy-MM-dd"), category: "must-see", notes: "Great sunset view" },
  ],
  journal: [
    { id: "j-1", tripId: defaultTripId, date: format(new Date(today.getFullYear(), today.getMonth(), 1), "yyyy-MM-dd"), mood: "Excited", text: "Just landed in Goa. The weather is perfect and the vibe is immaculate.", photos: [] },
  ],
  packing: [
    { id: "pk-1", tripId: defaultTripId, category: "clothing", label: "Swimwear", packed: true, custom: false },
    { id: "pk-2", tripId: defaultTripId, category: "electronics", label: "Power Bank", packed: false, custom: false },
    { id: "pk-3", tripId: defaultTripId, category: "documents", label: "ID Cards", packed: true, custom: false },
  ],
};

type StoreContextType = {
  state: AppState;
  activeTrip: Trip | undefined;
  setActiveTrip: (id: string) => void;
  updateTrip: (id: string, updates: Partial<Trip>) => void;
  addTrip: (trip: Trip) => void;
  deleteTrip: (id: string) => void;
  addExpense: (expense: Expense) => void;
  updateExpense: (id: string, updates: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  togglePackingItem: (id: string) => void;
  addPackingItem: (item: PackingItem) => void;
  deletePackingItem: (id: string) => void;
  replaceHotelsForTrip: (tripId: string, hotels: Hotel[]) => void;
  replaceFoodForTrip: (tripId: string, food: FoodPick[]) => void;
  replaceTransportForTrip: (tripId: string, transport: TransportOption[]) => void;
  toggleHotelAdded: (id: string) => void;
  toggleFoodAdded: (id: string) => void;
  toggleTransportAdded: (id: string) => void;
  upsertDayPlan: (plan: DayPlan) => void;
  addPlaceToDay: (tripId: string, date: string, place: Place) => void;
  removePlaceFromDay: (tripId: string, date: string, placeId: string) => void;
  setDayNotes: (tripId: string, date: string, notes: string) => void;
  addPackingItems: (items: PackingItem[]) => void;
  replaceExploreForTrip: (tripId: string, items: ExplorePoi[]) => void;
  addExplorePoi: (poi: ExplorePoi) => void;
  deleteExplorePoi: (id: string) => void;
};

const StoreContext = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => {
    try {
      const stored = localStorage.getItem(STORE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error("Failed to parse store from localStorage", e);
    }
    return defaultState;
  });

  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }, [state]);

  const activeTrip = state.trips.find(t => t.id === state.activeTripId);

  const setActiveTrip = (id: string) => setState(s => ({ ...s, activeTripId: id }));
  
  const updateTrip = (id: string, updates: Partial<Trip>) => setState(s => ({
    ...s, trips: s.trips.map(t => t.id === id ? { ...t, ...updates } : t)
  }));

  const addTrip = (trip: Trip) => setState(s => ({ ...s, trips: [...s.trips, trip] }));
  const deleteTrip = (id: string) => setState(s => ({ ...s, trips: s.trips.filter(t => t.id !== id) }));
  
  const addExpense = (expense: Expense) => setState(s => ({ ...s, expenses: [...s.expenses, expense] }));
  const updateExpense = (id: string, updates: Partial<Expense>) => setState(s => ({
    ...s, expenses: s.expenses.map(e => e.id === id ? { ...e, ...updates } : e)
  }));
  const deleteExpense = (id: string) => setState(s => ({ ...s, expenses: s.expenses.filter(e => e.id !== id) }));

  const togglePackingItem = (id: string) => setState(s => ({
    ...s, packing: s.packing.map(p => p.id === id ? { ...p, packed: !p.packed } : p)
  }));
  const addPackingItem = (item: PackingItem) => setState(s => ({ ...s, packing: [...s.packing, item] }));
  const deletePackingItem = (id: string) => setState(s => ({ ...s, packing: s.packing.filter(p => p.id !== id) }));

  const replaceHotelsForTrip = (tripId: string, hotels: Hotel[]) => setState(s => ({
    ...s, hotels: [...s.hotels.filter(h => h.tripId !== tripId), ...hotels]
  }));
  const replaceFoodForTrip = (tripId: string, food: FoodPick[]) => setState(s => ({
    ...s, food: [...s.food.filter(f => f.tripId !== tripId), ...food]
  }));
  const replaceTransportForTrip = (tripId: string, transport: TransportOption[]) => setState(s => ({
    ...s, transport: [...s.transport.filter(t => t.tripId !== tripId), ...transport]
  }));
  const toggleHotelAdded = (id: string) => setState(s => ({
    ...s, hotels: s.hotels.map(h => h.id === id ? { ...h, addedToTrip: !h.addedToTrip } : h)
  }));
  const toggleFoodAdded = (id: string) => setState(s => ({
    ...s, food: s.food.map(f => f.id === id ? { ...f, addedToTrip: !f.addedToTrip } : f)
  }));
  const toggleTransportAdded = (id: string) => setState(s => ({
    ...s, transport: s.transport.map(t => t.id === id ? { ...t, addedToTrip: !t.addedToTrip } : t)
  }));

  const upsertDayPlan = (plan: DayPlan) => setState(s => {
    const exists = s.dayPlans.some(dp => dp.tripId === plan.tripId && dp.date === plan.date);
    return {
      ...s,
      dayPlans: exists
        ? s.dayPlans.map(dp => dp.tripId === plan.tripId && dp.date === plan.date ? plan : dp)
        : [...s.dayPlans, plan],
    };
  });

  const addPlaceToDay = (tripId: string, date: string, place: Place) => setState(s => {
    const existing = s.dayPlans.find(dp => dp.tripId === tripId && dp.date === date);
    if (existing) {
      return {
        ...s,
        dayPlans: s.dayPlans.map(dp =>
          dp.tripId === tripId && dp.date === date
            ? { ...dp, places: [...dp.places, place] }
            : dp
        ),
      };
    }
    const newPlan: DayPlan = {
      id: `dp-${tripId}-${date}`,
      tripId, date,
      places: [place],
      notes: "",
    };
    return { ...s, dayPlans: [...s.dayPlans, newPlan] };
  });

  const removePlaceFromDay = (tripId: string, date: string, placeId: string) => setState(s => ({
    ...s,
    dayPlans: s.dayPlans.map(dp =>
      dp.tripId === tripId && dp.date === date
        ? { ...dp, places: dp.places.filter(p => p.id !== placeId) }
        : dp
    ),
  }));

  const setDayNotes = (tripId: string, date: string, notes: string) => setState(s => {
    const existing = s.dayPlans.find(dp => dp.tripId === tripId && dp.date === date);
    if (existing) {
      return {
        ...s,
        dayPlans: s.dayPlans.map(dp =>
          dp.tripId === tripId && dp.date === date ? { ...dp, notes } : dp
        ),
      };
    }
    return {
      ...s,
      dayPlans: [...s.dayPlans, { id: `dp-${tripId}-${date}`, tripId, date, places: [], notes }],
    };
  });

  const replaceExploreForTrip = (tripId: string, items: ExplorePoi[]) => setState(s => ({
    ...s, explore: [...s.explore.filter(e => e.tripId !== tripId), ...items]
  }));
  const addExplorePoi = (poi: ExplorePoi) => setState(s => ({ ...s, explore: [...s.explore, poi] }));
  const deleteExplorePoi = (id: string) => setState(s => ({ ...s, explore: s.explore.filter(e => e.id !== id) }));

  const addPackingItems = (items: PackingItem[]) => setState(s => {
    const seen = new Set(s.packing.filter(p => items[0] && p.tripId === items[0].tripId).map(p => p.label.toLowerCase().trim()));
    const fresh = items.filter(it => {
      const key = it.label.toLowerCase().trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return { ...s, packing: [...s.packing, ...fresh] };
  });

  return (
    <StoreContext.Provider value={{
      state,
      activeTrip,
      setActiveTrip,
      updateTrip,
      addTrip,
      deleteTrip,
      addExpense,
      updateExpense,
      deleteExpense,
      togglePackingItem,
      addPackingItem,
      deletePackingItem,
      replaceHotelsForTrip,
      replaceFoodForTrip,
      replaceTransportForTrip,
      toggleHotelAdded,
      toggleFoodAdded,
      toggleTransportAdded,
      upsertDayPlan,
      addPlaceToDay,
      removePlaceFromDay,
      setDayNotes,
      addPackingItems,
      replaceExploreForTrip,
      addExplorePoi,
      deleteExplorePoi,
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useTrip() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useTrip must be used within StoreProvider");
  return ctx;
}
