import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Bus, 
  MapPin, 
  Clock, 
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Wallet,
  Loader2,
  AlertCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";

const Booking = () => {
  const [step, setStep] = useState(1);
  const [selectedRoute, setSelectedRoute] = useState("");
  const [selectedBus, setSelectedBus] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [routes, setRoutes] = useState<any[]>([]);
  const [availableBuses, setAvailableBuses] = useState<any[]>([]);
  const [loadingBuses, setLoadingBuses] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [bookingId, setBookingId] = useState<string>("");
  const { toast } = useToast();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Load routes data on component mount
  useEffect(() => {
    loadRoutes();
    loadWalletBalance();
  }, []);

  const loadWalletBalance = async () => {
    try {
      const response = await ApiConfig.getCard();
      if (response.success && response.data) {
        setWalletBalance(response.data.balance || 0);
      }
    } catch (err) {
      console.error('Error loading wallet balance:', err);
    }
  };

  // Check if route was pre-selected from navigation (state or URL params)
  useEffect(() => {
    if (routes.length > 0) {
      // Check URL query params first
      const routeParam = searchParams.get('route');
      // Check location state second
      const stateRouteId = location.state?.routeId;
      
      const routeId = routeParam || stateRouteId;
      
      if (routeId) {
        const preSelectedRoute = routes.find(r => r.id === routeId);
        if (preSelectedRoute) {
          setSelectedRoute(routeId);
        }
      }
    }
  }, [searchParams, location.state, routes]);

  // Load buses when route is selected
  useEffect(() => {
    if (selectedRoute) {
      loadBusesForRoute(selectedRoute);
    } else {
      setAvailableBuses([]);
      setSelectedBus("");
    }
  }, [selectedRoute]);

  const loadBusesForRoute = async (routeId: string) => {
    try {
      setLoadingBuses(true);
      
      const response = await ApiConfig.getBusesByRoute(routeId);
      
      if (response.success) {
        // Transform API bus data
        const transformedBuses = (response.data || []).map((bus: any) => ({
          id: bus._id,
          name: `${bus.busNumber} (${bus.busType})`,
          busNumber: bus.busNumber,
          plateNumber: bus.plateNumber,
          busType: bus.busType,
          eta: generateRandomETA(), // Generate random ETA since real-time data might not be available
          seats: bus.capacity - bus.currentPassengers,
          capacity: bus.capacity,
          currentPassengers: bus.currentPassengers,
          status: bus.status,
          operator: bus.operator?.name || 'Unknown Operator'
        }));
        
        setAvailableBuses(transformedBuses);
      } else {
        throw new Error('Failed to load buses for this route');
      }
    } catch (err: any) {
      console.error('Error loading buses:', err);
      // Fallback to mock data if API fails
      setAvailableBuses(generateMockBuses());
    } finally {
      setLoadingBuses(false);
    }
  };

  const generateRandomETA = () => {
    const minutes = Math.floor(Math.random() * 25) + 3; // 3-28 minutes
    return `${minutes} min`;
  };

  const generateMockBuses = () => [
    { id: "BUS001", name: "Express 42", busNumber: "KG-001-A", busType: "express", eta: "5 min", seats: 12, capacity: 50, currentPassengers: 38, status: "active", operator: "City Transport" },
    { id: "BUS002", name: "Local 15", busNumber: "KG-002-B", busType: "standard", eta: "12 min", seats: 8, capacity: 45, currentPassengers: 37, status: "active", operator: "Metro Bus" },
    { id: "BUS003", name: "Rapid 7", busNumber: "KG-003-C", busType: "luxury", eta: "18 min", seats: 20, capacity: 40, currentPassengers: 20, status: "active", operator: "Premium Transit" },
  ];

  const loadRoutes = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await ApiConfig.getAllRoutes();
      
      if (response.success) {
        // Transform API data to match component expectations
        const transformedRoutes = (response.data || []).map((route: any) => ({
          id: route._id,
          name: route.name,
          start: route.startPoint,
          end: route.endPoint,
          distance: `${route.distance} km`,
          duration: `${route.estimatedDuration} min`,
          price: route.fare, // Price as number
          frequency: `Every ${route.frequency} min`,
          firstBus: route.operatingHours.start,
          lastBus: route.operatingHours.end,
          category: route.routeType,
          routeNumber: route.routeNumber,
          color: route.color || '#0D9488'
        }));
        
        setRoutes(transformedRoutes);
      } else {
        throw new Error('Failed to load routes');
      }
    } catch (err: any) {
      console.error('Error loading routes:', err);
      setError(err.message || 'Failed to load routes');
      // Fallback to mock data
      setRoutes([
        { id: "R001", name: "Kigali Express", start: "Nyabugogo", end: "Kimisagara", price: 500 },
        { id: "R002", name: "Downtown Express", start: "Central Station", end: "Airport Terminal", price: 1200 },
        { id: "R003", name: "City Loop", start: "City Center", end: "Shopping Mall", price: 800 },
        { id: "R004", name: "University Line", start: "University Campus", end: "Hospital Complex", price: 600 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const currentRoute = routes.find(r => r.id === selectedRoute);
  const currentBus = availableBuses.find(b => b.id === selectedBus);

  const handleConfirmBooking = async () => {
    if (!currentRoute || !currentBus) return;

    // Check if user has sufficient balance
    if (walletBalance < currentRoute.price) {
      toast({
        title: "Insufficient Balance",
        description: `You need RWF ${currentRoute.price.toLocaleString()} but only have RWF ${walletBalance.toLocaleString()}. Please top up your wallet.`,
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Process payment through wallet
      const paymentResponse = await ApiConfig.processPayment({
        routeId: selectedRoute,
        busId: selectedBus,
        amount: currentRoute.price,
        paymentType: 'bus'
      });

      if (paymentResponse.success) {
        // Generate booking ID
        const newBookingId = `TRV-${Date.now().toString().slice(-6)}`;
        setBookingId(newBookingId);

        // Update wallet balance
        setWalletBalance(paymentResponse.data.newBalance);

        // Move to success step
        setStep(4);

        toast({
          title: "Booking Confirmed! 🎉",
          description: `Trip booked successfully. RWF ${currentRoute.price.toLocaleString()} deducted from wallet.`,
        });
      } else {
        throw new Error(paymentResponse.message || 'Payment failed');
      }
    } catch (error: any) {
      console.error('Booking error:', error);
      toast({
        title: "Booking Failed",
        description: error.message || 'Unable to process booking. Please try again.',
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout userType="passenger">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading routes...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout userType="passenger">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <p className="text-destructive mb-4">Error: {error}</p>
            <Button onClick={loadRoutes}>
              Try Again
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="passenger">
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Book a Trip</h1>
          <p className="text-muted-foreground">Select your route and bus to book instantly</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-between">
          {[
            { num: 1, label: "Route" },
            { num: 2, label: "Bus" },
            { num: 3, label: "Confirm" },
            { num: 4, label: "Done" },
          ].map((s, index) => (
            <div key={s.num} className="flex items-center">
              <div className={`flex items-center gap-2 ${step >= s.num ? "text-primary" : "text-muted-foreground"}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step >= s.num ? "bg-primary text-primary-foreground" : "bg-muted"
                }`}>
                  {step > s.num ? <CheckCircle2 className="w-5 h-5" /> : s.num}
                </div>
                <span className="hidden sm:block text-sm font-medium">{s.label}</span>
              </div>
              {index < 3 && (
                <div className={`w-8 sm:w-16 h-0.5 mx-2 ${step > s.num ? "bg-primary" : "bg-muted"}`} />
              )}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Select Route */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Select Your Route</CardTitle>
                  <CardDescription>Choose where you want to go</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select value={selectedRoute} onValueChange={setSelectedRoute}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a route" />
                    </SelectTrigger>
                    <SelectContent>
                      {routes.map((route) => (
                        <SelectItem key={route.id} value={route.id}>
                          {route.name} ({route.start} → {route.end})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {currentRoute && (
                    <div className="p-4 rounded-lg bg-secondary/50 space-y-3">
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5 text-primary" />
                        <div>
                          <p className="font-medium">{currentRoute.start} → {currentRoute.end}</p>
                          <p className="text-sm text-muted-foreground">{currentRoute.name}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {currentRoute.duration && (
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              <span>{currentRoute.duration}</span>
                            </div>
                          )}
                          {currentRoute.distance && (
                            <span>{currentRoute.distance}</span>
                          )}
                          {currentRoute.category && (
                            <Badge variant="secondary" className="text-xs capitalize">
                              {currentRoute.category}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-border">
                        <span className="text-muted-foreground">Fare</span>
                        <span className="text-xl font-bold text-primary">RWF {currentRoute.price.toLocaleString()}</span>
                      </div>
                      {(currentRoute.firstBus && currentRoute.lastBus) && (
                        <div className="text-xs text-muted-foreground">
                          Operating hours: {currentRoute.firstBus} - {currentRoute.lastBus}
                        </div>
                      )}
                    </div>
                  )}

                  <Button 
                    className="w-full" 
                    variant="hero" 
                    disabled={!selectedRoute}
                    onClick={() => setStep(2)}
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Select Bus */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Choose Your Bus</CardTitle>
                  <CardDescription>Select from available buses on this route</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {loadingBuses ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="text-center">
                        <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
                        <p className="text-muted-foreground">Loading buses...</p>
                      </div>
                    </div>
                  ) : availableBuses.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                        <Bus className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="font-semibold mb-2">No buses available</h3>
                      <p className="text-muted-foreground">No buses found for this route at the moment.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {availableBuses.map((bus) => (
                        <div
                          key={bus.id}
                          onClick={() => setSelectedBus(bus.id)}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedBus === bus.id 
                              ? "border-primary bg-primary/5" 
                              : "border-border hover:border-primary/50"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                bus.busType === 'luxury' ? 'bg-purple-100' :
                                bus.busType === 'express' ? 'bg-blue-100' : 'bg-primary/10'
                              }`}>
                                <Bus className={`w-5 h-5 ${
                                  bus.busType === 'luxury' ? 'text-purple-600' :
                                  bus.busType === 'express' ? 'text-blue-600' : 'text-primary'
                                }`} />
                              </div>
                              <div>
                                <p className="font-medium">{bus.name}</p>
                                <p className="text-sm text-muted-foreground">
                                  {bus.plateNumber} • {bus.operator}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <Badge 
                                    variant={
                                      bus.busType === 'luxury' ? 'secondary' :
                                      bus.busType === 'express' ? 'default' : 'outline'
                                    }
                                    className="text-xs capitalize"
                                  >
                                    {bus.busType}
                                  </Badge>
                                  <Badge variant={bus.status === 'active' ? 'success' : 'destructive'} className="text-xs">
                                    {bus.status}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant="success" className="mb-1">{bus.eta}</Badge>
                              <p className="text-xs text-muted-foreground">{bus.seats} seats available</p>
                              <p className="text-xs text-muted-foreground">
                                {bus.currentPassengers}/{bus.capacity} passengers
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                      Back
                    </Button>
                    <Button 
                      variant="hero" 
                      disabled={!selectedBus}
                      onClick={() => setStep(3)}
                      className="flex-1"
                    >
                      Continue
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Confirm */}
          {step === 3 && currentRoute && currentBus && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle>Confirm Your Booking</CardTitle>
                  <CardDescription>Review your trip details before confirming</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 rounded-lg bg-secondary/50 space-y-4">
                    <div className="flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">{currentRoute.start} → {currentRoute.end}</p>
                        <p className="text-sm text-muted-foreground">{currentRoute.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Bus className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">{currentBus.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {currentBus.plateNumber} • Arriving in {currentBus.eta}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs capitalize">
                            {currentBus.busType}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {currentBus.currentPassengers}/{currentBus.capacity} passengers
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-primary" />
                      <div>
                        <p className="font-medium">Today</p>
                        <p className="text-sm text-muted-foreground">
                          Estimated travel time: {currentRoute.duration || '45 min'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg border-2 border-dashed border-primary/30 bg-primary/5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-muted-foreground">Trip Fare</span>
                      <span className="font-medium">RWF {currentRoute.price.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-muted-foreground">Wallet Balance</span>
                      <span className={`font-medium ${walletBalance >= currentRoute.price ? 'text-success' : 'text-destructive'}`}>
                        RWF {walletBalance.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-border">
                      <span className="font-semibold">Total to Pay</span>
                      <span className="text-2xl font-bold text-primary">RWF {currentRoute.price.toLocaleString()}</span>
                    </div>
                    {walletBalance >= currentRoute.price ? (
                      <div className="flex items-center justify-between text-sm text-muted-foreground mt-2">
                        <span>Balance after trip</span>
                        <span>RWF {(walletBalance - currentRoute.price).toLocaleString()}</span>
                      </div>
                    ) : (
                      <div className="mt-2 p-2 rounded bg-destructive/10 text-destructive text-sm">
                        Insufficient balance. Need RWF {(currentRoute.price - walletBalance).toLocaleString()} more.
                      </div>
                    )}
                  </div>

                  <div className={`flex items-center gap-2 p-3 rounded-lg ${
                    walletBalance >= currentRoute.price 
                      ? 'bg-success/10 text-success' 
                      : 'bg-destructive/10 text-destructive'
                  }`}>
                    <Wallet className="w-5 h-5" />
                    <span className="text-sm font-medium">
                      {walletBalance >= currentRoute.price 
                        ? 'Payment will be deducted from your wallet'
                        : 'Insufficient wallet balance - please top up first'
                      }
                    </span>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                      Back
                    </Button>
                    {walletBalance < currentRoute.price ? (
                      <Button 
                        variant="default" 
                        onClick={() => navigate('/passenger/wallet')}
                        className="flex-1"
                      >
                        Top Up Wallet
                        <Wallet className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button 
                        variant="hero" 
                        onClick={handleConfirmBooking}
                        disabled={isProcessing || walletBalance < currentRoute.price}
                        className="flex-1"
                      >
                        {isProcessing ? "Processing..." : 
                         walletBalance < currentRoute.price ? "Insufficient Balance" :
                         "Confirm & Pay"}
                        <CreditCard className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Step 4: Success */}
          {step === 4 && currentRoute && currentBus && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="text-center">
                <CardContent className="py-12">
                  <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle2 className="w-10 h-10 text-success" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Booking Confirmed!</h2>
                  <p className="text-muted-foreground mb-6">Your trip has been booked successfully</p>
                  
                  <div className="p-4 rounded-lg bg-secondary/50 max-w-sm mx-auto mb-6 text-left">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Route</span>
                        <span className="font-medium">{currentRoute.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Bus</span>
                        <span className="font-medium">{currentBus.name}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Plate</span>
                        <span className="font-medium">{currentBus.plateNumber}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Type</span>
                        <span className="font-medium capitalize">{currentBus.busType}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Booking ID</span>
                        <span className="font-medium">{bookingId || `TRV-${Date.now().toString().slice(-6)}`}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount Paid</span>
                        <span className="font-medium">RWF {currentRoute.price.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Payment Method</span>
                        <span className="font-medium">TapGo Wallet</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3 justify-center">
                    <Button variant="outline" onClick={() => { 
                      setStep(1); 
                      setSelectedRoute(""); 
                      setSelectedBus(""); 
                      setAvailableBuses([]);
                    }}>
                      Book Another Trip
                    </Button>
                    <Button variant="default" onClick={() => navigate('/passenger/wallet')}>
                      View Transaction
                    </Button>
                    <Button 
                      variant="hero" 
                      onClick={() => navigate('/passenger/tracking', {
                        state: {
                          busId: currentBus.id,
                          busNumber: currentBus.busNumber,
                          route: `${currentRoute.start} → ${currentRoute.end}`,
                          routeName: currentRoute.name,
                          plateNumber: currentBus.plateNumber,
                          busType: currentBus.busType,
                          bookingId: bookingId || `TRV-${Date.now().toString().slice(-6)}`,
                          tripBooked: true
                        }
                      })}
                    >
                      Track Your Bus
                      <MapPin className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </DashboardLayout>
  );
};

export default Booking;
