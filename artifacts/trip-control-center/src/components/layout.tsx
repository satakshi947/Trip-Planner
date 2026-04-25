import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Home, IndianRupee, Map, Bed, Plane, Utensils, Compass, BookOpen, Briefcase, PlaneTakeoff, Settings } from "lucide-react";
import { useTrip } from "@/lib/store";

const navItems = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/budget", label: "Budget", icon: IndianRupee },
  { href: "/planner", label: "Planner", icon: Map },
  { href: "/hotels", label: "Hotels", icon: Bed },
  { href: "/transport", label: "Transport", icon: Plane },
  { href: "/food", label: "Food", icon: Utensils },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/packing", label: "Packing", icon: Briefcase },
  { href: "/trips", label: "Trips", icon: PlaneTakeoff },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { activeTrip } = useTrip();

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-sidebar shrink-0 h-full">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
            <PlaneTakeoff size={18} />
          </div>
          <div>
            <h2 className="font-semibold text-sidebar-foreground text-sm">Control Center</h2>
            <p className="text-xs text-muted-foreground truncate">{activeTrip?.name || "No active trip"}</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-sidebar-primary/10 text-sidebar-primary font-semibold" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent"
              )}>
                <item.icon size={16} className={isActive ? "text-sidebar-primary" : "text-muted-foreground"} />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden pb-16 md:pb-0">
        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto w-full h-full">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-background flex items-center justify-around px-2 pb-safe pt-2 h-16 z-50">
        {navItems.slice(0, 5).map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className={cn(
              "flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors",
              isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
            )}>
              <item.icon size={20} className={isActive ? "text-primary" : "text-muted-foreground"} />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  );
}
