import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "@/components/theme-provider";
import { Shell } from "@/components/layout/Shell";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";

import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import Disasters from "@/pages/Disasters";
import DisasterDetail from "@/pages/DisasterDetail";
import Requests from "@/pages/Requests";
import Resources from "@/pages/Resources";
import Inventory from "@/pages/Inventory";
import ReliefCenters from "@/pages/ReliefCenters";
import CenterDetail from "@/pages/CenterDetail";
import NGOs from "@/pages/NGOs";
import Volunteers from "@/pages/Volunteers";
import Donations from "@/pages/Donations";
import MissingPersons from "@/pages/MissingPersons";
import Analytics from "@/pages/Analytics";
import Reports from "@/pages/Reports";
import Chatbot from "@/pages/Chatbot";
import Notifications from "@/pages/Notifications";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      
      {/* Protected Routes wrapped in Shell */}
      <Route path="/dashboard"><Shell><ProtectedRoute component={Dashboard} /></Shell></Route>
      
      {/* Operations */}
      <Route path="/disasters"><Shell><ProtectedRoute component={Disasters} /></Shell></Route>
      <Route path="/disasters/:id"><Shell><ProtectedRoute component={DisasterDetail} /></Shell></Route>
      <Route path="/requests"><Shell><ProtectedRoute component={Requests} /></Shell></Route>
      
      {/* Resources */}
      <Route path="/resources"><Shell><ProtectedRoute component={Resources} /></Shell></Route>
      <Route path="/inventory"><Shell><ProtectedRoute component={Inventory} /></Shell></Route>
      <Route path="/relief-centers"><Shell><ProtectedRoute component={ReliefCenters} /></Shell></Route>
      <Route path="/relief-centers/:id"><Shell><ProtectedRoute component={CenterDetail} /></Shell></Route>
      
      {/* People & Entities */}
      <Route path="/ngos"><Shell><ProtectedRoute component={NGOs} /></Shell></Route>
      <Route path="/volunteers"><Shell><ProtectedRoute component={Volunteers} /></Shell></Route>
      <Route path="/donations"><Shell><ProtectedRoute component={Donations} /></Shell></Route>
      <Route path="/missing-persons"><Shell><ProtectedRoute component={MissingPersons} /></Shell></Route>
      
      {/* Analytics & Communication */}
      <Route path="/analytics"><Shell><ProtectedRoute component={Analytics} /></Shell></Route>
      <Route path="/reports"><Shell><ProtectedRoute component={Reports} /></Shell></Route>
      <Route path="/chatbot"><Shell><ProtectedRoute component={Chatbot} /></Shell></Route>
      <Route path="/notifications"><Shell><ProtectedRoute component={Notifications} /></Shell></Route>
      <Route path="/profile"><Shell><ProtectedRoute component={Profile} /></Shell></Route>
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="reliefpulse-theme">
        <AuthProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
