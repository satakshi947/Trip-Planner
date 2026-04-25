import { useState } from "react";
import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import { format, parseISO } from "date-fns";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { ExpenseCategory } from "@/lib/types";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

const CATEGORIES: ExpenseCategory[] = ['hotel', 'food', 'transport', 'sightseeing', 'shopping', 'other'];

export default function Budget() {
  const { state, activeTrip, addExpense, deleteExpense } = useTrip();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);

  const todayStr = format(new Date(), "yyyy-MM-dd");
  const [form, setForm] = useState({
    category: "food" as ExpenseCategory,
    amount: "",
    date: todayStr,
    paidBy: "",
    splitEqually: true,
    note: "",
  });

  if (!activeTrip) return <div>No active trip</div>;

  const tripExpenses = state.expenses.filter(e => e.tripId === activeTrip.id);
  const totalSpent = tripExpenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetLeft = activeTrip.totalBudget - totalSpent;
  const progress = activeTrip.totalBudget > 0 ? (totalSpent / activeTrip.totalBudget) * 100 : 0;

  const expensesByCategory = tripExpenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);
  const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));

  const expensesByDate = tripExpenses.reduce((acc, e) => {
    acc[e.date] = (acc[e.date] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);
  const barData = Object.entries(expensesByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({ date: format(parseISO(date), 'MMM d'), amount }));

  let person1Paid = 0;
  let person2Paid = 0;
  tripExpenses.forEach(e => {
    if (e.splitEqually) {
      if (e.paidBy === activeTrip.travellers[0]) person1Paid += e.amount / 2;
      else if (e.paidBy === activeTrip.travellers[1]) person2Paid += e.amount / 2;
    } else {
      if (e.paidBy === activeTrip.travellers[0]) person1Paid += e.amount;
      else if (e.paidBy === activeTrip.travellers[1]) person2Paid += e.amount;
    }
  });
  const diff = person1Paid - person2Paid;
  let balanceMessage = "All settled up.";
  if (diff > 0.01) balanceMessage = `${activeTrip.travellers[1]} owes ${activeTrip.travellers[0]} ${activeTrip.currency}${diff.toFixed(0)}`;
  else if (diff < -0.01) balanceMessage = `${activeTrip.travellers[0]} owes ${activeTrip.travellers[1]} ${activeTrip.currency}${Math.abs(diff).toFixed(0)}`;

  const resetForm = () => setForm({
    category: "food",
    amount: "",
    date: todayStr,
    paidBy: activeTrip.travellers[0],
    splitEqually: true,
    note: "",
  });

  const handleSave = () => {
    const amt = Number(form.amount);
    if (!amt || amt <= 0) {
      toast({ title: "Enter amount", description: "Please enter a valid amount.", variant: "destructive" });
      return;
    }
    addExpense({
      id: `exp-manual-${Date.now()}`,
      tripId: activeTrip.id,
      date: form.date,
      category: form.category,
      amount: Math.round(amt),
      paidBy: form.paidBy || activeTrip.travellers[0],
      splitEqually: form.splitEqually,
      note: form.note,
    });
    toast({ title: "Expense added", description: `${activeTrip.currency}${Math.round(amt)} for ${form.category}.` });
    resetForm();
    setOpen(false);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Budget & Expenses</h1>
          <p className="text-muted-foreground">Track your spending for {activeTrip.name}</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (o) resetForm(); }}>
          <DialogTrigger asChild>
            <Button><Plus size={16} /><span className="ml-1">Add Expense</span></Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Expense</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v as ExpenseCategory })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map(c => <SelectItem key={c} value={c} className="capitalize">{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Amount ({activeTrip.currency})</Label>
                  <Input type="number" inputMode="decimal" placeholder="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Date</Label>
                  <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Paid by</Label>
                  <Select value={form.paidBy || activeTrip.travellers[0]} onValueChange={(v) => setForm({ ...form, paidBy: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {activeTrip.travellers.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Note</Label>
                <Input placeholder="e.g. Lunch at Cafe XYZ" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
              </div>
              <div className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <Label className="cursor-pointer">Split equally</Label>
                  <div className="text-xs text-muted-foreground">Both share the cost 50/50</div>
                </div>
                <Switch checked={form.splitEqually} onCheckedChange={(c) => setForm({ ...form, splitEqually: c })} />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={handleSave}>Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Total Budget</CardTitle>
            <CardDescription>{activeTrip.currency}{totalSpent.toLocaleString()} spent of {activeTrip.currency}{activeTrip.totalBudget.toLocaleString()}</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={Math.min(progress, 100)} className="h-4 mb-2" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{progress.toFixed(1)}% Used</span>
              <span className={`font-medium ${budgetLeft < 0 ? 'text-destructive' : 'text-primary'}`}>
                {activeTrip.currency}{Math.abs(budgetLeft).toLocaleString()} {budgetLeft < 0 ? "Over" : "Remaining"}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Split Balance</CardTitle></CardHeader>
          <CardContent>
            <p className="text-lg font-medium text-foreground">{balanceMessage}</p>
          </CardContent>
        </Card>
      </div>

      {tripExpenses.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader><CardTitle>Spending by Category</CardTitle></CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${activeTrip.currency}${value}`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Daily Spending</CardTitle></CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${activeTrip.currency}${val}`} />
                  <Tooltip cursor={{ fill: 'var(--color-muted)' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-sm)' }} />
                  <Bar dataKey="amount" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Expenses</CardTitle>
          <CardDescription>All your logged spending</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tripExpenses.sort((a, b) => b.date.localeCompare(a.date)).map(expense => (
              <div key={expense.id} className="flex items-center justify-between p-3 rounded-lg border bg-card gap-3">
                <div className="flex-1 min-w-0">
                  <div className="font-medium capitalize truncate">{expense.note || expense.category}</div>
                  <div className="text-xs text-muted-foreground">
                    {format(parseISO(expense.date), 'MMM d, yyyy')} · <span className="capitalize">{expense.category}</span> · Paid by {expense.paidBy}{expense.splitEqually ? " · split" : ""}
                  </div>
                </div>
                <div className="font-bold whitespace-nowrap">{activeTrip.currency}{expense.amount.toLocaleString()}</div>
                <Button size="icon" variant="ghost" onClick={() => { deleteExpense(expense.id); toast({ title: "Expense removed" }); }}>
                  <Trash2 size={16} />
                </Button>
              </div>
            ))}
            {tripExpenses.length === 0 && (
              <div className="text-center py-6 text-muted-foreground">No expenses logged yet. Tap "Add Expense" to start.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
