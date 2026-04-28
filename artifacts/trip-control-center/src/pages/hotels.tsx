import { useMemo, useState } from "react";
import { useTrip } from "@/lib/store";
import { fetchRecommendations } from "@/lib/recommendations";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Wifi, Coffee, Waves, RefreshCw, Loader2, ExternalLink, MapPin, ArrowDownAZ } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import type { Hotel, HotelTier } from "@/lib/types";
import { hotelMmtLink, hotelGoogleLink } from "@/lib/bookingLinks";

function ddmmyyyy(iso: string): string {
  try {
    return format(parseISO(iso), "ddMMyyyy");
  } catch {
    return "";
  }
}

type TierFilter = HotelTier | "all";
type SortKey = "price-asc" | "price-desc" | "rating";

const TIERS: { key: TierFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "budget", label: "Budget" },
  { key: "mid", label: "Mid" },
  { key: "premium", label: "Premium" },
];

export default function Hotels() {
  const { state, activeTrip, replaceHotelsForTrip, toggleHotelAdded, addExpense } = useTrip();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [sort, setSort] = useState<SortKey>("price-asc");

  if (!activeTrip) return <div>No active trip</div>;

  const tripHotels = state.hotels.filter(h => h.tripId === activeTrip.id);
  const nights = Math.max(1, differenceInCalendarDays(new Date(activeTrip.endDate), new Date(activeTrip.startDate)));
  const mmtListing = hotelMmtLink(activeTrip.destination, ddmmyyyy(activeTrip.startDate), ddmmyyyy(activeTrip.endDate));

  const counts = useMemo(() => ({
    all: tripHotels.length,
    budget: tripHotels.filter(h => h.tier === "budget").length,
    mid: tripHotels.filter(h => h.tier === "mid").length,
    premium: tripHotels.filter(h => h.tier === "premium").length,
  }), [tripHotels]);

  const visibleHotels = useMemo(() => {
    let list = tierFilter === "all" ? [...tripHotels] : tripHotels.filter(h => h.tier === tierFilter);
    if (sort === "price-asc") list.sort((a, b) => a.pricePerNight - b.pricePerNight);
    else if (sort === "price-desc") list.sort((a, b) => b.pricePerNight - a.pricePerNight);
    else if (sort === "rating") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [tripHotels, tierFilter, sort]);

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
      toast({ title: "Updated", description: `Loaded ${hotels.length} hotels for ${activeTrip.destination}.` });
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
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Hotels</h1>
          <p className="text-muted-foreground text-sm">Stays in {activeTrip.destination} · {nights} night{nights > 1 ? "s" : ""}</p>
        </div>
        <Button onClick={refresh} disabled={loading} variant="default" size="sm">
          {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
          <span className="ml-2">{tripHotels.length === 0 ? "Find hotels" : "Refresh"}</span>
        </Button>
      </header>

      <a href={mmtListing} target="_blank" rel="noopener noreferrer" className="block">
        <Card className="hover-elevate active-elevate-2 cursor-pointer border-dashed">
          <CardContent className="p-3 flex items-center justify-between gap-2 text-sm">
            <span className="text-muted-foreground">
              Browse all hotels on <span className="font-semibold text-foreground">MakeMyTrip</span> for these dates
            </span>
            <ExternalLink size={14} className="shrink-0" />
          </CardContent>
        </Card>
      </a>

      {tripHotels.length > 0 && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {TIERS.map(t => {
              const active = tierFilter === t.key;
              const count = counts[t.key];
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTierFilter(t.key)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:bg-accent"
                  }`}
                >
                  {t.label} <span className={active ? "opacity-90" : "opacity-60"}>({count})</span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 text-xs">
            <ArrowDownAZ size={14} className="text-muted-foreground" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="bg-background border border-border rounded-md px-2 py-1 text-xs"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
            <span className="text-muted-foreground ml-auto">
              {visibleHotels.length} {visibleHotels.length === 1 ? "hotel" : "hotels"}
            </span>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {visibleHotels.map(hotel => (
          <Card key={hotel.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="text-base font-bold">{hotel.name}</h3>
                    <Badge variant={hotel.tier === 'premium' ? 'default' : hotel.tier === 'mid' ? 'secondary' : 'outline'} className="text-[10px]">
                      {hotel.tier}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 text-xs mb-2">
                    <span className="flex items-center gap-1 text-yellow-600">
                      <Star size={12} fill="currentColor" />
                      <span className="font-medium">{hotel.rating.toFixed(1)}</span>
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold leading-none">{activeTrip.currency}{hotel.pricePerNight.toLocaleString()}</div>
                  <div className="text-[10px] text-muted-foreground mt-1">per night</div>
                  <div className="text-[10px] text-muted-foreground">{nights}n · {activeTrip.currency}{(hotel.pricePerNight * nights).toLocaleString()}</div>
                </div>
              </div>

              {hotel.amenities.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {hotel.amenities.slice(0, 6).map(a => (
                    <span key={a} className="text-[10px] bg-muted text-muted-foreground px-2 py-0.5 rounded-md flex items-center gap-1">
                      {/Wi[-]?Fi/i.test(a) && <Wifi size={10} />}
                      {/breakfast/i.test(a) && <Coffee size={10} />}
                      {/pool|beach/i.test(a) && <Waves size={10} />}
                      {a}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 mt-4 flex-wrap">
                <a href={hotelGoogleLink(hotel.name, activeTrip.destination)} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="h-8 text-xs">
                    <ExternalLink size={12} className="mr-1" /> Verify & book
                  </Button>
                </a>
                <Button
                  variant={hotel.addedToTrip ? "outline" : "default"}
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => handleToggle(hotel)}
                >
                  {hotel.addedToTrip ? "Added" : "Add to Trip"}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {tripHotels.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            No hotels yet. Tap "Find hotels" to load options for {activeTrip.destination}.
          </div>
        )}
        {tripHotels.length > 0 && visibleHotels.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm flex flex-col items-center gap-2">
            <MapPin size={28} className="opacity-40" />
            No {tierFilter} hotels in this batch. Try another filter or refresh.
          </div>
        )}
      </div>
    </div>
  );
}
