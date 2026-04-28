import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import {
  Home, IndianRupee, Map, Bed, Plane, Utensils, Compass,
  Briefcase, PlaneTakeoff, Settings, Menu
} from "lucide-react";
import { useTrip } from "@/lib/store";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetHeader } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/", label: "Dashboard", icon: Home },
  { href: "/budget", label: "Budget", icon: IndianRupee },
  { href: "/planner", label: "Planner", icon: Map },
  { href: "/hotels", label: "Hotels", icon: Bed },
  { href: "/transport", label: "Transport", icon: Plane },
  { href: "/food", label: "Food", icon: Utensils },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/packing", label: "Packing", icon: Briefcase },
  { href: "/trips", label: "Trips", icon: PlaneTakeoff },
  { href: "/settings", label: "Settings", icon: Settings },
];

const bottomNavItems = navItems.slice(0, 4);

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { activeTrip } = useTrip();
  const [sheetOpen, setSheetOpen] = useState(false);

  const renderNavLink = (item: typeof navItems[number], onClick?: () => void) => {
    const isActive = location === item.href;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClick}
        className={cn(
          "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
          isActive
            ? "bg-sidebar-primary/10 text-sidebar-primary font-semibold"
            : "text-sidebar-foreground hover:bg-sidebar-accent"
        )}
      >
        <item.icon size={18} className={isActive ? "text-sidebar-primary" : "text-muted-foreground"} />
        {item.label}
      </Link>
    );
  };

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-sidebar shrink-0 h-full">
        <div className="p-4 border-b border-border flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
            <PlaneTakeoff size={18} />
          </div>
          <div className="min-w-0">
            <h2 className="font-semibold text-sidebar-foreground text-sm">Our wander story</h2>
            <p className="text-xs text-muted-foreground truncate">{activeTrip?.name || "No active trip"}</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map((item) => renderNavLink(item))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Mobile Top Bar */}
        <header className="md:hidden flex items-center justify-between px-4 h-14 border-b border-border bg-background shrink-0 sticky top-0 z-40">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground shrink-0">
              <PlaneTakeoff size={16} />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold leading-tight truncate">Our wander story</div>
              <div className="text-[11px] text-muted-foreground truncate">{activeTrip?.name || "No active trip"}</div>
            </div>
          </div>
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Menu">
                <Menu size={20} />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0 flex flex-col">
              <SheetHeader className="p-4 border-b border-border text-left">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
                    <PlaneTakeoff size={18} />
                  </div>
                  <div className="min-w-0">
                    <SheetTitle className="text-sm">Control Center</SheetTitle>
                    <p className="text-xs text-muted-foreground truncate">{activeTrip?.name || "No active trip"}</p>
                  </div>
                </div>
              </SheetHeader>
              <nav className="flex-1 overflow-y-auto p-3 space-y-1">
                {navItems.map((item) => renderNavLink(item, () => setSheetOpen(false)))}
              </nav>
            </SheetContent>
          </Sheet>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 pb-20 md:pb-8">
          <div className="max-w-4xl mx-auto w-full">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 border-t border-border bg-background flex items-center justify-around px-2 pt-2 h-16 z-50"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}
      >
        {bottomNavItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-16 gap-1 transition-colors",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon size={20} className={isActive ? "text-primary" : "text-muted-foreground"} />
              <span className="text-[10px] font-medium leading-none">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className={cn(
            "flex flex-col items-center justify-center w-16 gap-1 transition-colors text-muted-foreground hover:text-foreground"
          )}
          aria-label="More"
        >
          <Menu size={20} />
          <span className="text-[10px] font-medium leading-none">More</span>
        </button>
      </nav>
    </div>
  );
}
