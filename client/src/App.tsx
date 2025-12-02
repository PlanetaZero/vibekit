import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider } from "@/context/AppContext";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/dashboard/page";
import Guides from "@/pages/guides/page";
import Tools from "@/pages/tools/page";
import Links from "@/pages/links/page";
import LibraryPage from "@/pages/library/page";
import Snippets from "@/pages/snippets/page";
import Marketplace from "@/pages/marketplace/page";
import Courses from "@/pages/courses/page";
import Services from "@/pages/services/page";
import Favorites from "@/pages/favorites/page";
import Landing from "@/pages/landing/page";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Dashboard} />
          <Route path="/guides" component={Guides} />
          <Route path="/tools" component={Tools} />
          <Route path="/links" component={Links} />
          <Route path="/library" component={LibraryPage} />
          <Route path="/snippets" component={Snippets} />
          <Route path="/marketplace" component={Marketplace} />
          <Route path="/courses" component={Courses} />
          <Route path="/services" component={Services} />
          <Route path="/favorites" component={Favorites} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <Router />
        <Toaster />
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
