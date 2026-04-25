import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, parseISO, eachDayOfInterval } from "date-fns";

export default function Planner() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const startDate = parseISO(activeTrip.startDate);
  const endDate = parseISO(activeTrip.endDate);
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const tripDayPlans = state.dayPlans.filter(dp => dp.tripId === activeTrip.id);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Trip Planner</h1>
        <p className="text-muted-foreground">Your day-by-day itinerary</p>
      </header>

      <div className="space-y-6">
        {days.map((day, index) => {
          const dateStr = format(day, "yyyy-MM-dd");
          const plan = tripDayPlans.find(dp => dp.date === dateStr);

          return (
            <Card key={dateStr} className="overflow-hidden border-l-4 border-l-primary">
              <CardHeader className="bg-muted/30 pb-3">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-lg">Day {index + 1}</CardTitle>
                    <CardDescription>{format(day, "EEEE, MMMM d, yyyy")}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {plan && plan.places.length > 0 ? (
                  <div className="space-y-4">
                    {plan.places.map((place, idx) => (
                      <div key={place.id} className="flex gap-4 items-start relative">
                        {idx !== plan.places.length - 1 && (
                          <div className="absolute left-[19px] top-8 bottom-[-16px] w-[2px] bg-border" />
                        )}
                        <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center shrink-0 z-10 text-sm font-semibold">
                          {idx + 1}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex justify-between items-start">
                            <div className="font-semibold text-foreground">{place.name}</div>
                            <div className="text-sm font-medium text-muted-foreground">{place.time}</div>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{place.activity}</p>
                          {place.expectedExpense > 0 && (
                            <div className="text-xs font-medium text-muted-foreground mt-2 bg-muted inline-block px-2 py-1 rounded">
                              Est: {activeTrip.currency}{place.expectedExpense}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {plan.notes && (
                      <div className="mt-4 p-3 bg-muted/50 rounded-md text-sm text-muted-foreground italic">
                        "{plan.notes}"
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-6 text-muted-foreground italic">
                    No plans for this day yet.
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
