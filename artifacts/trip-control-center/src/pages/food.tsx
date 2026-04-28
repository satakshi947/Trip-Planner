import { useState } from "react";
import { useTrip } from "@/lib/store";
import { fetchRecommendations } from "@/lib/recommendations";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, RefreshCw, Loader2, MapPin, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import type { FoodPick } from "@/lib/types";
import { zomatoCityLink, zomatoSearchLink, swiggyCityLink } from "@/lib/bookingLinks";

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
        notes: it.notes || "",
        area: it.area || undefined,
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
          <h1 className="text-2xl md:text-3xl font-bold">Food</h1>
          <p className="text-muted-foreground text-sm">Where to eat in {activeTrip.destination}</p>
        </div>
        <Button onClick={refresh} disabled={loading} size="sm">
          {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
          <span className="ml-2">{tripFood.length === 0 ? "Find picks" : "Refresh"}</span>
        </Button>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <a href={zomatoCityLink(activeTrip.destination)} target="_blank" rel="noopener noreferrer" className="block">
          <Card className="hover-elevate active-elevate-2 cursor-pointer border-dashed">
            <CardContent className="p-3 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold">Zomato</span>
              <ExternalLink size={12} className="shrink-0" />
            </CardContent>
          </Card>
        </a>
        <a href={swiggyCityLink(activeTrip.destination)} target="_blank" rel="noopener noreferrer" className="block">
          <Card className="hover-elevate active-elevate-2 cursor-pointer border-dashed">
            <CardContent className="p-3 flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold">Swiggy</span>
              <ExternalLink size={12} className="shrink-0" />
            </CardContent>
          </Card>
        </a>
      </div>

      <div className="space-y-3">
        {tripFood.map(food => (
          <Card key={food.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Utensils size={16} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-base truncate">{food.name}</h3>
                      <p className="text-xs text-muted-foreground truncate">{food.type}</p>
                    </div>
                  </div>

                  {food.area && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                      <MapPin size={12} />
                      <span>{food.area}</span>
                    </div>
                  )}
                  {food.notes && (
                    <p className="text-xs text-foreground/80 mt-2">{food.notes}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-base font-bold leading-none">{activeTrip.currency}{food.estCost}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">per person</div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
                <a href={zomatoSearchLink(food.name, activeTrip.destination)} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <ExternalLink size={12} className="mr-1" /> Find on Zomato
                  </Button>
                </a>
                <Button
                  variant={food.addedToTrip ? "outline" : "default"}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleToggle(food)}
                >
                  {food.addedToTrip ? "Added" : "Add to Trip"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {tripFood.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No food picks yet. Tap "Find picks" to load options for {activeTrip.destination}.
          </div>
        )}
      </div>
    </div>
  );
}
