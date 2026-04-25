import { useEffect, useState } from "react";
import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export default function Settings() {
  const { activeTrip, updateTrip } = useTrip();
  const { toast } = useToast();

  const [name, setName] = useState("");
  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [traveller1, setTraveller1] = useState("");
  const [traveller2, setTraveller2] = useState("");
  const [currency, setCurrency] = useState("");
  const [budget, setBudget] = useState<number>(0);

  useEffect(() => {
    if (!activeTrip) return;
    setName(activeTrip.name);
    setDestination(activeTrip.destination);
    setStartDate(activeTrip.startDate);
    setEndDate(activeTrip.endDate);
    setTraveller1(activeTrip.travellers[0] ?? "");
    setTraveller2(activeTrip.travellers[1] ?? "");
    setCurrency(activeTrip.currency);
    setBudget(activeTrip.totalBudget);
  }, [activeTrip?.id]);

  if (!activeTrip) return <div>No active trip</div>;

  const saveDetails = () => {
    if (!name.trim() || !destination.trim() || !startDate || !endDate) {
      toast({ title: "Missing info", description: "Please fill in all trip details.", variant: "destructive" });
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      toast({ title: "Invalid dates", description: "End date must be after start date.", variant: "destructive" });
      return;
    }
    updateTrip(activeTrip.id, {
      name: name.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
    });
    toast({ title: "Saved", description: "Trip details updated." });
  };

  const saveTravellersBudget = () => {
    const t1 = traveller1.trim() || "Traveller 1";
    const t2 = traveller2.trim() || "Traveller 2";
    const cur = currency.trim() || "₹";
    const amt = Number(budget);
    if (!Number.isFinite(amt) || amt < 0) {
      toast({ title: "Invalid budget", description: "Budget must be a positive number.", variant: "destructive" });
      return;
    }
    updateTrip(activeTrip.id, {
      travellers: [t1, t2],
      currency: cur,
      totalBudget: amt,
    });
    toast({ title: "Saved", description: "Travellers and budget updated." });
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Configure {activeTrip.name}</p>
      </header>

      <div className="grid grid-cols-1 gap-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Trip Details</CardTitle>
            <CardDescription>Basic information about your trip</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Trip Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destination</Label>
              <Input id="destination" value={destination} onChange={(e) => setDestination(e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button onClick={saveDetails}>Save Changes</Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Travellers & Budget</CardTitle>
            <CardDescription>Who is going and how much you plan to spend</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="traveller1">Traveller 1</Label>
                <Input id="traveller1" value={traveller1} onChange={(e) => setTraveller1(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="traveller2">Traveller 2</Label>
                <Input id="traveller2" value={traveller2} onChange={(e) => setTraveller2(e.target.value)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency Symbol</Label>
                <Input id="currency" value={currency} onChange={(e) => setCurrency(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Total Budget</Label>
                <Input
                  id="budget"
                  type="number"
                  min={0}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                />
              </div>
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button onClick={saveTravellersBudget}>Save Changes</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
