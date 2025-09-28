import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import MainApp from "@/components/MainApp";
import AdminPanel from "@/pages/AdminPanel";
import Dashboard from "@/pages/Dashboard";
import PublicReviews from "@/pages/PublicReviews";
import PublicDocuments from "@/pages/PublicDocuments";
import PaymentPage from "@/pages/PaymentPage";
import ProductsPage from "@/pages/ProductsPage";
import AboutPage from "@/pages/AboutPage";
import NotFound from "@/pages/not-found";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";

function Router() {
  return (
    <Switch>
      <Route path="/" component={MainApp} />
      <Route path="/admin" component={AdminPanel} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/reviews" component={PublicReviews} />
      <Route path="/documents" component={PublicDocuments} />
      <Route path="/payment" component={PaymentPage} />
      <Route path="/products" component={ProductsPage} />
      <Route path="/about" component={AboutPage} />
      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Set dark mode by default for Starlink theme and apply starlink background
  useEffect(() => {
    document.documentElement.classList.add('dark');
    document.body.classList.add('starlink-constellation', 'starlink-grid');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
