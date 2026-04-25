import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { StoreProvider } from "@/lib/store";
import Layout from "@/components/layout";

import Dashboard from "@/pages/dashboard";
import Budget from "@/pages/budget";
import Planner from "@/pages/planner";
import Hotels from "@/pages/hotels";
import Transport from "@/pages/transport";
import Food from "@/pages/food";
import Explore from "@/pages/explore";
import Journal from "@/pages/journal";
import Packing from "@/pages/packing";
import Trips from "@/pages/trips";
import Settings from "@/pages/settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/budget" component={Budget} />
        <Route path="/planner" component={Planner} />
        <Route path="/hotels" component={Hotels} />
        <Route path="/transport" component={Transport} />
        <Route path="/food" component={Food} />
        <Route path="/explore" component={Explore} />
        <Route path="/journal" component={Journal} />
        <Route path="/packing" component={Packing} />
        <Route path="/trips" component={Trips} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <StoreProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </StoreProvider>
    </QueryClientProvider>
  );
}

export default App;
