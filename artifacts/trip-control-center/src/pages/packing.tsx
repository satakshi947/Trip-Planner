import { useState } from "react";
import { useTrip } from "@/lib/store";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Sparkles, Loader2, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fetchRecommendations } from "@/lib/recommendations";
import type { PackingItem } from "@/lib/types";

const CATEGORIES = ["clothing", "toiletries", "documents", "electronics", "health", "accessories", "weather-gear", "other"];

export default function Packing() {
  const { state, activeTrip, togglePackingItem, addPackingItem, addPackingItems, deletePackingItem } = useTrip();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ label: "", category: "clothing" });

  if (!activeTrip) return <div>No active trip</div>;

  const tripPacking = state.packing.filter(p => p.tripId === activeTrip.id);
  const categories = Array.from(new Set(tripPacking.map(p => p.category)));
  const totalItems = tripPacking.length;
  const packedItems = tripPacking.filter(p => p.packed).length;
  const progress = totalItems > 0 ? (packedItems / totalItems) * 100 : 0;

  const suggest = async () => {
    setLoading(true);
    try {
      const items = await fetchRecommendations("packing", activeTrip.destination, activeTrip.currency);
      const mapped: PackingItem[] = items.map((it, i) => ({
        id: `pk-${activeTrip.id}-${Date.now()}-${i}`,
        tripId: activeTrip.id,
        category: it.category || "other",
        label: it.label,
        packed: false,
        custom: false,
      }));
      addPackingItems(mapped);
      toast({ title: "Packing list updated", description: `Added items for ${activeTrip.destination}.` });
    } catch (err) {
      toast({ title: "Couldn't fetch packing list", description: String(err instanceof Error ? err.message : err), variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    if (!form.label.trim()) {
      toast({ title: "Add a name", variant: "destructive" });
      return;
    }
    addPackingItem({
      id: `pk-custom-${Date.now()}`,
      tripId: activeTrip.id,
      category: form.category,
      label: form.label.trim(),
      packed: false,
      custom: true,
    });
    setForm({ label: "", category: form.category });
    setOpen(false);
    toast({ title: "Added", description: form.label });
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Packing List</h1>
          <p className="text-muted-foreground">For {activeTrip.destination}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={suggest} disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
            <span className="ml-1">Suggest for destination</span>
          </Button>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} /><span className="ml-1">Add item</span></Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add packing item</DialogTitle></DialogHeader>
              <div className="space-y-3">
                <div className="space-y-2">
                  <Label>Item</Label>
                  <Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="e.g. Hat, Sunglasses" autoFocus />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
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

      <Card>
        <CardContent className="p-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Packing Progress</span>
            <span className="text-muted-foreground">{packedItems} of {totalItems} packed</span>
          </div>
          <Progress value={progress} className="h-3" />
        </CardContent>
      </Card>

      {totalItems === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          Your packing list is empty. Tap "Suggest for destination" to get a smart starter list, or add items yourself.
        </div>
      ) : (
        <div className="space-y-8">
          {categories.map(category => {
            const categoryItems = tripPacking.filter(p => p.category === category);
            return (
              <div key={category} className="space-y-3">
                <h2 className="text-lg font-semibold capitalize border-b pb-2">{category}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {categoryItems.map(item => (
                    <div key={item.id} className="flex items-center gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group">
                      <Checkbox
                        id={`pack-${item.id}`}
                        checked={item.packed}
                        onCheckedChange={() => togglePackingItem(item.id)}
                      />
                      <label
                        htmlFor={`pack-${item.id}`}
                        className={`text-sm font-medium leading-none cursor-pointer flex-1 ${item.packed ? 'line-through text-muted-foreground' : ''}`}
                      >
                        {item.label}
                      </label>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => deletePackingItem(item.id)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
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
