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
          frequency: route.frequency,
          price: `${route.fare} RWF`,
          fare: route.fare,
          distance: route.distance,
          estimatedDuration: route.estimatedDuration,
          stops: route.stops || [],
          operatingHours: route.operatingHours,
          routeType: route.routeType,
          status: route.status,
          buses: route.buses || []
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
              Book Trip - {selectedBus.busNumber}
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
                    alert(`Trip booked on ${selectedBus.busNumber}!`);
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Navbar />
      <BookingModal />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="bg-gradient-to-r from-blue-500 to-green-500 p-3 rounded-full text-white">
                <Navigation className="w-8 h-8" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Bus Tracking</h1>
                <p className="text-gray-600">Real-time bus locations and schedules in Rwanda</p>
              </div>
            </motion.div>

            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm"
                onClick={refreshData}
                disabled={loading}
                className="flex items-center gap-2"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4"
            >
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-500" />
                <span className="text-red-700">{error}</span>
                <Button variant="outline" size="sm" onClick={refreshData} className="ml-auto">
                  Try Again
                </Button>
              </div>
            </motion.div>
          )}

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search routes, locations, or bus numbers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/50 backdrop-blur-sm border-gray-200"
              />
            </div>
            
            <div className="flex gap-3 items-center">
              <div className="bg-white/50 backdrop-blur-sm rounded-lg px-3 py-2 border border-gray-200">
                <div className="text-sm text-gray-600">
                  <span className="font-semibold text-blue-600">{routes.length}</span> Routes
                </div>
              </div>
              <div className="bg-white/50 backdrop-blur-sm rounded-lg px-3 py-2 border border-gray-200">
                <div className="text-sm text-gray-600">
                  <span className="font-semibold text-green-600">{buses.filter(b => b.status === 'active').length}</span> Active Buses
                </div>
              </div>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6 bg-white/50 backdrop-blur-sm border-gray-200">
            <TabsTrigger value="routes" className="flex items-center gap-2">
              <Route className="w-4 h-4" />
              Routes ({filteredRoutes.length})
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Live Map
            </TabsTrigger>
          </TabsList>

          <TabsContent value="routes" className="space-y-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
            >
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="animate-pulse">
                    <Card className="bg-white/50 backdrop-blur-sm border-gray-200">
                      <CardHeader>
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="h-3 bg-gray-200 rounded"></div>
                          <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))
              ) : filteredRoutes.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <Route className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-600 mb-2">
                    {routes.length === 0 ? 'No routes available' : 'No routes match your search'}
                  </h3>
                  <p className="text-gray-500">
                    {routes.length === 0 
                      ? 'Routes data is being loaded. Please check back soon.' 
                      : 'Try adjusting your search terms or browse all available routes.'}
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
                    <Card className="group hover:shadow-lg transition-all duration-300 bg-white/50 backdrop-blur-sm border-gray-200 cursor-pointer h-full"
                          onClick={() => setSelectedRoute(route)}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <CardTitle className="text-lg text-gray-900 group-hover:text-blue-600 transition-colors">
                              {route.name}
                            </CardTitle>
                            <div className="flex items-center gap-2 mt-2">
                              <Badge variant="outline" className="text-xs">
                                {route.routeNumber || 'N/A'}
                              </Badge>
                              <Badge 
                                variant={route.status === 'active' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {route.status || 'Unknown'}
                              </Badge>
                              <Badge 
                                variant="outline"
                                className="text-xs"
                                style={{ 
                                  backgroundColor: route.routeType === 'express' ? '#fee2e2' : 
                                    route.routeType === 'intercity' ? '#fef3c7' : '#f0f9ff',
                                  color: route.routeType === 'express' ? '#dc2626' : 
                                    route.routeType === 'intercity' ? '#d97706' : '#2563eb'
                                }}
                              >
                                {route.routeType || 'urban'}
                              </Badge>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-green-600">{route.fare} RWF</div>
                            <div className="text-xs text-gray-500">Every {route.frequency}min</div>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex items-center gap-2 text-gray-600">
                            <MapPin className="w-4 h-4 text-blue-500 flex-shrink-0" />
                            <span className="text-sm">
                              <span className="font-medium">{route.startPoint}</span>
                              <ArrowRight className="w-3 h-3 mx-2 inline" />
                              <span className="font-medium">{route.endPoint}</span>
                            </span>
                          </div>
                          
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3 text-gray-400" />
                                <span>{route.estimatedDuration}min</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Navigation className="w-3 h-3 text-gray-400" />
                                <span>{route.distance}km</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Bus className="w-3 h-3 text-gray-400" />
                                <span>{route.buses?.length || 0} buses</span>
                              </div>
                            </div>
                          </div>

                          {route.operatingHours && (
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Clock className="w-3 h-3" />
                              <span>Operating: {route.operatingHours.start} - {route.operatingHours.end}</span>
                            </div>
                          )}

                          {route.buses && route.buses.length > 0 && (
                            <div className="border-t pt-3">
                              <div className="text-xs text-gray-500 mb-2">Active Buses ({route.buses.length})</div>
                              <div className="grid grid-cols-2 gap-2">
                                {route.buses.slice(0, 4).map((bus: any, busIndex: number) => (
                                  <div key={bus.id || busIndex} 
                                       className="bg-gray-50 rounded p-2 hover:bg-gray-100 cursor-pointer transition-colors"
                                       onClick={(e) => {
                                         e.stopPropagation();
                                         handleBusSelect(bus);
                                       }}>
                                    <div className="flex items-center justify-between">
                                      <span className="text-xs font-medium">{bus.busNumber}</span>
                                      <Badge 
                                        variant={bus.status === 'active' ? 'default' : 'secondary'} 
                                        className="text-xs px-1 py-0"
                                      >
                                        {bus.status}
                                      </Badge>
                                    </div>
                                    <div className="text-xs text-gray-500 mt-1">
                                      {bus.currentPassengers || 0}/{bus.capacity} passengers
                                    </div>
                                  </div>
                                ))}
                              </div>
                              {route.buses.length > 4 && (
                                <div className="text-xs text-gray-400 mt-2 text-center">
                                  +{route.buses.length - 4} more buses
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))
              )}
            </motion.div>
          </TabsContent>

          <TabsContent value="map" className="space-y-4">
            <Card className="bg-white/50 backdrop-blur-sm border-gray-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  Live Bus Map - Rwanda
                </CardTitle>
                <p className="text-sm text-gray-600">
                  Real-time bus locations across Rwanda. Click on buses for more information.
                </p>
              </CardHeader>
              <CardContent>
                <div className="h-[600px] rounded-lg overflow-hidden">
                  <BusMap 
                    selectedBusId={selectedBus?.id}
                    onBusSelect={handleBusSelect}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Bus List for map view */}
            <Card className="bg-white/50 backdrop-blur-sm border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg">Active Buses ({allBuses.filter(b => b.status === 'active').length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {loading ? (
                    Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="animate-pulse flex items-center space-x-4 p-3 bg-gray-100 rounded">
                        <div className="w-10 h-10 bg-gray-300 rounded"></div>
                        <div className="space-y-2 flex-1">
                          <div className="h-3 bg-gray-300 rounded w-1/3"></div>
                          <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))
                  ) : allBuses.filter(bus => bus.status === 'active').length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Bus className="w-16 h-16 mx-auto text-gray-300 mb-2" />
                      <p>No active buses available</p>
                    </div>
                  ) : (
                    allBuses.filter(bus => bus.status === 'active').map((bus, index) => (
                      <div
                        key={bus.id}
                        className="flex items-center justify-between p-3 bg-white rounded hover:bg-gray-50 cursor-pointer border transition-colors"
                        onClick={() => handleBusSelect(bus)}>
                        <div className="flex items-center gap-3">
                          <div className="bg-blue-100 p-2 rounded-full">
                            <Bus className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium text-sm">{bus.busNumber}</div>
                            <div className="text-xs text-gray-500">{bus.route}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={bus.status === 'active' ? 'default' : 'secondary'} className="text-xs mb-1">
                            {bus.status}
                          </Badge>
                          <div className="text-xs text-gray-500">{bus.currentPassengers}/{bus.capacity}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default BusTracking;