import { useState } from "react";
import { useTrip } from "@/lib/store";
import { fetchRecommendations } from "@/lib/recommendations";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Star, Wifi, Coffee, Waves, RefreshCw, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { differenceInCalendarDays } from "date-fns";
import type { Hotel } from "@/lib/types";

export default function Hotels() {
  const { state, activeTrip, replaceHotelsForTrip, toggleHotelAdded, addExpense } = useTrip();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  if (!activeTrip) return <div>No active trip</div>;

  const tripHotels = state.hotels.filter(h => h.tripId === activeTrip.id);
  const nights = Math.max(1, differenceInCalendarDays(new Date(activeTrip.endDate), new Date(activeTrip.startDate)));

  const refresh = async () => {
    setLoading(true);
    try {
      const items = await fetchRecommendations("hotels", activeTrip.destination, activeTrip.currency);
      const hotels: Hotel[] = items.map((it, i) => ({
        id: `h-${activeTrip.id}-${Date.now()}-${i}`,
        tripId: activeTrip.id,
        name: it.name,
        tier: it.tier,
        pricePerNight: Math.round(Number(it.pricePerNight) || 0),
        amenities: Array.isArray(it.amenities) ? it.amenities : [],
        rating: Number(it.rating) || 0,
        addedToTrip: false,
      }));
      replaceHotelsForTrip(activeTrip.id, hotels);
      toast({ title: "Updated", description: `Loaded hotels for ${activeTrip.destination}.` });
    } catch (err) {
      toast({ title: "Couldn't fetch hotels", description: String(err instanceof Error ? err.message : err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (h: Hotel) => {
    if (!h.addedToTrip) {
      const total = h.pricePerNight * nights;
      addExpense({
        id: `exp-hotel-${h.id}`,
        tripId: activeTrip.id,
        date: activeTrip.startDate,
        category: "hotel",
        amount: total,
        paidBy: activeTrip.travellers[0],
        splitEqually: true,
        note: `${h.name} (${nights} night${nights > 1 ? "s" : ""})`,
      });
      toast({ title: "Added to trip", description: `${activeTrip.currency}${total} added to budget.` });
    } else {
      toast({ title: "Removed", description: `${h.name} removed from trip.` });
    }
    toggleHotelAdded(h.id);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Hotels</h1>
          <p className="text-muted-foreground">Places to stay in {activeTrip.destination}</p>
        </div>
        <Button onClick={refresh} disabled={loading} variant="default">
          {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
          <span className="ml-2">{tripHotels.length === 0 ? "Find hotels" : "Refresh for this destination"}</span>
        </Button>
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
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="flex gap-2 items-center mb-1 flex-wrap">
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
                        <div className="text-xs text-muted-foreground mt-1">{nights} nights · {activeTrip.currency}{hotel.pricePerNight * nights}</div>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {hotel.amenities.map(amenity => (
                        <span key={amenity} className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-md flex items-center gap-1">
                          {/Wi[-]?Fi/i.test(amenity) && <Wifi size={12} />}
                          {/breakfast/i.test(amenity) && <Coffee size={12} />}
                          {/pool|beach/i.test(amenity) && <Waves size={12} />}
                          {amenity}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-end mt-4 sm:mt-0">
                    <Button variant={hotel.addedToTrip ? "outline" : "default"} onClick={() => handleToggle(hotel)}>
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
            No hotels yet. Click "Find hotels" to load options for {activeTrip.destination}.
          </div>
        )}
      </div>
    </div>
  );
}
