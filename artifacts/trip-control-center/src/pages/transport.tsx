import { useState } from "react";
import { useTrip } from "@/lib/store";
import { fetchRecommendations } from "@/lib/recommendations";
import { Card, CardContent } from "@/components/ui/card";
import { Plane, Bus, Train, Car, RefreshCw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import type { TransportOption } from "@/lib/types";

export default function Transport() {
  const { state, activeTrip, replaceTransportForTrip, toggleTransportAdded, addExpense } = useTrip();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fromCity, setFromCity] = useState("");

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
  };

  const refresh = async () => {
    setLoading(true);
    try {
      const items = await fetchRecommendations("transport", activeTrip.destination, activeTrip.currency, fromCity || undefined);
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
      }));
      replaceTransportForTrip(activeTrip.id, transport);
      toast({ title: "Updated", description: `Loaded transport options to ${activeTrip.destination}.` });
    } catch (err) {
      toast({ title: "Couldn't fetch transport", description: String(err instanceof Error ? err.message : err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = (t: TransportOption) => {
    if (!t.addedToTrip) {
      const total = t.fare * 2;
      addExpense({
        id: `exp-transport-${t.id}`,
        tripId: activeTrip.id,
        date: activeTrip.startDate,
        category: "transport",
        amount: total,
        paidBy: activeTrip.travellers[0],
        splitEqually: true,
        note: `${t.mode}: ${t.from} → ${t.to} (for 2)`,
      });
      toast({ title: "Added to trip", description: `${activeTrip.currency}${total} added to budget.` });
    } else {
      toast({ title: "Removed", description: `${t.from} → ${t.to} removed from trip.` });
    }
    toggleTransportAdded(t.id);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Transport</h1>
          <p className="text-muted-foreground">Getting to {activeTrip.destination}</p>
        </div>
      </header>

      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row gap-3 items-end">
          <div className="space-y-2 flex-1 w-full">
            <Label htmlFor="fromCity">Travelling from (optional)</Label>
            <Input id="fromCity" value={fromCity} onChange={(e) => setFromCity(e.target.value)} placeholder="e.g. Mumbai, Delhi, Bangalore" />
          </div>
          <Button onClick={refresh} disabled={loading} className="w-full sm:w-auto">
            {loading ? <Loader2 className="animate-spin" size={16} /> : <RefreshCw size={16} />}
            <span className="ml-2">{tripTransport.length === 0 ? "Find options" : "Refresh"}</span>
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {tripTransport.map(transport => (
          <Card key={transport.id}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center shrink-0">
                    {getIcon(transport.mode)}
                  </div>
                  <div>
                    <div className="font-semibold text-lg">{transport.from} → {transport.to}</div>
                    <div className="text-sm text-muted-foreground">{transport.duration} • {transport.notes}</div>
                  </div>
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                  <div className="text-right">
                    <div className="text-xl font-bold">{activeTrip.currency}{transport.fare}</div>
                    <div className="text-xs text-muted-foreground">per person</div>
                  </div>
                  <Button variant={transport.addedToTrip ? "outline" : "default"} onClick={() => handleToggle(transport)}>
                    {transport.addedToTrip ? "Added" : "Add to Trip"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {tripTransport.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No transport options yet. Click "Find options" to load travel choices to {activeTrip.destination}.
          </div>
        )}
      </div>
    </div>
  );
}
