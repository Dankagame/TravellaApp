import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/Navbar";
import BusMap from "@/components/maps/BusMap";
import { 
  Bus, 
  Clock, 
  MapPin, 
  Route,
  Search,
  Navigation,
  Users,
  Zap,
  Bell,
  CheckCircle2,
  CreditCard,
  ArrowRight,
  Star,
  Calendar
} from "lucide-react";
import { motion } from "framer-motion";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/Navbar";
import BusMap from "@/components/maps/BusMap";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { 
  Bus, 
  Clock, 
  MapPin, 
  Route,
  Search,
  Navigation,
  Users,
  Zap,
  Bell,
  CheckCircle2,
  CreditCard,
  ArrowRight,
  Star,
  Calendar,
  Loader2,
  AlertCircle,
  RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";

const BusTracking = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedBus, setSelectedBus] = useState(null);
  const [showBooking, setShowBooking] = useState(false);
  const [activeTab, setActiveTab] = useState("routes");
  
  // Real data states
  const [routes, setRoutes] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Load data on component mount and set up real-time updates
  useEffect(() => {
    loadData();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(loadData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      setError(null);
      
      // Load routes and buses in parallel
      const [routesResponse, busesResponse] = await Promise.all([
        ApiConfig.getActiveRoutes(),
        ApiConfig.getAllBuses({ status: 'active' })
      ]);

      if (routesResponse.success) {
        // Transform route data to match component expectations
        const formattedRoutes = (routesResponse.data || []).map((route: any) => ({
          id: route._id,
          _id: route._id,
          name: route.name,
          routeNumber: route.routeNumber,
          from: route.startPoint,
          to: route.endPoint,
          startPoint: route.startPoint,
          endPoint: route.endPoint,
          nextBus: "5 min", // Mock for now - would need real-time calculation
          frequency: `Every ${route.frequency} min`,
          price: `${route.fare} RWF`,
          fare: route.fare,
          distance: route.distance,
          estimatedDuration: route.estimatedDuration,
          stops: route.stops || [],
          operatingHours: route.operatingHours,
          routeType: route.routeType,
          status: route.status,
          buses: [] // Will be populated below
        }));
        
        setRoutes(formattedRoutes);
      }

      if (busesResponse.success) {
        // Transform bus data
        const formattedBuses = (busesResponse.data || []).map((bus: any) => {
          // Use Rwanda coordinates if no location is provided
          const defaultPositions = [
            [-1.9403, 29.8739], // Kigali City
            [-1.9500, 29.8700], // Nyarugenge
            [-1.9450, 29.8800], // Gasabo
            [-1.9380, 29.8650], // Kicukiro
            [-1.9320, 29.8820], // Kimisagara
          ];
          
          const randomPosition = defaultPositions[Math.floor(Math.random() * defaultPositions.length)];
          const position = bus.location 
            ? [bus.location.latitude, bus.location.longitude]
            : randomPosition;

          return {
            id: bus._id,
            _id: bus._id,
            busNumber: bus.busNumber,
            plateNumber: bus.plateNumber,
            capacity: bus.capacity,
            currentPassengers: bus.currentPassengers || 0,
            status: bus.status,
            busType: bus.busType,
            operatorId: bus.operatorId,
            routeId: bus.routeId,
            position: position,
            route: bus.route ? `${bus.route.startPoint} → ${bus.route.endPoint}` : 'Unknown Route',
            routeName: bus.route?.name || 'Unknown Route',
            currentStop: bus.location ? 'Live Location' : 'Unknown',
            nextStop: 'Next Stop', // Mock for now
            eta: bus.status === 'active' ? `${Math.floor(Math.random() * 20 + 5)} min` : 'Stopped',
            delay: Math.floor(Math.random() * 5),
            speed: bus.status === 'active' ? Math.floor(Math.random() * 40 + 20) : 0,
            operator: bus.operator,
            fuelType: bus.fuelType,
            manufactureYear: bus.manufactureYear
          };
        });
        
        setBuses(formattedBuses);
        
        // Update routes with their buses
        if (routesResponse.success) {
          const updatedRoutes = routes.map(route => ({
            ...route,
            buses: formattedBuses.filter(bus => bus.routeId === route.id)
          }));
          setRoutes(updatedRoutes);
        }
      }

      setLastUpdated(new Date());
    } catch (err: any) {
      console.error('Error loading data:', err);
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Refresh data manually
  const refreshData = () => {
    setLoading(true);
    loadData();
  };

  // Filter routes based on search query
  const filteredRoutes = routes.filter(route =>
    route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.startPoint?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.endPoint?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.routeNumber?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get all buses for the map view
  const allBuses = buses;

  const handleBusSelect = (bus: any) => {
    setSelectedBus(bus);
    setActiveTab("map");
  };

  const handleBookTrip = (bus: any) => {
          currentPassengers: 28,
          position: [-1.9450, 29.8800],
          route: "Downtown → Airport",
          speed: 32
        }
      ]
    },
    {
      id: "R002", 
      name: "University Loop",
      from: "Campus Gate",
      to: "Student Center",
      nextBus: "5 min",
      frequency: "Every 10 min", 
      price: "$1.75",
      buses: [
        { 
          id: "BUS012", 
          currentStop: "Library", 
          nextStop: "Science Building", 
          eta: "5 min", 
          delay: 0,
          capacity: 45,
          currentPassengers: 22,
          position: [-1.9500, 29.8700],
          route: "University → Hospital",
          speed: 28
        },
        { 
          id: "BUS033", 
          currentStop: "Parking Lot C", 
          nextStop: "Campus Gate", 
          eta: "15 min", 
          delay: -2,
          capacity: 45,
          currentPassengers: 31,
          position: [-1.9380, 29.8650],
          route: "Station → Mall",
          speed: 0
        }
      ]
    },
    {
      id: "R003",
      name: "Shopping District",
      from: "Mall Entrance",
      to: "Fashion Street",
      nextBus: "8 min",
      frequency: "Every 20 min",
      price: "$2.00",
      buses: [
        { 
          id: "BUS007", 
          currentStop: "Food Court", 
          nextStop: "Electronics Plaza", 
          eta: "8 min", 
          delay: 5,
          capacity: 35,
          currentPassengers: 12,
          position: [-1.9420, 29.8750],
          route: "City Center → Suburb",
          speed: 35
        }
      ]
    }
  ];

  const filteredRoutes = routes.filter(route =>
    route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.from.toLowerCase().includes(searchQuery.toLowerCase()) ||
    route.to.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Get all buses for the map view
  const allBuses = routes.flatMap(route => 
    route.buses.map(bus => ({
      ...bus,
      route: route.name
    }))
  );

  const [liveBuses, setLiveBuses] = useState<any[]>([]);
  useEffect(() => {
    let mounted = true;
    import("@/ApiConfing/ApiConfig").then(({ default: Api }) => {
      Api.getAllBuses()
        .then((res: any) => {
          const data = res?.data ?? res ?? [];
          if (mounted && Array.isArray(data)) setLiveBuses(data);
        })
        .catch(console.error);
    });

    return () => { mounted = false; };
  }, []);

  const handleBusSelect = (bus) => {
    setSelectedBus(bus);
    setActiveTab("map");
  };

  const handleBookTrip = (bus) => {
    setSelectedBus(bus);
    setShowBooking(true);
  };

  const BookingModal = () => {
    if (!showBooking || !selectedBus) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bus className="w-5 h-5" />
              Book Trip - {selectedBus.id}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Route:</span>
                <span className="font-medium">{selectedBus.route}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Stop:</span>
                <span className="font-medium">{selectedBus.currentStop}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">ETA:</span>
                <span className="font-medium text-green-600">{selectedBus.eta}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Capacity:</span>
                <span className="font-medium">{selectedBus.currentPassengers}/{selectedBus.capacity}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Price:</span>
                <span className="font-medium text-lg">{selectedBus.routePrice}</span>
              </div>
            </div>
            
            <div className="pt-4 border-t">
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setShowBooking(false)}
                >
                  Cancel
                </Button>
                <Button 
                  className="flex-1"
                  onClick={() => {
                    // Handle booking logic here
                    alert(`Trip booked on ${selectedBus.id}!`);
                    setShowBooking(false);
                  }}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Book Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-20 pb-12 gradient-hero">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge variant="secondary" className="mb-4">Bus Tracking</Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                Never Miss{" "}
                <span className="text-gradient">Your Bus</span>
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                Track specific buses, get arrival predictions, and receive real-time notifications.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <Card className="max-w-2xl mx-auto">
            <CardContent className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search routes, bus stops, or destinations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Main Content with Tabs */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-sm mx-auto mb-8">
              <TabsTrigger value="routes">Routes & Buses</TabsTrigger>
              <TabsTrigger value="map">Live Map</TabsTrigger>
            </TabsList>

            {/* Routes Tab */}
            <TabsContent value="routes">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Routes List */}
                <div className="lg:col-span-2 space-y-4">
                  <h2 className="text-2xl font-bold mb-6">Available Routes</h2>
                  
                  {filteredRoutes.map((route, index) => (
                    <motion.div
                      key={route.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <Card 
                        className={`cursor-pointer transition-all hover:shadow-lg ${
                          selectedRoute === route.id ? 'border-primary shadow-md' : ''
                        }`}
                        onClick={() => setSelectedRoute(selectedRoute === route.id ? null : route.id)}
                      >
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div>
                              <CardTitle className="flex items-center gap-2">
                                <Route className="w-5 h-5 text-primary" />
                                {route.name}
                              </CardTitle>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                                <span>{route.from} → {route.to}</span>
                                <Badge variant="outline">{route.price}</Badge>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-green-600">{route.nextBus}</div>
                              <div className="text-xs text-muted-foreground">{route.frequency}</div>
                            </div>
                          </div>
                        </CardHeader>

                        {selectedRoute === route.id && (
                          <CardContent className="pt-0">
                            <div className="space-y-4">
                              <h4 className="font-semibold">Active Buses</h4>
                              {route.buses.map((bus) => (
                                <div key={bus.id} className="p-3 bg-secondary/50 rounded-lg">
                                  <div className="flex items-center justify-between mb-2">
                                    <Badge variant="outline">{bus.id}</Badge>
                                    <div className="flex items-center gap-2">
                                      <Clock className="w-3 h-3" />
                                      <span className="text-sm font-medium">{bus.eta}</span>
                                      {bus.delay > 0 && (
                                        <Badge variant="destructive" className="text-xs">+{bus.delay}m</Badge>
                                      )}
                                      {bus.delay < 0 && (
                                        <Badge variant="secondary" className="text-xs">{bus.delay}m</Badge>
                                      )}
                                    </div>
                                  </div>
                                  
                                  <div className="text-sm text-muted-foreground mb-2">
                                    <div className="flex items-center gap-2 mb-1">
                                      <MapPin className="w-3 h-3" />
                                      Currently at: <span className="font-medium">{bus.currentStop}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                      <Navigation className="w-3 h-3" />
                                      Next stop: <span className="font-medium">{bus.nextStop}</span>
                                    </div>
                                  </div>

                                  {/* Capacity Bar */}
                                  <div className="flex items-center gap-2 mb-3">
                                    <Users className="w-3 h-3" />
                                    <div className="flex-1 bg-secondary rounded-full h-2">
                                      <div 
                                        className="bg-primary h-full rounded-full transition-all" 
                                        style={{ width: `${(bus.currentPassengers / bus.capacity) * 100}%` }}
                                      />
                                    </div>
                                    <span className="text-xs">{bus.currentPassengers}/{bus.capacity}</span>
                                  </div>
                                  
                                  <div className="flex gap-2">
                                    <Button 
                                      size="sm" 
                                      variant="outline" 
                                      className="flex-1"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleBusSelect(bus);
                                      }}
                                    >
                                      <Navigation className="w-3 h-3 mr-1" />
                                      Track on Map
                                    </Button>
                                    <Button 
                                      size="sm" 
                                      className="flex-1"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleBookTrip(bus);
                                      }}
                                    >
                                      <Zap className="w-3 h-3 mr-1" />
                                      Book Trip
                                    </Button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    </motion.div>
                  ))}
                </div>

                {/* Sidebar - same as before */}
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Tracking Features</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium">Real-time Updates</h4>
                          <p className="text-sm text-muted-foreground">Live ETAs updated every 30 seconds</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium">Delay Notifications</h4>
                          <p className="text-sm text-muted-foreground">Instant alerts for schedule changes</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <h4 className="font-medium">Capacity Info</h4>
                          <p className="text-sm text-muted-foreground">See how crowded each bus is</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {selectedBus && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Selected Bus</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Bus ID:</span>
                            <span className="font-medium">{selectedBus.id}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">ETA:</span>
                            <span className="font-medium">{selectedBus.eta}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Speed:</span>
                            <span className="font-medium">{selectedBus.speed} km/h</span>
                          </div>
                          <Button 
                            className="w-full mt-3"
                            onClick={() => handleBookTrip(selectedBus)}
                          >
                            <Zap className="w-4 h-4 mr-2" />
                            Book This Bus
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Map Tab */}
            <TabsContent value="map">
              <div className="grid lg:grid-cols-4 gap-6">
                {/* Map Component */}
                <div className="lg:col-span-3">
                  <Card className="h-[600px]">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Navigation className="w-5 h-5" />
                        Live Bus Tracking
                        {selectedBus && (
                          <Badge variant="secondary">Tracking {selectedBus.id}</Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                      <CardContent className="h-full">
                      <BusMap 
                        onBusSelect={handleBusSelect}
                        selectedBusId={selectedBus?.id}
                      />
                    </CardContent>
                  </Card>
                </div>

                {/* Live Bus List */}
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Bus className="w-5 h-5" />
                        Live Buses
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
                      {allBuses.map((bus, index) => (
                        <motion.div
                          key={bus.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.1 }}
                          className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                            selectedBus?.id === bus.id ? 'border-primary bg-primary/5' : 'border-border'
                          }`}
                          onClick={() => handleBusSelect(bus)}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <Badge variant="outline" className="text-xs">
                              {bus.id}
                            </Badge>
                            <div className="flex items-center gap-1 text-sm text-green-600">
                              <Clock className="w-3 h-3" />
                              {bus.eta}
                            </div>
                          </div>
                          <p className="text-sm font-medium mb-2">{bus.route}</p>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                            <div className="flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              {bus.currentPassengers}/{bus.capacity}
                            </div>
                            <div className="flex-1 bg-secondary rounded-full h-1.5">
                              <div 
                                className="bg-primary h-full rounded-full transition-all" 
                                style={{ width: `${(bus.currentPassengers / bus.capacity) * 100}%` }}
                              />
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            className="w-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBookTrip(bus);
                            }}
                          >
                            <Zap className="w-3 h-3 mr-1" />
                            Book Trip
                          </Button>
                        </motion.div>
                      ))}
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <BookingModal />

      {/* Features */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold mb-4">Smart Tracking Features</h2>
            <p className="text-muted-foreground">
              Advanced tools to make your commute predictable and stress-free
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card variant="interactive">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold mb-2">Accurate ETAs</h3>
                <p className="text-sm text-muted-foreground">
                  Precise arrival times based on real traffic and route data
                </p>
              </CardContent>
            </Card>

            <Card variant="interactive">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Bell className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold mb-2">Smart Notifications</h3>
                <p className="text-sm text-muted-foreground">
                  Get alerts when your bus is approaching or delayed
                </p>
              </CardContent>
            </Card>

            <Card variant="interactive">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Users className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold mb-2">Crowd Information</h3>
                <p className="text-sm text-muted-foreground">
                  See real-time passenger capacity for each bus
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default BusTracking;