import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Star, Wifi, Coffee, Waves } from "lucide-react";

export default function Hotels() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const tripHotels = state.hotels.filter(h => h.tripId === activeTrip.id);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Hotels</h1>
        <p className="text-muted-foreground">Places to stay in {activeTrip.destination}</p>
      </header>

      <div className="space-y-4">
        {tripHotels.map(hotel => (
          <Card key={hotel.id}>
            <CardContent className="p-0">
              <div className="flex flex-col sm:flex-row">
                <div className="w-full sm:w-48 h-48 bg-muted flex items-center justify-center shrink-0">
                  <MapPin size={32} className="text-muted-foreground opacity-50" />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex gap-2 items-center mb-1">
                          <h3 className="text-xl font-bold">{hotel.name}</h3>
                          <Badge variant={hotel.tier === 'premium' ? 'default' : hotel.tier === 'mid' ? 'secondary' : 'outline'}>
                            {hotel.tier}
                          </Badge>
                        </div>
                        <div className="flex gap-1 items-center text-sm text-yellow-500 mb-3">
                          <Star size={14} fill="currentColor" />
                          <span className="font-medium text-foreground">{hotel.rating}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold">{activeTrip.currency}{hotel.pricePerNight}</div>
                        <div className="text-xs text-muted-foreground">per night</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {hotel.amenities.map(amenity => (
                        <span key={amenity} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-md flex items-center gap-1">
                          {amenity === "WiFi" && <Wifi size={12} />}
                          {amenity === "Breakfast included" && <Coffee size={12} />}
                          {amenity === "Pool" && <Waves size={12} />}
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end mt-4 sm:mt-0">
                    <Button variant={hotel.addedToTrip ? "outline" : "default"}>
                      {hotel.addedToTrip ? "Added to Trip" : "Add to Trip"}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {tripHotels.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No hotels saved for this trip.
          </div>
        )}
      </div>
    </div>
  );
}
