import { useState } from "react";
import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { format, parseISO, eachDayOfInterval } from "date-fns";
import { Plus, Trash2, Sparkles, Loader2, IndianRupee, NotebookPen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { fetchRecommendations } from "@/lib/recommendations";
import type { Place, DayPlan } from "@/lib/types";

const CATEGORIES = ["sightseeing", "food", "transport", "shopping", "leisure", "adventure"];

function AddPlaceDialog({ tripId, date, onAdd }: { tripId: string; date: string; onAdd: (place: Place) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", time: "10:00 AM", activity: "", expectedExpense: "", category: "sightseeing" });
  const { toast } = useToast();

  const reset = () => setForm({ name: "", time: "10:00 AM", activity: "", expectedExpense: "", category: "sightseeing" });

  const submit = () => {
    if (!form.name.trim()) {
      toast({ title: "Add a name", variant: "destructive" });
      return;
    }
    onAdd({
      id: `pl-${tripId}-${date}-${Date.now()}`,
      name: form.name.trim(),
      time: form.time.trim() || "—",
      activity: form.activity.trim(),
      expectedExpense: Math.round(Number(form.expectedExpense) || 0),
      category: form.category,
    });
    reset();
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) reset(); }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline"><Plus size={14} /><span className="ml-1">Add task</span></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Add to {format(parseISO(date), "MMM d")}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-2">
            <Label>Place / task name</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Anjuna Beach" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Time</Label>
              <Input value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} placeholder="9:00 AM" />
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
          <div className="space-y-2">
            <Label>Notes / activity</Label>
            <Textarea value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} placeholder="What you'll do here" />
          </div>
          <div className="space-y-2">
            <Label>Expected expense (per person)</Label>
            <Input type="number" inputMode="decimal" value={form.expectedExpense} onChange={(e) => setForm({ ...form, expectedExpense: e.target.value })} placeholder="0" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={submit}>Add</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function NotesDialog({ initial, onSave }: { initial: string; onSave: (notes: string) => void }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(initial);
  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) setText(initial); }}>
      <DialogTrigger asChild>
        <Button size="sm" variant="ghost"><NotebookPen size={14} /><span className="ml-1">Notes</span></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Day notes</DialogTitle></DialogHeader>
        <Textarea rows={5} value={text} onChange={(e) => setText(e.target.value)} placeholder="Anything to remember for this day…" />
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          <Button onClick={() => { onSave(text); setOpen(false); }}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default function Planner() {
  const { state, activeTrip, addPlaceToDay, removePlaceFromDay, setDayNotes, upsertDayPlan, addExpense } = useTrip();
  const { toast } = useToast();
  const [loadingDate, setLoadingDate] = useState<string | null>(null);

  if (!activeTrip) return <div>No active trip</div>;

  const startDate = parseISO(activeTrip.startDate);
  const endDate = parseISO(activeTrip.endDate);
  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const tripDayPlans = state.dayPlans.filter(dp => dp.tripId === activeTrip.id);

  const suggestForDay = async (dateStr: string) => {
    setLoadingDate(dateStr);
    try {
      const items = await fetchRecommendations("plan", activeTrip.destination, activeTrip.currency);
      const places: Place[] = items.map((it, i) => ({
        id: `pl-${activeTrip.id}-${dateStr}-${Date.now()}-${i}`,
        name: it.name,
        time: it.time,
        activity: it.activity,
        expectedExpense: Math.round(Number(it.expectedExpense) || 0),
        category: it.category,
      }));
      const existing = tripDayPlans.find(dp => dp.date === dateStr);
      const plan: DayPlan = {
        id: existing?.id ?? `dp-${activeTrip.id}-${dateStr}`,
        tripId: activeTrip.id,
        date: dateStr,
        places,
        notes: existing?.notes ?? "",
      };
      upsertDayPlan(plan);
      toast({ title: "Suggestions added", description: `Loaded ideas for ${format(parseISO(dateStr), "MMM d")}.` });
    } catch (err) {
      toast({ title: "Couldn't load suggestions", description: String(err instanceof Error ? err.message : err), variant: "destructive" });
    } finally {
      setLoadingDate(null);
    }
  };

  const logExpense = (place: Place, dateStr: string) => {
    if (!place.expectedExpense) {
      toast({ title: "No expense set", description: "Edit the task to add an estimated cost.", variant: "destructive" });
      return;
    }
    const total = place.expectedExpense * 2;
    const cat = ["hotel", "food", "transport", "sightseeing", "shopping", "other"].includes(place.category) ? place.category : "other";
    addExpense({
      id: `exp-plan-${place.id}`,
      tripId: activeTrip.id,
      date: dateStr,
      category: cat as any,
      amount: total,
      paidBy: activeTrip.travellers[0],
      splitEqually: true,
      note: `${place.name} (for 2)`,
    });
    toast({ title: "Logged to budget", description: `${activeTrip.currency}${total} added.` });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Trip Planner</h1>
        <p className="text-muted-foreground">Day-by-day plans for {activeTrip.destination}</p>
      </header>

      <div className="space-y-6">
        {days.map((day, index) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const plan = tripDayPlans.find(dp => dp.date === dateStr);
          const isLoading = loadingDate === dateStr;

          return (
            <Card key={dateStr} className="overflow-hidden border-l-4 border-l-primary">
              <CardHeader className="bg-muted/30 pb-3">
                <div className="flex flex-wrap justify-between items-start gap-2">
                  <div>
                    <CardTitle className="text-lg">Day {index + 1}</CardTitle>
                    <CardDescription>{format(day, "EEEE, MMMM d")}</CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" variant="secondary" onClick={() => suggestForDay(dateStr)} disabled={isLoading}>
                      {isLoading ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
                      <span className="ml-1">Suggest plan</span>
                    </Button>
                    <NotesDialog initial={plan?.notes ?? ""} onSave={(n) => { setDayNotes(activeTrip.id, dateStr, n); toast({ title: "Notes saved" }); }} />
                    <AddPlaceDialog tripId={activeTrip.id} date={dateStr} onAdd={(p) => addPlaceToDay(activeTrip.id, dateStr, p)} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {plan && plan.places.length > 0 ? (
                  <div className="space-y-3">
                    {plan.places.map((place, idx) => (
                      <div key={place.id} className="flex gap-3 items-start relative">
                        {idx !== plan.places.length - 1 && (
                          <div className="absolute left-[19px] top-10 bottom-[-12px] w-[2px] bg-border" />
                        )}
                        <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 z-10 text-sm font-semibold">
                          {idx + 1}
                        </div>
                        <div className="flex-1 pb-3 min-w-0">
                          <div className="flex justify-between items-start gap-2">
                            <div className="font-semibold text-foreground">{place.name}</div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="text-sm font-medium text-muted-foreground">{place.time}</span>
                              <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => removePlaceFromDay(activeTrip.id, dateStr, place.id)}>
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </div>
                          {place.activity && <p className="text-sm text-muted-foreground mt-1">{place.activity}</p>}
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                            <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-md capitalize">{place.category}</span>
                            {place.expectedExpense > 0 && (
                              <button
                                onClick={() => logExpense(place, dateStr)}
                                className="text-xs font-medium px-2 py-0.5 rounded-md bg-primary/10 text-primary inline-flex items-center gap-1 hover:bg-primary/20"
                                title="Log this to budget"
                              >
                                <IndianRupee size={11} />
                                {activeTrip.currency}{place.expectedExpense} pp · log
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {plan.notes && (
                      <div className="mt-4 p-3 bg-muted/50 rounded-md text-sm text-muted-foreground italic">"{plan.notes}"</div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground italic">
                    Nothing planned. Tap "Suggest plan" for ideas, or add your own.
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
