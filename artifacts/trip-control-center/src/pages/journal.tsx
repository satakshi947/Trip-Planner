import { useTrip } from "@/lib/store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Journal() {
  const { state, activeTrip } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const tripJournal = state.journal.filter(j => j.tripId === activeTrip.id).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Trip Journal</h1>
          <p className="text-muted-foreground">Memories from {activeTrip.name}</p>
        </div>
        <Button>New Entry</Button>
      </header>

      <div className="space-y-6">
        {tripJournal.map(entry => (
          <Card key={entry.id}>
            <CardHeader className="pb-3 border-b border-border/50">
              <div className="flex justify-between items-center">
                <CardTitle className="text-lg flex items-center gap-2">
                  <BookOpen size={18} className="text-primary" />
                  {format(parseISO(entry.date), "EEEE, MMMM d, yyyy")}
                </CardTitle>
                <div className="text-sm font-medium px-2 py-1 bg-muted rounded-md">
                  Mood: {entry.mood}
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <p className="whitespace-pre-wrap text-foreground/90">{entry.text}</p>
              {entry.photos && entry.photos.length > 0 && (
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
                  {entry.photos.map((photo, idx) => (
                    <img key={idx} src={photo} alt="Journal photo" className="h-32 rounded-md object-cover" />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
        {tripJournal.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No journal entries yet. Start writing!
          </div>
        )}
      </div>
    </div>
  );
}
