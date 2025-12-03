import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  RefreshCw,
  X
} from "lucide-react";
import { motion } from "framer-motion";

// Mock route data for Rwanda
const mockRoutes = [
  {
    id: "route-1",
    _id: "route-1",
    name: "City Express",
    routeNumber: "RT-001",
    startPoint: "Nyabugogo",
    endPoint: "Kimisagara",
    from: "Nyabugogo",
    to: "Kimisagara",
    fare: 300,
    price: "300 RWF",
    distance: 8.5,
    estimatedDuration: 25,
    frequency: 15,
    nextBus: "5 min",
    routeType: "urban",
    status: "active",
    operatingHours: { start: "05:00", end: "22:00" },
    stops: [
      { name: "Nyabugogo Terminal", order: 1, location: { latitude: -1.9403, longitude: 29.8739 } },
      { name: "Kacyiru", order: 2, location: { latitude: -1.9450, longitude: 29.8800 } },
      { name: "Remera", order: 3, location: { latitude: -1.9320, longitude: 29.8820 } },
      { name: "Kimisagara", order: 4, location: { latitude: -1.9250, longitude: 29.8750 } }
    ],
    buses: []
  },
  {
    id: "route-2",
    _id: "route-2",
    name: "Cross City",
    routeNumber: "RT-002",
    startPoint: "Remera",
    endPoint: "Kicukiro",
    from: "Remera",
    to: "Kicukiro",
    fare: 250,
    price: "250 RWF",
    distance: 6.2,
    estimatedDuration: 20,
    frequency: 12,
    nextBus: "8 min",
    routeType: "urban",
    status: "active",
    operatingHours: { start: "05:30", end: "22:30" },
    stops: [
      { name: "Remera", order: 1, location: { latitude: -1.9320, longitude: 29.8820 } },
      { name: "Nyarutarama", order: 2, location: { latitude: -1.9280, longitude: 29.8850 } },
      { name: "Kicukiro", order: 3, location: { latitude: -1.9380, longitude: 29.8650 } }
    ],
    buses: []
  },
  {
    id: "route-3",
    _id: "route-3",
    name: "Airport Line",
    routeNumber: "RT-003",
    startPoint: "Kanombe",
    endPoint: "Gisozi",
    from: "Kanombe",
    to: "Gisozi",
    fare: 500,
    price: "500 RWF",
    distance: 12.8,
    estimatedDuration: 35,
    frequency: 20,
    nextBus: "12 min",
    routeType: "express",
    status: "active",
    operatingHours: { start: "04:00", end: "23:00" },
    stops: [
      { name: "Kanombe Airport", order: 1, location: { latitude: -1.9686, longitude: 30.1394 } },
      { name: "Kicukiro", order: 2, location: { latitude: -1.9380, longitude: 29.8650 } },
      { name: "Gisozi", order: 3, location: { latitude: -1.9500, longitude: 29.8700 } }
    ],
    buses: []
  },
  {
    id: "route-4",
    _id: "route-4",
    name: "Southern Route",
    routeNumber: "RT-004",
    startPoint: "Muhanga",
    endPoint: "Nyanza",
    from: "Muhanga",
    to: "Nyanza",
    fare: 800,
    price: "800 RWF",
    distance: 45.5,
    estimatedDuration: 90,
    frequency: 30,
    nextBus: "15 min",
    routeType: "intercity",
    status: "active",
    operatingHours: { start: "06:00", end: "20:00" },
    stops: [
      { name: "Muhanga", order: 1, location: { latitude: -2.0833, longitude: 29.7500 } },
      { name: "Ruhango", order: 2, location: { latitude: -2.1500, longitude: 29.7000 } },
      { name: "Nyanza", order: 3, location: { latitude: -2.3500, longitude: 29.7500 } }
    ],
    buses: []
  },
  {
    id: "route-5",
    _id: "route-5",
    name: "Northern Express",
    routeNumber: "RT-005",
    startPoint: "Kigali",
    endPoint: "Musanze",
    from: "Kigali",
    to: "Musanze",
    fare: 1500,
    price: "1500 RWF",
    distance: 85.0,
    estimatedDuration: 120,
    frequency: 60,
    nextBus: "25 min",
    routeType: "intercity",
    status: "active",
    operatingHours: { start: "05:00", end: "19:00" },
    stops: [
      { name: "Kigali Central", order: 1, location: { latitude: -1.9403, longitude: 29.8739 } },
      { name: "Ruhengeri", order: 2, location: { latitude: -1.5000, longitude: 29.6333 } },
      { name: "Musanze", order: 3, location: { latitude: -1.5000, longitude: 29.6333 } }
    ],
    buses: []
  },
  {
    id: "route-6",
    _id: "route-6",
    name: "Suburban Line",
    routeNumber: "RT-006",
    startPoint: "Gasabo",
    endPoint: "Nyarugenge",
    from: "Gasabo",
    to: "Nyarugenge",
    fare: 200,
    price: "200 RWF",
    distance: 5.5,
    estimatedDuration: 18,
    frequency: 10,
    nextBus: "3 min",
    routeType: "suburban",
    status: "active",
    operatingHours: { start: "05:00", end: "23:00" },
    stops: [
      { name: "Gasabo", order: 1, location: { latitude: -1.9450, longitude: 29.8800 } },
      { name: "Kimisagara", order: 2, location: { latitude: -1.9320, longitude: 29.8820 } },
      { name: "Nyarugenge", order: 3, location: { latitude: -1.9500, longitude: 29.8700 } }
    ],
    buses: []
  }
];

const BusTracking = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedBus, setSelectedBus] = useState(null);
  // Check if navigated from Routes page to show map view
  const initialView = location.state?.view === "map" ? "map" : "routes";
  const [activeView, setActiveView] = useState<"routes" | "buses" | "map">(initialView);
  
  // Real data states
  const [routes, setRoutes] = useState<any[]>([]);
  const [buses, setBuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Map popup state
  const [showMapPopup, setShowMapPopup] = useState(false);
  const [popupBus, setPopupBus] = useState<any>(null);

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

      let formattedRoutes: any[] = [];
      let formattedBuses: any[] = [];

      // Process routes - use mock data if API fails or returns empty
      if (routesResponse.success && routesResponse.data && routesResponse.data.length > 0) {
        formattedRoutes = routesResponse.data.map((route: any) => ({
          id: route._id,
          _id: route._id,
          name: route.name,
          routeNumber: route.routeNumber,
          from: route.startPoint,
          to: route.endPoint,
          startPoint: route.startPoint,
          endPoint: route.endPoint,
          nextBus: "5 min",
          frequency: `Every ${route.frequency} min`,
          price: `${route.fare} RWF`,
          fare: route.fare,
          distance: route.distance,
          estimatedDuration: route.estimatedDuration,
          stops: route.stops || [],
          operatingHours: route.operatingHours,
          routeType: route.routeType,
          status: route.status,
          buses: []
        }));
      } else {
        // Use mock routes if API fails or returns empty
        formattedRoutes = mockRoutes.map(route => ({
          ...route,
          frequency: `Every ${route.frequency} min`
        }));
      }

      // Process buses
      if (busesResponse.success && busesResponse.data && busesResponse.data.length > 0) {
        formattedBuses = busesResponse.data.map((bus: any) => {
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
            nextStop: 'Next Stop',
            eta: bus.status === 'active' ? `${Math.floor(Math.random() * 20 + 5)} min` : 'Stopped',
            delay: Math.floor(Math.random() * 5),
            speed: bus.status === 'active' ? Math.floor(Math.random() * 40 + 20) : 0,
            operator: bus.operator,
            fuelType: bus.fuelType,
            manufactureYear: bus.manufactureYear
          };
        });
      } else {
        // Create mock buses that match the mock routes
        formattedBuses = [
          {
            id: "bus-1",
            _id: "bus-1",
            busNumber: "KG-001",
            plateNumber: "RAB 001A",
            capacity: 40,
            currentPassengers: 25,
            status: "active",
            busType: "standard",
            routeId: "route-1",
            position: [-1.9403, 29.8739],
            route: "Nyabugogo → Kimisagara",
            routeName: "City Express",
            currentStop: "Nyabugogo Terminal",
            nextStop: "Kacyiru",
            eta: "5 min",
            delay: 0,
            speed: 35,
            operator: { companyName: "Kigali Bus Service" },
            fuelType: "diesel",
            manufactureYear: 2020
          },
          {
            id: "bus-2",
            _id: "bus-2",
            busNumber: "KG-015",
            plateNumber: "RAB 015B",
            capacity: 35,
            currentPassengers: 18,
            status: "active",
            busType: "luxury",
            routeId: "route-2",
            position: [-1.9320, 29.8820],
            route: "Remera → Kicukiro",
            routeName: "Cross City",
            currentStop: "Remera",
            nextStop: "Nyarutarama",
            eta: "8 min",
            delay: 2,
            speed: 32,
            operator: { companyName: "Rwanda Transit" },
            fuelType: "electric",
            manufactureYear: 2022
          },
          {
            id: "bus-3",
            _id: "bus-3",
            busNumber: "KG-023",
            plateNumber: "RAB 023C",
            capacity: 50,
            currentPassengers: 32,
            status: "active",
            busType: "express",
            routeId: "route-3",
            position: [-1.9686, 29.1394],
            route: "Kanombe → Gisozi",
            routeName: "Airport Line",
            currentStop: "Kanombe Airport",
            nextStop: "Kicukiro",
            eta: "12 min",
            delay: 0,
            speed: 45,
            operator: { companyName: "Airport Express" },
            fuelType: "diesel",
            manufactureYear: 2021
          },
          {
            id: "bus-4",
            _id: "bus-4",
            busNumber: "KG-007",
            plateNumber: "RAB 007D",
            capacity: 45,
            currentPassengers: 28,
            status: "active",
            busType: "standard",
            routeId: "route-4",
            position: [-2.0833, 29.7500],
            route: "Muhanga → Nyanza",
            routeName: "Southern Route",
            currentStop: "Muhanga",
            nextStop: "Ruhango",
            eta: "15 min",
            delay: 1,
            speed: 55,
            operator: { companyName: "South Transport" },
            fuelType: "diesel",
            manufactureYear: 2019
          },
          {
            id: "bus-5",
            _id: "bus-5",
            busNumber: "KG-042",
            plateNumber: "RAB 042E",
            capacity: 55,
            currentPassengers: 40,
            status: "active",
            busType: "express",
            routeId: "route-5",
            position: [-1.9403, 29.8739],
            route: "Kigali → Musanze",
            routeName: "Northern Express",
            currentStop: "Kigali Central",
            nextStop: "Ruhengeri",
            eta: "25 min",
            delay: 0,
            speed: 60,
            operator: { companyName: "Northern Express" },
            fuelType: "diesel",
            manufactureYear: 2023
          },
          {
            id: "bus-6",
            _id: "bus-6",
            busNumber: "KG-012",
            plateNumber: "RAB 012F",
            capacity: 30,
            currentPassengers: 15,
            status: "active",
            busType: "standard",
            routeId: "route-6",
            position: [-1.9450, 29.8800],
            route: "Gasabo → Nyarugenge",
            routeName: "Suburban Line",
            currentStop: "Gasabo",
            nextStop: "Kimisagara",
            eta: "3 min",
            delay: 0,
            speed: 28,
            operator: { companyName: "City Transport" },
            fuelType: "hybrid",
            manufactureYear: 2022
          },
          {
            id: "bus-7",
            _id: "bus-7",
            busNumber: "KG-028",
            plateNumber: "RAB 028G",
            capacity: 40,
            currentPassengers: 22,
            status: "active",
            busType: "luxury",
            routeId: "route-1",
            position: [-1.9450, 29.8800],
            route: "Nyabugogo → Kimisagara",
            routeName: "City Express",
            currentStop: "Kacyiru",
            nextStop: "Remera",
            eta: "7 min",
            delay: 0,
            speed: 30,
            operator: { companyName: "Kigali Bus Service" },
            fuelType: "electric",
            manufactureYear: 2023
          },
          {
            id: "bus-8",
            _id: "bus-8",
            busNumber: "KG-033",
            plateNumber: "RAB 033H",
            capacity: 35,
            currentPassengers: 20,
            status: "active",
            busType: "standard",
            routeId: "route-2",
            position: [-1.9380, 29.8650],
            route: "Remera → Kicukiro",
            routeName: "Cross City",
            currentStop: "Nyarutarama",
            nextStop: "Kicukiro",
            eta: "4 min",
            delay: 0,
            speed: 25,
            operator: { companyName: "Rwanda Transit" },
            fuelType: "diesel",
            manufactureYear: 2021
          }
        ];
      }
        
        setBuses(formattedBuses);
        
      // Link buses to routes
      const updatedRoutes = formattedRoutes.map(route => ({
            ...route,
            buses: formattedBuses.filter(bus => bus.routeId === route.id)
          }));
      
          setRoutes(updatedRoutes);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error('Error loading data:', err);
      // On error, use mock data
      const mockBuses = [
        {
          id: "bus-1",
          _id: "bus-1",
          busNumber: "KG-001",
          plateNumber: "RAB 001A",
          capacity: 40,
          currentPassengers: 25,
          status: "active",
          busType: "standard",
          routeId: "route-1",
          position: [-1.9403, 29.8739],
          route: "Nyabugogo → Kimisagara",
          routeName: "City Express",
          currentStop: "Nyabugogo Terminal",
          nextStop: "Kacyiru",
          eta: "5 min",
          delay: 0,
          speed: 35,
          operator: { companyName: "Kigali Bus Service" },
          fuelType: "diesel",
          manufactureYear: 2020
        },
        {
          id: "bus-2",
          _id: "bus-2",
          busNumber: "KG-015",
          plateNumber: "RAB 015B",
          capacity: 35,
          currentPassengers: 18,
          status: "active",
          busType: "luxury",
          routeId: "route-2",
          position: [-1.9320, 29.8820],
          route: "Remera → Kicukiro",
          routeName: "Cross City",
          currentStop: "Remera",
          nextStop: "Nyarutarama",
          eta: "8 min",
          delay: 2,
          speed: 32,
          operator: { companyName: "Rwanda Transit" },
          fuelType: "electric",
          manufactureYear: 2022
        }
      ];
      
      const routesWithBuses = mockRoutes.map(route => ({
        ...route,
        frequency: `Every ${route.frequency} min`,
        buses: mockBuses.filter(bus => bus.routeId === route.id)
      }));
      
      setRoutes(routesWithBuses);
      setBuses(mockBuses);
      setError(null); // Don't show error, just use mock data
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

  const handleRouteClick = (route: any) => {
    // Navigate to login page when clicking on a route
    navigate("/login", { 
      state: { 
        redirectTo: "/passenger/booking",
        routeId: route.id,
        message: "Please login as a passenger to book this route"
      } 
    });
  };

  const handleBusSelect = (bus: any) => {
    setSelectedBus(bus);
    setActiveView("buses");
  };

  const handleTrackBus = (bus: any) => {
    // Open map popup with bus information
    setPopupBus(bus);
    setShowMapPopup(true);
  };

  const closeMapPopup = () => {
    setShowMapPopup(false);
    setPopupBus(null);
  };

  const handleBookTrip = (bus: any) => {
    // Check if user is authenticated
    const isAuthenticated = ApiConfig.isAuthenticated();
    const userRole = ApiConfig.getUserRole();
    
    if (isAuthenticated && userRole === 'passenger') {
      // Navigate to booking page with bus info
      navigate("/passenger/booking", { 
        state: { 
          busId: bus.id,
          busNumber: bus.busNumber,
          route: bus.route,
          routeName: bus.routeName,
          price: bus.route?.fare || 300
        } 
      });
    } else {
      // Navigate to login page
      navigate("/login", { 
        state: { 
          redirectTo: "/passenger/booking",
          busId: bus.id,
          message: "Please login as a passenger to book this bus"
        } 
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-20 pb-8 gradient-hero">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-8"
            >
              <Badge variant="secondary" className="mb-4">Live Tracking • Rwanda</Badge>
              <h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4">
                Real-time bus locations and schedules in{" "}
                <span className="text-gradient">Rwanda</span>
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-6">
                Track buses, view routes, and plan your journey with live GPS updates
              </p>
            </motion.div>

            {/* Search and Filter Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="glass rounded-xl p-4 shadow-lg"
            >
              <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search routes, stops, or bus numbers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 h-12 bg-background/50 border-border"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select onValueChange={(value) => {
                if (value === "all") setSearchQuery("");
              }}>
                    <SelectTrigger className="w-40 h-12 bg-background/50">
                  <SelectValue placeholder="Route Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="urban">Urban</SelectItem>
                      <SelectItem value="suburban">Suburban</SelectItem>
                      <SelectItem value="intercity">Intercity</SelectItem>
                  <SelectItem value="express">Express</SelectItem>
                </SelectContent>
              </Select>
                  
                  <Button 
                    variant="outline" 
                    size="lg"
                    onClick={refreshData}
                    disabled={loading}
                    className="h-12 px-4 bg-background/50"
                  >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                  </Button>
                </div>
            </div>
              
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2 text-destructive"
                >
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-7xl mx-auto">

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                Last updated: {lastUpdated.toLocaleTimeString()}
          </div>
        </div>

            {/* View Toggle */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex gap-2 bg-card border border-border rounded-lg p-1">
                <Button
                  variant={activeView === "routes" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveView("routes")}
                  className="flex items-center gap-2"
                >
                  <Route className="w-4 h-4" />
                  Routes ({filteredRoutes.length})
                </Button>
                <Button
                  variant={activeView === "map" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveView("map")}
                  className="flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4" />
                  Live Map
                </Button>
                <Button
                  variant={activeView === "buses" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveView("buses")}
                  className="flex items-center gap-2"
                >
                  <Bus className="w-4 h-4" />
                  Buses ({allBuses.length})
                </Button>
              </div>
            </div>

            {activeView === "routes" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
                  className="grid gap-6 lg:grid-cols-2"
            >
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                      <Card key={i} className="shadow-card">
                    <CardContent className="p-6">
                      <div className="space-y-3">
                            <div className="h-4 bg-muted rounded animate-pulse"></div>
                            <div className="h-3 bg-muted rounded animate-pulse w-3/4"></div>
                            <div className="h-3 bg-muted rounded animate-pulse w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : filteredRoutes.length === 0 ? (
                    <div className="col-span-2 text-center py-12">
                      <Route className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                      <p className="text-muted-foreground text-lg">
                  {routes.length === 0 ? 'No routes available' : 'No routes match your search'}
                      </p>
                </div>
              ) : (
                filteredRoutes.map((route, index) => (
                  <motion.div
                    key={route.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                        <Card 
                          className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-border shadow-card hover:border-primary/50"
                          onClick={() => handleRouteClick(route)}
                        >
                      <CardHeader>
                        <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <CardTitle className="text-xl text-foreground group-hover:text-primary transition-colors mb-2">
                              {route.name}
                            </CardTitle>
                                <div className="flex items-center gap-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">
                                {route.routeNumber || 'N/A'}
                              </Badge>
                              <Badge 
                                variant={route.status === 'active' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {route.status || 'Unknown'}
                              </Badge>
                                  {route.routeType && (
                                    <Badge variant="secondary" className="text-xs capitalize">
                                      {route.routeType}
                                    </Badge>
                                  )}
                            </div>
                          </div>
                              <div className="text-right ml-4">
                                <div className="text-2xl font-bold text-primary">{route.price}</div>
                                <div className="text-xs text-muted-foreground">{route.frequency}</div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                            <div className="space-y-4">
                              <div className="flex items-center gap-2 text-foreground">
                                <MapPin className="w-4 h-4 text-primary flex-shrink-0" />
                            <span className="text-sm">
                              <span className="font-medium">{route.from}</span>
                                  <ArrowRight className="w-3 h-3 mx-2 inline text-muted-foreground" />
                              <span className="font-medium">{route.to}</span>
                            </span>
                          </div>
                          
                              <div className="flex items-center justify-between text-sm pt-2 border-t border-border">
                                <div className="flex items-center gap-1 text-primary">
                              <Clock className="w-4 h-4" />
                                  <span>Next bus: <span className="font-medium">{route.nextBus}</span></span>
                            </div>
                                <div className="flex items-center gap-1 text-muted-foreground">
                              <Bus className="w-4 h-4" />
                                  <span>{route.buses?.length || 0} buses</span>
                            </div>
                          </div>
                          
                          {route.buses && route.buses.length > 0 && (
                                <div className="pt-3 border-t border-border">
                                  <p className="text-xs text-muted-foreground mb-2">Active Buses:</p>
                              <div className="space-y-2">
                                {route.buses.slice(0, 2).map((bus: any) => (
                                      <div 
                                        key={bus.id} 
                                        className="flex justify-between items-center p-2.5 bg-muted/50 rounded-lg hover:bg-primary/5 transition-colors cursor-pointer"
                                       onClick={(e) => {
                                         e.stopPropagation();
                                         handleBusSelect(bus);
                                        }}
                                      >
                                    <div className="flex items-center gap-2">
                                      <Badge variant="secondary" className="text-xs">
                                        {bus.busNumber || bus.id}
                                      </Badge>
                                          <span className="text-sm text-foreground">
                                        {bus.currentStop}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm">
                                          <span className="text-primary font-medium">{bus.eta}</span>
                                          <Button 
                                            size="sm" 
                                            variant="outline" 
                                            className="h-7 px-3 text-xs"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                handleBookTrip(bus);
                                            }}
                                          >
                                        Book
                                      </Button>
                                    </div>
                                  </div>
                                ))}
                                {route.buses.length > 2 && (
                                      <div className="text-center text-xs text-muted-foreground pt-1">
                                    +{route.buses.length - 2} more buses
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
            )}

            {activeView === "map" && (
              <Card className="shadow-card border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-2xl mb-2">
                        <MapPin className="w-6 h-6 text-primary" />
                        Live Bus Map - Rwanda
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Real-time bus locations across Rwanda. Click on buses and routes for more information.
                      </p>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {allBuses.length} buses • {routes.length} routes
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-[600px] rounded-lg overflow-hidden border border-border">
                    <BusMap 
                      selectedBusId={selectedBus?.id}
                      onBusSelect={handleBusSelect}
                    />
                  </div>
                </CardContent>
              </Card>
            )}

            {activeView === "buses" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
                  className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3"
            >
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => (
                      <Card key={i} className="shadow-card">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                            <div className="h-4 bg-muted rounded animate-pulse"></div>
                            <div className="h-3 bg-muted rounded animate-pulse w-3/4"></div>
                            <div className="h-3 bg-muted rounded animate-pulse w-1/2"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : allBuses.length === 0 ? (
                    <div className="col-span-full text-center py-12">
                      <Bus className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                      <p className="text-muted-foreground text-lg">No buses available</p>
                </div>
              ) : (
                allBuses.map((bus, index) => (
                  <motion.div
                    key={bus.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                        <Card 
                          className="group hover:shadow-lg transition-all duration-300 cursor-pointer border-border shadow-card hover:border-primary/50"
                          onClick={() => handleBusSelect(bus)}
                        >
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <CardTitle className="text-lg text-foreground group-hover:text-primary transition-colors mb-2">
                              Bus {bus.busNumber || bus.id}
                            </CardTitle>
                                <div className="flex items-center gap-2 flex-wrap">
                              <Badge 
                                variant={bus.status === 'active' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {bus.status}
                              </Badge>
                                  {bus.busType && (
                                    <Badge variant="outline" className="text-xs capitalize">
                                      {bus.busType}
                                    </Badge>
                                  )}
                            </div>
                          </div>
                              <div className="text-right ml-4">
                                <div className="flex items-center gap-1 text-muted-foreground text-sm">
                                  <Navigation className="w-3 h-3" />
                                  <span className="font-medium">{bus.speed} km/h</span>
                                </div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                            <div className="space-y-3">
                          <div className="text-sm">
                                <div className="text-muted-foreground mb-1">Route:</div>
                                <div className="font-medium text-foreground">{bus.route}</div>
                          </div>
                          
                          <div className="text-sm">
                                <div className="text-muted-foreground mb-1">Current Stop:</div>
                                <div className="font-medium text-foreground">{bus.currentStop}</div>
                          </div>
                          
                              <div className="flex justify-between text-sm pt-2 border-t border-border">
                            <div>
                                  <div className="text-muted-foreground mb-1">ETA:</div>
                                  <div className="font-medium text-primary">{bus.eta}</div>
                            </div>
                            <div className="text-right">
                                  <div className="text-muted-foreground mb-1">Capacity:</div>
                                  <div className="font-medium text-foreground">
                                {bus.currentPassengers}/{bus.capacity}
                              </div>
                            </div>
                          </div>
                              
                              <div className="w-full bg-muted rounded-full h-2 mt-2">
                                <div 
                                  className="bg-primary h-full rounded-full transition-all" 
                                  style={{ width: `${(bus.currentPassengers / bus.capacity) * 100}%` }}
                                />
                              </div>
                          
                          {bus.delay > 0 && (
                            <div className="text-sm">
                              <Badge variant="destructive" className="text-xs">
                                {bus.delay}min delay
                              </Badge>
                            </div>
                          )}
                          
                              <div className="pt-3 border-t border-border">
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                className="flex-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleTrackBus(bus);
                                }}
                              >
                                <MapPin className="w-3 h-3 mr-1" />
                                Track
                              </Button>
                              <Button 
                                size="sm" 
                                className="flex-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleBookTrip(bus);
                                }}
                              >
                                <CreditCard className="w-3 h-3 mr-1" />
                                Book
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
            )}
          </div>
      </div>
      </section>

      {/* Bus Tracking Map Popup */}
      <Dialog open={showMapPopup} onOpenChange={setShowMapPopup}>
        <DialogContent className="max-w-6xl max-h-[90vh] p-0">
          <DialogHeader className="p-6 pb-2">
            <DialogTitle className="flex items-center gap-2">
              <Bus className="w-5 h-5 text-primary" />
              Track Bus {popupBus?.busNumber || popupBus?.id}
              {popupBus && (
                <Badge variant="outline" className="ml-2">
                  {popupBus.route}
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          
          <div className="h-[70vh] p-6 pt-0">
            {showMapPopup && popupBus && (
              <div className="h-full">
                <BusMap 
                  selectedBusId={popupBus.id}
                  onBusSelect={(bus) => {
                    console.log('Bus selected:', bus);
                  }}
                />
              </div>
            )}
          </div>

          {/* Bus Details Footer */}
          {popupBus && (
            <div className="p-6 pt-0 border-t border-border">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground">Current Stop</p>
                  <p className="font-medium">{popupBus.currentStop}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Next Stop</p>
                  <p className="font-medium">{popupBus.nextStop}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">ETA</p>
                  <p className="font-medium text-primary">{popupBus.eta}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Capacity</p>
                  <p className="font-medium">{popupBus.currentPassengers}/{popupBus.capacity}</p>
                </div>
              </div>
              
              <div className="flex gap-3 mt-4">
                <Button 
                  className="flex-1"
                  onClick={() => {
                    closeMapPopup();
                    handleBookTrip(popupBus);
                  }}
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  Book This Bus
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => navigate("/passenger/tracking", {
                    state: { busId: popupBus.id }
                  })}
                >
                  <Navigation className="w-4 h-4 mr-2" />
                  Full Tracking View
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BusTracking;