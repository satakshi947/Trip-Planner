import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Utensils, MapPin } from "lucide-react";

export default function Food() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const tripFood = state.food.filter(f => f.tripId === activeTrip.id);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Food Planner</h1>
        <p className="text-muted-foreground">Where to eat in {activeTrip.destination}</p>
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
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <Utensils size={18} />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground mb-4">
                "{food.notes}"
              </div>
              <div className="flex items-center justify-between mt-4">
                <div className="font-semibold">
                  Est: {activeTrip.currency}{food.estCost}
                </div>
                <Button variant={food.addedToTrip ? "outline" : "default"} size="sm">
                  {food.addedToTrip ? "Added" : "Add to Trip"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {tripFood.length === 0 && (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            No food recommendations saved for this trip.
          </div>
        )}
      </div>
    </div>
  );
}
