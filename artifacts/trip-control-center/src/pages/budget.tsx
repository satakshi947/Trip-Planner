import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import { format, parseISO } from "date-fns";

const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function Budget() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const tripExpenses = state.expenses.filter(e => e.tripId === activeTrip.id);
  const totalSpent = tripExpenses.reduce((sum, e) => sum + e.amount, 0);
  const budgetLeft = activeTrip.totalBudget - totalSpent;
  const progress = activeTrip.totalBudget > 0 ? (totalSpent / activeTrip.totalBudget) * 100 : 0;

  // Group by category
  const expensesByCategory = tripExpenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(expensesByCategory).map(([name, value]) => ({ name, value }));

  // Group by date
  const expensesByDate = tripExpenses.reduce((acc, e) => {
    acc[e.date] = (acc[e.date] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  const barData = Object.entries(expensesByDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, amount]) => ({
      date: format(parseISO(date), 'MMM d'),
      amount
    }));

  // Calculate split balance
  let person1Paid = 0;
  let person2Paid = 0;
  
  tripExpenses.forEach(e => {
    if (e.splitEqually) {
      if (e.paidBy === activeTrip.travellers[0]) {
        person1Paid += e.amount / 2;
      } else if (e.paidBy === activeTrip.travellers[1]) {
        person2Paid += e.amount / 2;
      }
    } else {
      // Logic for not split equally could go here if needed, 
      // but for simplicity assume all are split if they are in the list.
    }
  });

  const diff = person1Paid - person2Paid;
  let balanceMessage = "You are all settled up.";
  if (diff > 0) {
    balanceMessage = `${activeTrip.travellers[1]} owes ${activeTrip.travellers[0]} ${activeTrip.currency}${diff.toFixed(2)}`;
  } else if (diff < 0) {
    balanceMessage = `${activeTrip.travellers[0]} owes ${activeTrip.travellers[1]} ${activeTrip.currency}${Math.abs(diff).toFixed(2)}`;
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Budget & Expenses</h1>
        <p className="text-muted-foreground">Track your spending for {activeTrip.name}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Total Budget</CardTitle>
            <CardDescription>{activeTrip.currency}{totalSpent.toLocaleString()} spent of {activeTrip.currency}{activeTrip.totalBudget.toLocaleString()}</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={progress} className="h-4 mb-2" />
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{progress.toFixed(1)}% Used</span>
              <span className="font-medium text-primary">{activeTrip.currency}{budgetLeft.toLocaleString()} Remaining</span>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Split Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-medium text-foreground">{balanceMessage}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${activeTrip.currency}${value}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daily Spending</CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="date" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `${activeTrip.currency}${val}`} />
                <Tooltip cursor={{fill: 'var(--color-muted)'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: 'var(--shadow-sm)'}} />
                <Bar dataKey="amount" fill="var(--color-primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Expenses</CardTitle>
            <CardDescription>All your logged spending</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tripExpenses.sort((a, b) => b.date.localeCompare(a.date)).map(expense => (
              <div key={expense.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                <div>
                  <div className="font-medium capitalize">{expense.note || expense.category}</div>
                  <div className="text-xs text-muted-foreground">{format(parseISO(expense.date), 'MMM d, yyyy')} • Paid by {expense.paidBy}</div>
                </div>
                <div className="font-bold">
                  {activeTrip.currency}{expense.amount.toLocaleString()}
                </div>
              </div>
            ))}
            {tripExpenses.length === 0 && (
              <div className="text-center py-6 text-muted-foreground">No expenses logged yet.</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
