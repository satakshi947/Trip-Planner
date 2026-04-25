import { useTrip } from "@/lib/store";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function Packing() {
  const { state, activeTrip, togglePackingItem } = useTrip();

  if (!activeTrip) return <div>No active trip</div>;

  const tripPacking = state.packing.filter(p => p.tripId === activeTrip.id);
  const categories = Array.from(new Set(tripPacking.map(p => p.category)));
  
  const totalItems = tripPacking.length;
  const packedItems = tripPacking.filter(p => p.packed).length;
  const progress = totalItems > 0 ? (packedItems / totalItems) * 100 : 0;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Packing List</h1>
        <p className="text-muted-foreground">Don't forget anything for {activeTrip.name}</p>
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

      <div className="space-y-8">
        {categories.map(category => {
          const categoryItems = tripPacking.filter(p => p.category === category);
          return (
            <div key={category} className="space-y-3">
              <h2 className="text-lg font-semibold capitalize border-b pb-2">{category}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {categoryItems.map(item => (
                  <div 
                    key={item.id} 
                    className="flex items-center space-x-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer"
                    onClick={() => togglePackingItem(item.id)}
                  >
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
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
