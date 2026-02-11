import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { AppProvider } from "@/context/AppContext";
import { useAuth } from "@/hooks/useAuth";
import { InstallBanner } from "@/components/ui/InstallBanner";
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
import Admin from "@/pages/admin/page";
import Login from "@/pages/auth/login/page";
import Register from "@/pages/auth/register/page";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* All routes are public except admin */}
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/guides" component={Guides} />
      <Route path="/tools" component={Tools} />
      <Route path="/links" component={Links} />
      <Route path="/library" component={LibraryPage} />
      <Route path="/snippets" component={Snippets} />
      <Route path="/marketplace" component={Marketplace} />
      <Route path="/courses" component={Courses} />
      <Route path="/services" component={Services} />
      <Route path="/favorites" component={Favorites} />
      
      {/* Auth routes */}
      <Route path="/auth/login" component={Login} />
      <Route path="/auth/register" component={Register} />
      
      {/* Admin route - protected, requires authentication */}
      {!isLoading && isAuthenticated ? (
        <Route path="/admin" component={Admin} />
      ) : (
        <Route path="/admin">
          {() => {
            // Redirect to login if not authenticated
            if (!isLoading && !isAuthenticated) {
              window.location.href = "/auth/login";
            }
            return null;
          }}
        </Route>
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
        <InstallBanner />
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
