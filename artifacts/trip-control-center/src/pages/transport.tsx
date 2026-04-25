import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Plane, Bus, Train, Car } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Transport() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const tripTransport = state.transport.filter(t => t.tripId === activeTrip.id);

  const getIcon = (mode: string) => {
    switch (mode) {
      case 'flight': return <Plane size={24} />;
      case 'bus': return <Bus size={24} />;
      case 'train': return <Train size={24} />;
      case 'taxi': return <Car size={24} />;
      default: return <Car size={24} />;
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Transport</h1>
        <p className="text-muted-foreground">Getting around {activeTrip.destination}</p>
      </header>

      <div className="space-y-4">
        {tripTransport.map(transport => (
          <Card key={transport.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center">
                    {getIcon(transport.mode)}
                  </div>
                  <div>
                    <div className="font-semibold text-lg">{transport.from} → {transport.to}</div>
                    <div className="text-sm text-muted-foreground">{transport.duration} • {transport.notes}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-xl font-bold">{activeTrip.currency}{transport.fare}</div>
                  <Button variant={transport.addedToTrip ? "outline" : "default"}>
                    {transport.addedToTrip ? "Added" : "Add to Trip"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {tripTransport.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No transport options saved for this trip.
          </div>
        )}
      </div>
    </div>
  );
}
