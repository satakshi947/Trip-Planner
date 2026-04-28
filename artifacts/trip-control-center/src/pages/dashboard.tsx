import { useTrip } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { format, parseISO, differenceInCalendarDays } from "date-fns";
import {
  MapPin, Sun, Cloud, CloudRain, CloudDrizzle, CloudSnow, CloudFog,
  CloudLightning, CloudSun, Navigation, Bed, Compass, Briefcase,
  Utensils, Plane, ArrowRight, Sparkles
} from "lucide-react";
import { useEffect, useState } from "react";

type WeatherInfo = {
  temp: number;
  feelsLike?: number;
  desc: string;
  code: number;
  windKph: number;
  high?: number;
  low?: number;
};

function weatherFromCode(code: number): { desc: string; Icon: typeof Sun } {
  if (code === 0) return { desc: "Clear sky", Icon: Sun };
  if (code === 1) return { desc: "Mostly clear", Icon: Sun };
  if (code === 2) return { desc: "Partly cloudy", Icon: CloudSun };
  if (code === 3) return { desc: "Overcast", Icon: Cloud };
  if (code === 45 || code === 48) return { desc: "Foggy", Icon: CloudFog };
  if ([51, 53, 55, 56, 57].includes(code)) return { desc: "Drizzle", Icon: CloudDrizzle };
  if ([61, 63, 65, 80, 81, 82].includes(code)) return { desc: "Rainy", Icon: CloudRain };
  if ([66, 67].includes(code)) return { desc: "Freezing rain", Icon: CloudRain };
  if ([71, 73, 75, 77, 85, 86].includes(code)) return { desc: "Snow", Icon: CloudSnow };
  if ([95, 96, 99].includes(code)) return { desc: "Thunderstorm", Icon: CloudLightning };
  return { desc: "—", Icon: Sun };
}

function WeatherWidget({ destination }: { destination: string }) {
  const [weather, setWeather] = useState<WeatherInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function geocode(q: string) {
      const r = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1`
      );
      const data = await r.json();
      return data?.results?.[0] ?? null;
    }
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const tries: string[] = [];
        const trimmed = destination.trim();
        tries.push(trimmed);
        const firstPart = trimmed.split(",")[0]?.trim();
        if (firstPart && firstPart !== trimmed) tries.push(firstPart);
        let hit: { latitude: number; longitude: number } | null = null;
        for (const q of tries) {
          if (cancelled) return;
          const r = await geocode(q);
          if (r) { hit = r; break; }
        }
        if (!hit) {
          if (!cancelled) { setError("Location not found"); setLoading(false); }
          return;
        }
        const { latitude, longitude } = hit;
        const wRes = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
          `&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m` +
          `&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1`
        );
        const w = await wRes.json();
        if (cancelled) return;
        const code = w.current?.weather_code ?? 0;
        const { desc } = weatherFromCode(code);
        setWeather({
          temp: Math.round(w.current?.temperature_2m ?? 0),
          feelsLike: Math.round(w.current?.apparent_temperature ?? 0),
          desc,
          code,
          windKph: Math.round(w.current?.wind_speed_10m ?? 0),
          high: w.daily?.temperature_2m_max?.[0] != null ? Math.round(w.daily.temperature_2m_max[0]) : undefined,
          low: w.daily?.temperature_2m_min?.[0] != null ? Math.round(w.daily.temperature_2m_min[0]) : undefined,
        });
      } catch (err) {
        if (!cancelled) setError("Couldn't load weather");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [destination]);

  const Icon = weather ? weatherFromCode(weather.code).Icon : Sun;

  return (
    <Card className="bg-gradient-to-br from-primary to-primary/70 text-primary-foreground border-none overflow-hidden relative">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wide opacity-80 mb-1">Weather now</div>
            <div className="text-4xl font-bold leading-none">
              {loading ? "—" : weather ? `${weather.temp}°` : "—"}
            </div>
            <div className="text-sm opacity-90 mt-2 font-medium">
              {loading ? "Loading…" : error ? error : weather?.desc ?? "—"}
            </div>
            <div className="text-xs opacity-80 mt-1 flex items-center gap-1">
              <MapPin size={12} />
              <span className="truncate">{destination}</span>
            </div>
          </div>
          <Icon size={56} className="opacity-90 shrink-0" />
        </div>
        {weather && (weather.high != null || weather.feelsLike != null) && (
          <div className="mt-4 pt-3 border-t border-white/20 flex items-center justify-between text-xs opacity-90">
            {weather.feelsLike != null && <span>Feels {weather.feelsLike}°</span>}
            {weather.high != null && weather.low != null && (
              <span>H {weather.high}° · L {weather.low}°</span>
            )}
            <span>Wind {weather.windKph} km/h</span>
          </div>
        )}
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
        <Link href="/trips">
          <Button>Open Trips</Button>
        </Link>
      </div>
    );
  }

  const tripExpenses = state.expenses.filter(e => e.tripId === activeTrip.id);
  const totalSpent = tripExpenses.reduce((acc, c) => acc + c.amount, 0);
  const budgetProgress = activeTrip.totalBudget > 0 ? (totalSpent / activeTrip.totalBudget) * 100 : 0;
  const budgetLeft = activeTrip.totalBudget - totalSpent;

  const start = parseISO(activeTrip.startDate);
  const end = parseISO(activeTrip.endDate);
  const today = new Date();
  const totalDays = differenceInCalendarDays(end, start) + 1;
  const daysUntilStart = differenceInCalendarDays(start, today);
  const dayOfTrip = differenceInCalendarDays(today, start) + 1;

  let phase: "upcoming" | "ongoing" | "ended" = "upcoming";
  let phaseLabel = "";
  let phaseSub = "";
  if (daysUntilStart > 0) {
    phase = "upcoming";
    phaseLabel = daysUntilStart === 1 ? "Tomorrow!" : `In ${daysUntilStart} days`;
    phaseSub = `Trip starts ${format(start, "MMM d")}`;
  } else if (dayOfTrip > totalDays) {
    phase = "ended";
    phaseLabel = "Trip ended";
    phaseSub = `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
  } else {
    phase = "ongoing";
    phaseLabel = `Day ${dayOfTrip} of ${totalDays}`;
    phaseSub = `${format(start, "MMM d")} – ${format(end, "MMM d")}`;
  }

  const hour = today.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const hotelsCount = state.hotels.filter(h => h.tripId === activeTrip.id).length;
  const exploreCount = state.explore.filter(e => e.tripId === activeTrip.id).length;
  const foodCount = state.food.filter(f => f.tripId === activeTrip.id).length;
  const transportCount = state.transport.filter(t => t.tripId === activeTrip.id).length;
  const packingTotal = state.packing.filter(p => p.tripId === activeTrip.id).length;
  const packingDone = state.packing.filter(p => p.tripId === activeTrip.id && p.packed).length;
  const packingPct = packingTotal > 0 ? Math.round((packingDone / packingTotal) * 100) : 0;

  const stats = [
    { label: "Hotels saved", value: hotelsCount, icon: Bed, href: "/hotels" },
    { label: "Places to explore", value: exploreCount, icon: Compass, href: "/explore" },
    { label: "Food picks", value: foodCount, icon: Utensils, href: "/food" },
    { label: "Transport options", value: transportCount, icon: Plane, href: "/transport" },
  ];

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary to-secondary text-primary-foreground p-6 md:p-8">
        <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-white/10" />
        <div className="absolute -right-16 -bottom-16 w-56 h-56 rounded-full bg-white/5" />
        <div className="relative">
          <div className="text-sm opacity-90 font-medium">{greeting}, {activeTrip.travellers[0]}</div>
          <h1 className="text-2xl md:text-4xl font-bold mt-1 leading-tight">{activeTrip.destination}</h1>
          <div className="flex flex-wrap items-center gap-2 mt-3 text-xs md:text-sm">
            <span className="inline-flex items-center gap-1 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full font-medium">
              <Sparkles size={12} /> {phaseLabel}
            </span>
            <span className="opacity-90">{phaseSub}</span>
          </div>
          <div className="mt-4 text-sm opacity-90">
            with <span className="font-semibold">{activeTrip.travellers[1]}</span>
          </div>
        </div>
      </section>

      {/* Weather + Budget */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <WeatherWidget destination={activeTrip.destination} />

        <Card>
          <CardContent className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Budget</div>
                <div className="text-3xl font-bold">{activeTrip.currency}{totalSpent.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground mt-1">
                  of {activeTrip.currency}{activeTrip.totalBudget.toLocaleString()} · {budgetProgress.toFixed(0)}% used
                </div>
              </div>
              <Link href="/budget">
                <Button size="sm" variant="ghost"><ArrowRight size={16} /></Button>
              </Link>
            </div>
            <Progress value={Math.min(budgetProgress, 100)} className="h-2" />
            <div className="mt-3 text-sm">
              <span className={budgetLeft < 0 ? "text-destructive font-medium" : "text-primary font-medium"}>
                {activeTrip.currency}{Math.abs(budgetLeft).toLocaleString()} {budgetLeft < 0 ? "over budget" : "remaining"}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trip at a glance */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold">Trip at a glance</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {stats.map(({ label, value, icon: Icon, href }) => (
            <Link key={label} href={href}>
              <Card className="hover:bg-accent/50 transition-colors cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                      <Icon size={16} />
                    </div>
                    <div className="text-2xl font-bold leading-none">{value}</div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-3">{label}</div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Packing progress */}
      {packingTotal > 0 && (
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-secondary/15 text-secondary flex items-center justify-center">
                  <Briefcase size={18} />
                </div>
                <div>
                  <div className="font-semibold">Packing</div>
                  <div className="text-xs text-muted-foreground">{packingDone} of {packingTotal} packed</div>
                </div>
              </div>
              <Link href="/packing">
                <Button size="sm" variant="outline">Open</Button>
              </Link>
            </div>
            <Progress value={packingPct} className="h-2" />
          </CardContent>
        </Card>
      )}

      {/* Quick actions */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Quick actions</h2>
        <div className="grid grid-cols-2 gap-3">
          <Link href="/budget">
            <Button variant="outline" className="w-full justify-start h-auto py-3">
              <div className="text-left">
                <div className="font-semibold text-sm">Add expense</div>
                <div className="text-xs text-muted-foreground">Log spending</div>
              </div>
            </Button>
          </Link>
          <Link href="/planner">
            <Button variant="outline" className="w-full justify-start h-auto py-3">
              <div className="text-left">
                <div className="font-semibold text-sm">Plan a day</div>
                <div className="text-xs text-muted-foreground">Add tasks & places</div>
              </div>
            </Button>
          </Link>
          <Link href="/explore">
            <Button variant="outline" className="w-full justify-start h-auto py-3">
              <div className="text-left">
                <div className="font-semibold text-sm">Explore</div>
                <div className="text-xs text-muted-foreground">Famous places</div>
              </div>
            </Button>
          </Link>
          <Link href="/packing">
            <Button variant="outline" className="w-full justify-start h-auto py-3">
              <div className="text-left">
                <div className="font-semibold text-sm">Packing list</div>
                <div className="text-xs text-muted-foreground">{packingTotal === 0 ? "Start a list" : `${packingPct}% done`}</div>
              </div>
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
