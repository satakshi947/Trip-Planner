import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { format, parseISO } from "date-fns";
import { MapPin, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Trips() {
  const { state, activeTrip, setActiveTrip } = useTrip();

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Saved Trips</h1>
          <p className="text-muted-foreground">Manage your adventures</p>
        </div>
        <Button>New Trip</Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.trips.map(trip => {
          const isActive = activeTrip?.id === trip.id;
          return (
            <Card key={trip.id} className={isActive ? "border-primary shadow-sm" : ""}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-xl">{trip.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <MapPin size={14} /> {trip.destination}
                    </CardDescription>
                  </div>
                  {isActive && <Badge>Active</Badge>}
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar size={14} />
                  {format(parseISO(trip.startDate), "MMM d")} - {format(parseISO(trip.endDate), "MMM d, yyyy")}
                </div>
              </CardContent>
              <CardFooter className="flex justify-end gap-2 bg-muted/20 py-3">
                {!isActive && (
                  <Button variant="outline" size="sm" onClick={() => setActiveTrip(trip.id)}>
                    Switch to this trip
                  </Button>
                )}
                {isActive && (
                  <Button variant="secondary" size="sm" disabled>
                    Currently Viewing
                  </Button>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
