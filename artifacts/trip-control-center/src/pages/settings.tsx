import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function Settings() {
  const { state, activeTrip, updateTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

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
              <Input id="name" defaultValue={activeTrip.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="destination">Destination</Label>
              <Input id="destination" defaultValue={activeTrip.destination} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" type="date" defaultValue={activeTrip.startDate} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" type="date" defaultValue={activeTrip.endDate} />
              </div>
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button>Save Changes</Button>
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
                <Input id="traveller1" defaultValue={activeTrip.travellers[0]} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="traveller2">Traveller 2</Label>
                <Input id="traveller2" defaultValue={activeTrip.travellers[1]} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="currency">Currency Symbol</Label>
                <Input id="currency" defaultValue={activeTrip.currency} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Total Budget</Label>
                <Input id="budget" type="number" defaultValue={activeTrip.totalBudget} />
              </div>
            </div>
          </CardContent>
          <CardFooter className="justify-end">
            <Button>Save Changes</Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
