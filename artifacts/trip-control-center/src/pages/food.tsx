import { useState } from "react";
import { useTrip } from "@/lib/store";
import { fetchRecommendations } from "@/lib/recommendations";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, RefreshCw, Loader2, MapPin } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { FoodPick } from "@/lib/types";

export default function Food() {
  const { state, activeTrip, replaceFoodForTrip, toggleFoodAdded, addExpense } = useTrip();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!activeTrip) return <div>No active trip</div>;

  const tripFood = state.food.filter(f => f.tripId === activeTrip.id);

  const refresh = async () => {
    setLoading(true);
    try {
      const items = await fetchRecommendations("food", activeTrip.destination, activeTrip.currency);
      const food: FoodPick[] = items.map((it, i) => ({
        id: `f-${activeTrip.id}-${Date.now()}-${i}`,
        tripId: activeTrip.id,
        name: it.name,
        type: it.type,
        estCost: Math.round(Number(it.estCost) || 0),
        notes: [it.area, it.notes].filter(Boolean).join(" — "),
        addedToTrip: false,
      }));
      replaceFoodForTrip(activeTrip.id, food);
      toast({ title: "Updated", description: `Loaded food picks for ${activeTrip.destination}.` });
    } catch (err) {
      toast({ title: "Couldn't fetch food picks", description: String(err instanceof Error ? err.message : err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (f: FoodPick) => {
    if (!f.addedToTrip) {
      const total = f.estCost * 2;
      addExpense({
        id: `exp-food-${f.id}`,
        tripId: activeTrip.id,
        date: format(new Date(), "yyyy-MM-dd"),
        category: "food",
        amount: total,
        paidBy: activeTrip.travellers[0],
        splitEqually: true,
        note: `${f.name} (for 2)`,
      });
      toast({ title: "Added to trip", description: `${activeTrip.currency}${total} added to budget.` });
    } else {
      toast({ title: "Removed", description: `${f.name} removed from trip.` });
    }
    toggleFoodAdded(f.id);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Food Planner</h1>
          <p className="text-muted-foreground">Where to eat in {activeTrip.destination}</p>
        </div>
        <Button onClick={refresh} disabled={loading}>
          {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
          <span className="ml-2">{tripFood.length === 0 ? "Find food picks" : "Refresh for this destination"}</span>
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tripFood.map(food => (
          <Card key={food.id}>
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-xl">{food.name}</CardTitle>
                  <CardDescription className="mt-1">{food.type}</CardDescription>
                </div>
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Utensils size={18} />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {food.notes && (
                <div className="text-sm text-muted-foreground mb-4 flex items-start gap-1">
                  <MapPin size={14} className="mt-0.5 shrink-0" />
                  <span>{food.notes}</span>
                </div>
              )}
              <div className="flex items-center justify-between mt-4">
                <div className="font-semibold">
                  Est: {activeTrip.currency}{food.estCost} <span className="text-xs font-normal text-muted-foreground">per person</span>
                </div>
                <Button variant={food.addedToTrip ? "outline" : "default"} size="sm" onClick={() => handleToggle(food)}>
                  {food.addedToTrip ? "Added" : "Add to Trip"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {tripFood.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No food picks yet. Click "Find food picks" to load options for {activeTrip.destination}.
          </div>
        )}
      </div>
    </div>
  );
}
