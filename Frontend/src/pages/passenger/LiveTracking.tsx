import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import BusMap from "@/components/maps/BusMap";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Bus, Navigation, Clock, Search, X, MapPin, CreditCard, Loader2, AlertCircle, RefreshCw, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface SelectedBus {
  id: string;
  name?: string;
  busNumber?: string;
  route: string;
  routeName?: string;
  speed?: number;
  eta?: string;
  status: "active" | "delayed" | "stopped";
}

const LiveTracking = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedBus, setSelectedBus] = useState<SelectedBus | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [buses, setBuses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Load buses data
  useEffect(() => {
    loadBuses();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(loadBuses, 30000);
    
    return () => clearInterval(interval);
  }, []);

  // Handle bus selection from navigation state
  useEffect(() => {
    if (location.state?.busId) {
      const bus = buses.find(b => b.id === location.state.busId);
      if (bus) {
        setSelectedBus({
          id: bus.id,
          busNumber: bus.busNumber,
          route: bus.route || "Unknown Route",
          routeName: bus.routeName || '',
          speed: bus.speed || 0,
          eta: bus.eta || "Calculating...",
          status: bus.status === 'active' ? 'active' : bus.status === 'delayed' ? 'delayed' : 'stopped'
        });
      } else {
        setSelectedBus({
          id: location.state.busId,
          busNumber: location.state.busNumber || '',
          route: location.state.route || "Unknown Route",
          routeName: location.state.routeName || '',
          speed: 0,
          eta: "Calculating...",
          status: "active"
        });
      }
    }
  }, [location.state, buses]);

  const loadBuses = async () => {
    try {
      setError(null);
      
      const busesResponse = await ApiConfig.getAllBuses({ status: 'active' });

      let formattedBuses: any[] = [];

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
        // Use mock buses if API fails or returns empty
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
      setLastUpdated(new Date());
      setLoading(false);
    } catch (err: any) {
      console.error("Error loading buses:", err);
      setError(err.message || "Failed to load buses");
      setLoading(false);
    }
  };

  // Filter buses based on search query
  const filteredBuses = buses.filter(bus =>
    bus.busNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bus.route?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bus.routeName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bus.currentStop?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleBusClick = (bus: any) => {
    setSelectedBus({
      id: bus.id,
      busNumber: bus.busNumber,
      route: bus.route,
      routeName: bus.routeName,
      speed: bus.speed,
      eta: bus.eta,
      status: bus.status === 'active' ? 'active' : bus.status === 'delayed' ? 'delayed' : 'stopped'
    });
  };

  const handleBookBus = (bus: any) => {
    navigate("/passenger/booking", {
      state: {
        busId: bus.id,
        busNumber: bus.busNumber,
        route: bus.route,
        routeName: bus.routeName,
        price: bus.route?.fare || 300
      }
    });
  };

  return (
    <DashboardLayout userType="passenger">
        <div className="space-y-6">
        {/* Booking Success Banner */}
        {location.state?.tripBooked && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-2 border-green-500/20"
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-green-800 dark:text-green-300 mb-1">
                  🎉 Trip Booked Successfully!
                </h3>
                <p className="text-sm text-green-700 dark:text-green-400 mb-2">
                  {location.state.bookingId && `Booking ID: ${location.state.bookingId} • `}
                  You can now track your bus {location.state.busNumber} on the live map below.
                </p>
                <div className="flex items-center gap-3 text-xs text-green-600 dark:text-green-400">
                  <span>Route: {location.state.route}</span>
                  {location.state.plateNumber && (
                    <>
                      <span>•</span>
                      <span>Plate: {location.state.plateNumber}</span>
                    </>
                  )}
                  {location.state.busType && (
                    <>
                      <span>•</span>
                      <span className="capitalize">{location.state.busType} Bus</span>
                    </>
                  )}
                </div>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => navigate('/passenger/wallet')}
                className="border-green-500/30 hover:bg-green-500/10"
              >
                View Transaction
              </Button>
            </div>
          </motion.div>
        )}

        {/* Header Section */}
        <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Live Bus Tracking
              </h1>
              <p className="text-muted-foreground mt-2">Track buses in real-time across Rwanda</p>
          </div>
            <div className="flex items-center gap-2">
          <div className="relative w-full md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
            <Input
                  placeholder="Search bus, route, or stop..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-10"
                />
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={loadBuses}
                disabled={loading}
                className="h-10 w-10"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>
          
          {/* Stats Bar */}
          <div className="flex items-center gap-4 p-4 bg-card border border-border rounded-lg">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium">{filteredBuses.length} Active Buses</span>
            </div>
            <div className="h-4 w-px bg-border" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="w-4 h-4" />
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg border-border overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-xl">Interactive Map</CardTitle>
                      <p className="text-sm text-muted-foreground">Click on buses to view details</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    {buses.length} buses
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[500px] lg:h-[650px] relative">
                  <BusMap 
                    selectedBusId={selectedBus?.id}
                    onBusSelect={(bus: any) => {
                      const selectedBusData = {
                        id: bus.id || bus._id || '',
                        busNumber: bus.busNumber || '',
                        route: bus.route || (bus.startPoint && bus.endPoint ? `${bus.startPoint} → ${bus.endPoint}` : 'Unknown Route'),
                        routeName: bus.routeName || bus.name || '',
                        speed: bus.speed || 0,
                        eta: bus.eta || "Calculating...",
                        status: (bus.status === 'active' ? 'active' : bus.status === 'delayed' ? 'delayed' : 'stopped') as "active" | "delayed" | "stopped"
                      };
                      setSelectedBus(selectedBusData);
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Selected Bus Details */}
            {selectedBus ? (
              <Card className="shadow-lg border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center shrink-0">
                        <Bus className="w-6 h-6 text-primary-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-lg mb-1">
                          {selectedBus.routeName || selectedBus.name || `Bus ${selectedBus.busNumber || selectedBus.id}`}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">Bus {selectedBus.busNumber || selectedBus.id}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setSelectedBus(null)}
                      className="p-1 hover:bg-muted rounded-md transition-colors"
                    >
                      <X className="w-5 h-5 text-muted-foreground hover:text-foreground" />
                    </button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-card rounded-lg border border-border">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`w-2 h-2 rounded-full ${
                          selectedBus.status === "active" ? "bg-green-500 animate-pulse" :
                          selectedBus.status === "delayed" ? "bg-yellow-500" : "bg-gray-500"
                        }`} />
                        <span className="text-xs text-muted-foreground">Status</span>
                      </div>
                      <Badge 
                        variant={selectedBus.status === "active" ? "default" : selectedBus.status === "delayed" ? "secondary" : "outline"}
                        className="text-xs capitalize"
                      >
                      {selectedBus.status}
                    </Badge>
                  </div>
                    {selectedBus.speed !== undefined && (
                      <div className="p-3 bg-card rounded-lg border border-border">
                        <div className="flex items-center gap-2 mb-1">
                          <Navigation className="w-3 h-3 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground">Speed</span>
                        </div>
                        <p className="font-semibold text-sm">{selectedBus.speed} km/h</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="p-3 bg-card rounded-lg border border-border">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <span className="text-xs font-medium text-muted-foreground">Route</span>
                    </div>
                    <p className="font-medium text-sm">{selectedBus.route}</p>
                  </div>
                  
                  {selectedBus.eta && (
                    <div className="p-4 bg-gradient-to-br from-primary/10 to-accent/10 rounded-lg border border-primary/20">
                  <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock className="w-5 h-5 text-primary" />
                          <div>
                            <p className="text-xs text-muted-foreground">ETA to Next Stop</p>
                            <p className="text-2xl font-bold text-primary">{selectedBus.eta}</p>
                          </div>
                        </div>
                      </div>
                  </div>
                  )}
                  
                  <Button 
                    className="w-full h-11" 
                    variant="default"
                    onClick={() => {
                      if (selectedBus) {
                        const bus = buses.find(b => b.id === selectedBus.id);
                        if (bus) {
                          handleBookBus(bus);
                        }
                      }
                    }}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Book This Bus
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="shadow-lg border-border">
                <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4">
                    <Bus className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">No Bus Selected</h3>
                  <p className="text-sm text-muted-foreground max-w-[200px]">
                    Click on a bus marker on the map or select from the list below to view details
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Available Buses List */}
            <Card className="shadow-lg border-border">
              <CardHeader className="bg-gradient-to-r from-primary/10 to-accent/10 border-b border-border">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bus className="w-5 h-5 text-primary" />
                    Available Buses
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs font-semibold">
                    {filteredBuses.length}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-4">
                {loading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary mb-3" />
                    <p className="text-sm text-muted-foreground">Loading buses...</p>
                  </div>
                ) : error ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mb-4">
                      <AlertCircle className="w-8 h-8 text-destructive" />
                    </div>
                    <p className="text-sm font-medium mb-2">Error loading buses</p>
                    <p className="text-xs text-muted-foreground mb-4">{error}</p>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={loadBuses}
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Try Again
                    </Button>
                        </div>
                ) : filteredBuses.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Bus className="w-8 h-8 text-muted-foreground opacity-50" />
                    </div>
                    <p className="text-sm font-medium mb-1">
                      {searchQuery ? 'No buses found' : 'No buses available'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {searchQuery ? 'Try adjusting your search' : 'Check back later'}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                    {filteredBuses.map((bus, index) => (
                      <motion.div
                        key={bus.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <Card
                          className={`group cursor-pointer transition-all duration-300 ${
                            selectedBus?.id === bus.id 
                              ? 'border-primary shadow-md bg-gradient-to-br from-primary/10 to-transparent' 
                              : 'border-border hover:border-primary/50 hover:shadow-md bg-card'
                          }`}
                          onClick={() => handleBusClick(bus)}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-3 flex-1 min-w-0">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                                  selectedBus?.id === bus.id 
                                    ? 'bg-primary text-primary-foreground shadow-lg scale-105' 
                                    : 'bg-primary/10 text-primary group-hover:bg-primary/20'
                                }`}>
                                  <Bus className="w-6 h-6" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-2">
                                    <p className="font-bold text-base">Bus {bus.busNumber || bus.id}</p>
                                    <Badge 
                                      variant={bus.status === 'active' ? 'default' : 'secondary'}
                                      className="text-xs"
                                    >
                                      {bus.status}
                                    </Badge>
                                  </div>
                                  <p className="text-sm font-semibold text-foreground mb-2 truncate">{bus.route}</p>
                                  <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-2">
                                    <span className="flex items-center gap-1.5">
                                      <MapPin className="w-3.5 h-3.5" />
                                      {bus.currentStop}
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                      <Navigation className="w-3.5 h-3.5" />
                                      {bus.speed} km/h
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                                      <div 
                                        className={`h-full rounded-full transition-all ${
                                          (bus.currentPassengers / bus.capacity) > 0.8 
                                            ? 'bg-red-500' 
                                            : (bus.currentPassengers / bus.capacity) > 0.5 
                                            ? 'bg-yellow-500' 
                                            : 'bg-green-500'
                                        }`}
                                        style={{ width: `${(bus.currentPassengers / bus.capacity) * 100}%` }}
                                      />
                                    </div>
                                    <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                                      {bus.currentPassengers}/{bus.capacity}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-3 shrink-0">
                                <div className="text-right">
                                  <p className="text-lg font-bold text-primary">{bus.eta}</p>
                                  <p className="text-xs text-muted-foreground">ETA</p>
                                </div>
                                <Button
                                  size="sm"
                                  variant={selectedBus?.id === bus.id ? "default" : "outline"}
                                  className="h-8 px-3 text-xs"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBookBus(bus);
                                  }}
                                >
                                  <CreditCard className="w-3.5 h-3.5 mr-1.5" />
                                  Book
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                  ))}
                </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LiveTracking;
