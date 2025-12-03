import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import LiveMap from "./pages/LiveMap";
import BusTracking from "./pages/BusTracking";
import TrafficInfo from "./pages/TrafficInfo";
import TrafficTest from "./pages/TrafficTest";
import PaymentServices from "./pages/PaymentServices";
import RoutesPage from "./pages/Routes";
import PassengerDashboard from "./pages/passenger/Dashboard";
import LiveTracking from "./pages/passenger/LiveTracking";
import PassengerRoutes from "./pages/passenger/Routes";
import Booking from "./pages/passenger/Booking";
import Wallet from "./pages/passenger/Wallet";
import Analytics from "./pages/passenger/Analytics";
import PassengerProfile from "./pages/passenger/Profile";
import PassengerSettings from "./pages/passenger/Settings";
import PassengerTrafficInfo from "./pages/passenger/TrafficInfo";
import OperatorDashboard from "./pages/operator/Dashboard";
import ManageBuses from "./pages/operator/ManageBuses";
import ManageRoutes from "./pages/operator/ManageRoutes";
import TrafficAlerts from "./pages/operator/TrafficAlerts";
import Transactions from "./pages/operator/Transactions";
import OperatorSettings from "./pages/operator/Settings";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          
          {/* Main Service Pages */}
          <Route path="/map" element={<LiveMap />} />
          <Route path="/tracking" element={<BusTracking />} />
          <Route path="/traffic" element={<TrafficInfo />} />
          <Route path="/traffic-test" element={<TrafficTest />} />
          <Route path="/payment" element={<PaymentServices />} />
          <Route path="/routes" element={<RoutesPage />} />
          
          {/* Passenger Routes */}
          <Route path="/passenger" element={<PassengerDashboard />} />
          <Route path="/passenger/tracking" element={<LiveTracking />} />
          <Route path="/passenger/routes" element={<PassengerRoutes />} />
          <Route path="/passenger/booking" element={<Booking />} />
          <Route path="/passenger/wallet" element={<Wallet />} />
          <Route path="/passenger/analytics" element={<Analytics />} />
          <Route path="/passenger/profile" element={<PassengerProfile />} />
          <Route path="/passenger/settings" element={<PassengerSettings />} />
          <Route path="/passenger/traffic" element={<PassengerTrafficInfo />} />
          
          {/* General Settings Route */}
          <Route path="/settings" element={<PassengerSettings />} />
          
          {/* Operator Routes - Protected */}
          <Route 
            path="/operator" 
            element={
              <ProtectedRoute requiredRole="operator">
                <OperatorDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/operator/buses" 
            element={
              <ProtectedRoute requiredRole="operator">
                <ManageBuses />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/operator/routes" 
            element={
              <ProtectedRoute requiredRole="operator">
                <ManageRoutes />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/operator/traffic" 
            element={
              <ProtectedRoute requiredRole="operator">
                <TrafficAlerts />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/operator/transactions" 
            element={
              <ProtectedRoute requiredRole="operator">
                <Transactions />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/operator/settings" 
            element={
              <ProtectedRoute requiredRole="operator">
                <OperatorSettings />
              </ProtectedRoute>
            } 
          />
          
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
