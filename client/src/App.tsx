
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import AuthGuard from "@/components/AuthGuard";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Donate from "./pages/Donate";
import Centers from "./pages/Centers";
import Eligibility from "./pages/Eligibility";
import About from "./pages/About";
import Emergency from "./pages/Emergency";
import BloodCamps from "./pages/BloodCamps";
import SeekersConnect from "./pages/SeekersConnect";
import Profile from "./pages/Profile";
import ForgotPassword from "./pages/ForgotPassword";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<ErrorBoundary><Index /></ErrorBoundary>} />
              <Route path="/donate" element={<ErrorBoundary><AuthGuard><Donate /></AuthGuard></ErrorBoundary>} />
              <Route path="/centers" element={<ErrorBoundary><Centers /></ErrorBoundary>} />
              <Route path="/eligibility" element={<ErrorBoundary><Eligibility /></ErrorBoundary>} />
              <Route path="/about" element={<ErrorBoundary><About /></ErrorBoundary>} />
              <Route path="/emergency" element={<ErrorBoundary><Emergency /></ErrorBoundary>} />
              <Route path="/camps" element={<ErrorBoundary><BloodCamps /></ErrorBoundary>} />
              <Route path="/seekers" element={<ErrorBoundary><AuthGuard><SeekersConnect /></AuthGuard></ErrorBoundary>} />
              <Route path="/profile" element={<ErrorBoundary><AuthGuard><Profile /></AuthGuard></ErrorBoundary>} />
              <Route path="/forgot-password" element={<ErrorBoundary><ForgotPassword /></ErrorBoundary>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
