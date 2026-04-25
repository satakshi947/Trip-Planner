import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Compass, MapPin } from "lucide-react";
import { format, parseISO } from "date-fns";

export default function Explore() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const tripExplore = state.explore.filter(e => e.tripId === activeTrip.id);
  const categories = Array.from(new Set(tripExplore.map(e => e.category)));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Explore Planner</h1>
        <p className="text-muted-foreground">Things to do and see in {activeTrip.destination}</p>
      </header>

      <div className="space-y-8">
        {categories.map(category => {
          const categoryItems = tripExplore.filter(e => e.category === category);
          return (
            <div key={category} className="space-y-4">
              <h2 className="text-xl font-semibold capitalize border-b pb-2">{category.replace('-', ' ')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryItems.map(poi => (
                  <Card key={poi.id}>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Compass size={18} className="text-primary" />
                        {poi.name}
                      </CardTitle>
                      <CardDescription>Planned for {format(parseISO(poi.dayDate), "MMM d")}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{poi.notes}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
        {tripExplore.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No places to explore saved for this trip.
          </div>
        )}
      </div>
    </div>
  );
}
