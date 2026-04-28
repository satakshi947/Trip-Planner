import { useState } from "react";
import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Compass, Sparkles, Loader2, Plus, Trash2, MapPin, Star, Gem } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fetchRecommendations } from "@/lib/recommendations";
import type { ExplorePoi, ExploreCategory } from "@/lib/types";

const CATEGORIES: { value: ExploreCategory; label: string; icon: typeof Star }[] = [
  { value: "must-see", label: "Must-See", icon: Star },
  { value: "nearby", label: "Nearby", icon: MapPin },
  { value: "hidden-gem", label: "Hidden Gem", icon: Gem },
];

export default function Explore() {
  const { state, activeTrip, replaceExploreForTrip, addExplorePoi, deleteExplorePoi } = useTrip();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{ name: string; category: ExploreCategory; notes: string }>({
    name: "", category: "must-see", notes: ""
  });

  if (!activeTrip) return <div>No active trip</div>;

  const tripExplore = state.explore.filter(e => e.tripId === activeTrip.id);

  const suggest = async () => {
    setLoading(true);
    try {
      const items = await fetchRecommendations("explore", activeTrip.destination, activeTrip.currency);
      const mapped: ExplorePoi[] = items.map((it, i) => ({
        id: `ex-${activeTrip.id}-${Date.now()}-${i}`,
        tripId: activeTrip.id,
        name: it.name,
        dayDate: "",
        category: (["must-see", "nearby", "hidden-gem"].includes(it.category) ? it.category : "must-see") as ExploreCategory,
        notes: it.notes || "",
      }));
      replaceExploreForTrip(activeTrip.id, mapped);
      toast({ title: "Famous places loaded", description: `Found ${mapped.length} spots in ${activeTrip.destination}.` });
    } catch (err) {
      toast({ title: "Couldn't fetch places", description: String(err instanceof Error ? err.message : err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    if (!form.name.trim()) {
      toast({ title: "Add a name", variant: "destructive" });
      return;
    }
    addExplorePoi({
      id: `ex-custom-${Date.now()}`,
      tripId: activeTrip.id,
      name: form.name.trim(),
      dayDate: "",
      category: form.category,
      notes: form.notes.trim(),
    });
    setForm({ name: "", category: form.category, notes: "" });
    setOpen(false);
    toast({ title: "Added to explore list" });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Explore</h1>
          <p className="text-muted-foreground">Famous places to visit in {activeTrip.destination}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={suggest} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
            <span className="ml-1">{tripExplore.length === 0 ? "Find famous places" : "Refresh suggestions"}</span>
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} /><span className="ml-1">Add place</span></Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add a place</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Place name</Label>
                  <Input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Dudhsagar Falls" />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as ExploreCategory })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Notes (optional)</Label>
                  <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="What makes it special" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button onClick={handleAdd}>Add</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {tripExplore.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground border rounded-lg">
          No places yet. Tap "Find famous places" to load top spots in {activeTrip.destination}.
        </div>
      ) : (
        <div className="space-y-8">
          {CATEGORIES.map(({ value, label, icon: Icon }) => {
            const items = tripExplore.filter(e => e.category === value);
            if (items.length === 0) return null;
            return (
              <div key={value} className="space-y-3">
                <h2 className="text-xl font-semibold flex items-center gap-2 border-b pb-2">
                  <Icon size={18} className="text-primary" />
                  {label}
                  <Badge variant="secondary" className="ml-1">{items.length}</Badge>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {items.map(poi => (
                    <Card key={poi.id} className="group">
                      <CardHeader className="pb-2">
                        <div className="flex justify-between items-start gap-2">
                          <CardTitle className="text-base flex items-start gap-2">
                            <Compass size={16} className="text-primary shrink-0 mt-0.5" />
                            <span>{poi.name}</span>
                          </CardTitle>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                            onClick={() => deleteExplorePoi(poi.id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </CardHeader>
                      {poi.notes && (
                        <CardContent className="pt-0">
                          <p className="text-sm text-muted-foreground">{poi.notes}</p>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
