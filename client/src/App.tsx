import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import ProductListing from "@/pages/product-listing";
import CustomerPortal from "@/pages/customer-portal";
import AdminPanel from "@/pages/admin-panel";
import OperationsPanel from "@/pages/operations-panel";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={ProductListing} />
      <Route path="/products" component={ProductListing} />
      <Route path="/customer" component={CustomerPortal} />
      <Route path="/customer/:skuId" component={CustomerPortal} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/operations" component={OperationsPanel} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
