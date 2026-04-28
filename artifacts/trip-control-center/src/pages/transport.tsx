import { useState } from "react";
import { useTrip } from "@/lib/store";
import { fetchRecommendations, type TransportSubMode } from "@/lib/recommendations";
import { Card, CardContent } from "@/components/ui/card";
import { Plane, Bus, Train, Car, MapPin, RefreshCw, Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { TransportOption } from "@/lib/types";
import { transportItemLink, transportListingLink, platformLabel } from "@/lib/bookingLinks";

const SUB_MODES: { key: TransportSubMode; label: string; Icon: typeof Train }[] = [
  { key: "train", label: "Train", Icon: Train },
  { key: "bus", label: "Bus", Icon: Bus },
  { key: "flight", label: "Flight", Icon: Plane },
  { key: "taxi", label: "Cab", Icon: Car },
  { key: "local", label: "Local", Icon: MapPin },
];

export default function Transport() {
  const { state, activeTrip, replaceTransportForTrip, toggleTransportAdded, addExpense } = useTrip();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fromCity, setFromCity] = useState("");
  const [subMode, setSubMode] = useState<TransportSubMode>("train");

  if (!activeTrip) return <div>No active trip</div>;

  const tripTransport = state.transport.filter(t => t.tripId === activeTrip.id);

  const getIcon = (mode: string) => {
    switch (mode) {
      case 'flight': return <Plane size={20} />;
      case 'bus': return <Bus size={20} />;
      case 'train': return <Train size={20} />;
      case 'taxi': return <Car size={20} />;
      default: return <Car size={20} />;
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      const items = await fetchRecommendations("transport", activeTrip.destination, activeTrip.currency, fromCity || undefined, subMode);
      const transport: TransportOption[] = items.map((it, i) => ({
        id: `t-${activeTrip.id}-${Date.now()}-${i}`,
        tripId: activeTrip.id,
        mode: it.mode,
        from: it.from,
        to: it.to,
        fare: Math.round(Number(it.fare) || 0),
        duration: it.duration,
        notes: it.notes,
        addedToTrip: false,
        provider: it.provider || undefined,
        departureTime: it.departureTime || undefined,
        arrivalTime: it.arrivalTime || undefined,
        trainNumber: it.trainNumber || undefined,
        travelClass: it.travelClass || undefined,
      }));
      replaceTransportForTrip(activeTrip.id, transport);
      toast({ title: "Updated", description: `Loaded ${subMode} options to ${activeTrip.destination}.` });
    } catch (err) {
      toast({ title: "Couldn't fetch transport", description: String(err instanceof Error ? err.message : err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (t: TransportOption) => {
    const isLocal = t.from === t.to;
    if (!t.addedToTrip) {
      const total = isLocal ? t.fare : t.fare * 2;
      const noteSuffix = isLocal ? `(${t.provider || "local"})` : "(for 2)";
      addExpense({
        id: `exp-transport-${t.id}`,
        tripId: activeTrip.id,
        date: activeTrip.startDate,
        category: "transport",
        amount: total,
        paidBy: activeTrip.travellers[0],
        splitEqually: !isLocal,
        note: isLocal ? `local: ${t.provider || t.mode} ${noteSuffix}` : `${t.mode}: ${t.from} → ${t.to} ${noteSuffix}`,
      });
      toast({ title: "Added to trip", description: `${activeTrip.currency}${total} added to budget.` });
    } else {
      toast({ title: "Removed", description: isLocal ? `${t.provider || t.mode} removed from trip.` : `${t.from} → ${t.to} removed from trip.` });
    }
    toggleTransportAdded(t.id);
  };

  const listingUrl = tripTransport[0]
    ? transportListingLink(tripTransport[0].mode, tripTransport[0].from, tripTransport[0].to)
    : null;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl md:text-3xl font-bold">Transport</h1>
        <p className="text-muted-foreground text-sm">Getting to {activeTrip.destination}</p>
      </header>

      <Card>
        <CardContent className="p-4 space-y-4">
          <div className="space-y-2">
            <Label>Mode</Label>
            <div className="grid grid-cols-5 gap-2">
              {SUB_MODES.map(({ key, label, Icon }) => {
                const active = subMode === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSubMode(key)}
                    className={`flex flex-col items-center gap-1 rounded-md border px-2 py-3 text-xs transition-colors ${
                      active
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-border bg-background text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    <Icon size={18} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            {subMode !== "local" && (
              <div className="space-y-2 flex-1 w-full">
                <Label htmlFor="fromCity">Travelling from</Label>
                <Input id="fromCity" value={fromCity} onChange={(e) => setFromCity(e.target.value)} placeholder="e.g. Mumbai, Delhi, Bangalore" />
              </div>
            )}
            {subMode === "local" && (
              <div className="space-y-1 flex-1 w-full text-xs text-muted-foreground">
                Getting around <span className="font-semibold text-foreground">{activeTrip.destination}</span> — apps, rentals, local cabs.
              </div>
            )}
            <Button onClick={refresh} disabled={loading} className="w-full sm:w-auto">
              {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
              <span className="ml-2">{tripTransport.length === 0 ? "Find options" : "Refresh"}</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {tripTransport.length > 0 && listingUrl && (
        <a href={listingUrl} target="_blank" rel="noopener noreferrer" className="block">
          <Card className="hover-elevate active-elevate-2 cursor-pointer border-dashed">
            <CardContent className="p-3 flex items-center justify-between gap-2 text-sm">
              <span className="text-muted-foreground">
                Verify live availability on <span className="font-semibold text-foreground">{platformLabel(tripTransport[0].mode)}</span>
              </span>
              <ExternalLink size={14} className="shrink-0" />
            </CardContent>
          </Card>
        </a>
      )}

      <div className="space-y-3">
        {tripTransport.map(t => {
          const itemUrl = transportItemLink(t);
          return (
            <Card key={t.id}>
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                    {getIcon(t.mode)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="min-w-0">
                        <div className="font-semibold text-base flex items-center gap-2 flex-wrap">
                          {t.provider || `${t.mode.charAt(0).toUpperCase() + t.mode.slice(1)}`}
                          {t.trainNumber && (
                            <Badge variant="secondary" className="font-mono text-[10px]">#{t.trainNumber}</Badge>
                          )}
                          {t.travelClass && (
                            <Badge variant="outline" className="text-[10px]">{t.travelClass}</Badge>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {t.from && t.to && t.from !== t.to ? `${t.from} → ${t.to}` : `Around ${t.to || activeTrip.destination}`}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold leading-none">{activeTrip.currency}{t.fare}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">
                          {t.from && t.to && t.from !== t.to ? "per person" : "starting"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                      {t.departureTime && (
                        <div>
                          <div className="text-muted-foreground">Depart</div>
                          <div className="font-medium">{t.departureTime}</div>
                        </div>
                      )}
                      {t.arrivalTime && (
                        <div>
                          <div className="text-muted-foreground">Arrive</div>
                          <div className="font-medium">{t.arrivalTime}</div>
                        </div>
                      )}
                      {t.duration && (
                        <div>
                          <div className="text-muted-foreground">Duration</div>
                          <div className="font-medium">{t.duration}</div>
                        </div>
                      )}
                    </div>

                    {t.notes && (
                      <p className="text-xs text-muted-foreground mt-3">{t.notes}</p>
                    )}

                    <div className="flex items-center justify-between gap-2 mt-3 flex-wrap">
                      {itemUrl ? (
                        <a href={itemUrl} target="_blank" rel="noopener noreferrer">
                          <Button variant="outline" size="sm" className="h-8 text-xs">
                            <ExternalLink size={12} className="mr-1" /> Verify & book
                          </Button>
                        </a>
                      ) : <span />}
                      <Button
                        variant={t.addedToTrip ? "outline" : "default"}
                        size="sm"
                        className="h-8 text-xs"
                        onClick={() => handleToggle(t)}
                      >
                        {t.addedToTrip ? "Added" : "Add to Trip"}
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {tripTransport.length === 0 && (
          <div className="text-center py-12 text-muted-foreground text-sm">
            Pick a mode and tap "Find options" for live travel choices to {activeTrip.destination}.
          </div>
        )}
      </div>
    </div>
  );
}
