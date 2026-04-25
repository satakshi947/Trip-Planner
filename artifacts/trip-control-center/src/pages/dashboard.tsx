import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { format, isToday, isFuture, parseISO } from "date-fns";
import { MapPin, Sun, Cloud, CloudRain, Clock, PlaneTakeoff, Navigation } from "lucide-react";
import { useEffect, useState } from "react";

function WeatherWidget({ destination }: { destination: string }) {
  const [weather, setWeather] = useState<{ temp: number, desc: string } | null>(null);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}`);
        const geoData = await geoRes.json();
        if (geoData.results && geoData.results.length > 0) {
          const { latitude, longitude } = geoData.results[0];
          const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
          const weatherData = await weatherRes.json();
          if (weatherData.current_weather) {
            setWeather({
              temp: Math.round(weatherData.current_weather.temperature),
              desc: "Clear" // Open-Meteo provides weathercode which can be mapped, keeping simple
            });
          }
        }
      } catch (err) {
        console.error("Failed to fetch weather", err);
      }
    }
    fetchWeather();
  }, [destination]);

  return (
    <Card className="bg-primary text-primary-foreground border-none">
      <CardContent className="p-6 flex items-center justify-between">
        <div>
          <div className="text-sm opacity-90 mb-1">Current Weather</div>
          <div className="text-3xl font-bold flex items-center gap-2">
            {weather ? `${weather.temp}°C` : "--°C"}
          </div>
          <div className="text-sm opacity-90 mt-1 flex items-center gap-1">
            <MapPin size={14} />
            {destination}
          </div>
        </div>
        <Sun size={48} className="opacity-80" />
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <Navigation size={48} className="text-muted-foreground" />
        <h2 className="text-2xl font-bold text-foreground">No active trip</h2>
        <p className="text-muted-foreground">Go to Trips to create or select a trip.</p>
      </div>
    );
  }

  const tripExpenses = state.expenses.filter(e => e.tripId === activeTrip.id);
  const totalSpent = tripExpenses.reduce((acc, curr) => acc + curr.amount, 0);
  const budgetProgress = activeTrip.totalBudget > 0 ? (totalSpent / activeTrip.totalBudget) * 100 : 0;
  
  const tripDayPlans = state.dayPlans.filter(dp => dp.tripId === activeTrip.id);
  const todayPlan = tripDayPlans.find(dp => isToday(parseISO(dp.date)));
  const upcomingPlans = tripDayPlans.filter(dp => isFuture(parseISO(dp.date))).sort((a, b) => a.date.localeCompare(b.date));

  // Determine current day of trip
  const startDate = parseISO(activeTrip.startDate);
  const diffTime = Math.abs(new Date().getTime() - startDate.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
  const totalDays = Math.ceil(Math.abs(parseISO(activeTrip.endDate).getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold text-foreground">Good morning, {activeTrip.travellers[0]}</h1>
        <p className="text-muted-foreground">Day {Math.min(diffDays, totalDays)} of {totalDays} in {activeTrip.destination}</p>
        {budgetProgress < 80 ? (
          <p className="text-sm font-medium text-primary mt-2 flex items-center gap-1">
            ✨ You're doing great on budget! Treat yourselves to dessert today.
          </p>
        ) : null}
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WeatherWidget destination={activeTrip.destination} />

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex justify-between items-center">
              <span>Budget</span>
              <span className="text-sm font-normal text-muted-foreground">{budgetProgress.toFixed(0)}% used</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeTrip.currency}{totalSpent.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground mb-4">of {activeTrip.currency}{activeTrip.totalBudget.toLocaleString()}</div>
            <Progress value={budgetProgress} className="h-2" />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Today's Plan</h2>
        {todayPlan ? (
          <div className="space-y-3">
            {todayPlan.places.length > 0 ? todayPlan.places.map((place, idx) => (
              <Card key={idx} className="bg-card">
                <CardContent className="p-4 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 text-secondary flex items-center justify-center shrink-0">
                    <Clock size={20} />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{place.time} - {place.name}</div>
                    <div className="text-sm text-muted-foreground">{place.activity}</div>
                  </div>
                </CardContent>
              </Card>
            )) : (
              <Card>
                <CardContent className="p-6 text-center text-muted-foreground">
                  No places planned for today. Take it easy!
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center text-muted-foreground flex flex-col items-center">
              <PlaneTakeoff size={32} className="mb-2 opacity-50" />
              No itinerary for today. Let the adventure unfold!
            </CardContent>
          </Card>
        )}
      </div>
      
      {upcomingPlans.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Upcoming</h2>
          <div className="flex gap-4 overflow-x-auto pb-4 snap-x">
            {upcomingPlans.slice(0, 3).map((plan, idx) => (
              <Card key={idx} className="min-w-[250px] shrink-0 snap-start">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{format(parseISO(plan.date), "EEEE, MMM d")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {plan.places.length > 0 ? plan.places.map(p => p.name).join(", ") : "No set plans"}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
