import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/layout/Navbar";
import BusMap from "@/components/maps/BusMap";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { 
  Map, 
  Navigation, 
  Bus, 
  Clock, 
  Users,
  MapPin,
  Zap,
  Search,
  AlertCircle,
  Loader2
} from "lucide-react";
import { motion } from "framer-motion";

interface LiveBusData {
  id: string;
  busNumber: string;
  route: string;
  routeName: string;
  eta: string;
  passengers: number;
  capacity: number;
  status: 'active' | 'inactive' | 'maintenance' | 'out_of_service';
  position: [number, number];
  speed: number;
  busType: string;
  operatorName?: string;
}

const LiveMap = () => {
  const [selectedBus, setSelectedBus] = useState<string | null>(null);
  const [liveBuses, setLiveBuses] = useState<LiveBusData[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Load data on component mount and set up real-time updates
  useEffect(() => {
    loadLiveData();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(loadLiveData, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadLiveData = async () => {
    try {
      setError(null);
      
      // Load buses and routes in parallel
      const [busesResponse, routesResponse] = await Promise.all([
        ApiConfig.getAllBuses({ status: 'active' }),
        ApiConfig.getActiveRoutes()
      ]);

      if (busesResponse.success && routesResponse.success) {
        // Process and format bus data for map display
        const formattedBuses: LiveBusData[] = (busesResponse.data || []).map((bus: any) => {
          // Use Rwanda coordinates if no location is provided
          const defaultPositions = [
            [-1.9403, 29.8739], // Kigali City Center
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
            busNumber: bus.busNumber,
            route: `${bus.route?.startPoint || 'Unknown'} - ${bus.route?.endPoint || 'Unknown'}`,
            routeName: bus.route?.name || 'Unknown Route',
            eta: calculateETA(bus),
            passengers: bus.currentPassengers || 0,
            capacity: bus.capacity,
            status: bus.status,
            position: position as [number, number],
            speed: Math.floor(Math.random() * 40 + 20), // Mock speed for now
            busType: bus.busType,
            operatorName: bus.operator?.companyName || 'Unknown Operator'
          };
        });

        setLiveBuses(formattedBuses);
        setRoutes(routesResponse.data || []);
        setLastUpdated(new Date());
      } else {
        throw new Error('Failed to load live data');
      }
    } catch (err: any) {
      console.error('Error loading live data:', err);
      setError(err.message || 'Failed to load live data');
    } finally {
      setLoading(false);
    }
  };

  const calculateETA = (bus: any): string => {
    // Mock ETA calculation - in real app this would be based on route and location
    const etas = ['2 min', '5 min', '8 min', '12 min', '15 min', '20 min'];
    return bus.status === 'active' 
      ? etas[Math.floor(Math.random() * etas.length)]
      : 'Stopped';
  };

  const handleBusSelect = (busData: any) => {
    setSelectedBus(busData.id);
  };

  const getStatusColor = (status: string): string => {
    switch (status) {
      case 'active': return 'text-green-600';
      case 'inactive': return 'text-gray-600';
      case 'maintenance': return 'text-orange-600';
      case 'out_of_service': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading live bus data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
            <p className="text-destructive mb-4">Error: {error}</p>
            <Button onClick={loadLiveData}>
              Try Again
            </Button>
          </div>
        </div>
      </div>
    );
  }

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
              <Badge variant="secondary" className="mb-4">Live Map • Rwanda</Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                Track Buses in{" "}
                <span className="text-gradient">Kigali</span>
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                See exactly where every bus is across Rwanda and plan your journey with confidence.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-4 gap-6">
            {/* Map Component */}
            <div className="lg:col-span-3">
              <Card className="h-[600px]">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Map className="w-5 h-5" />
                    Live Bus Tracking - Rwanda ({liveBuses.length} buses)
                    <Badge variant="secondary" className="text-xs">
                      Updated: {lastUpdated.toLocaleTimeString()}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-full">
                  <BusMap 
                    onBusSelect={handleBusSelect}
                    selectedBusId={selectedBus}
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
                    Live Buses ({liveBuses.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
                  {liveBuses.length === 0 ? (
                    <div className="text-center py-4">
                      <Bus className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                      <p className="text-sm text-muted-foreground">No live buses available</p>
                    </div>
                  ) : (
                    liveBuses.map((bus, index) => (
                      <motion.div
                        key={bus.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                        className={`p-3 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                          selectedBus === bus.id ? 'border-primary bg-primary/5' : 'border-border'
                        }`}
                        onClick={() => setSelectedBus(bus.id)}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Badge variant="outline" className="text-xs">
                            {bus.busNumber}
                          </Badge>
                          <div className={`flex items-center gap-1 text-sm ${getStatusColor(bus.status)}`}>
                            <Clock className="w-3 h-3" />
                            {bus.eta}
                          </div>
                        </div>
                        
                        <div className="space-y-1 mb-3">
                          <p className="text-sm font-medium">{bus.routeName}</p>
                          <p className="text-xs text-muted-foreground">{bus.route}</p>
                          <p className="text-xs text-muted-foreground">
                            {bus.operatorName} • {bus.busType}
                          </p>
                        </div>
                        
                        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-2">
                          <div className="flex items-center gap-1">
                            <Users className="w-3 h-3" />
                            {bus.passengers}/{bus.capacity}
                          </div>
                          <div className="flex-1 bg-secondary rounded-full h-1.5">
                            <div 
                              className="bg-primary h-full rounded-full transition-all" 
                              style={{ width: `${(bus.passengers / bus.capacity) * 100}%` }}
                            />
                          </div>
                          <Badge variant={bus.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                            {bus.status}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Navigation className="w-3 h-3" />
                            {bus.speed} km/h
                          </span>
                          <span>ID: {bus.id.slice(-6)}</span>
                        </div>
                      </motion.div>
                    ))
                  )}
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={loadLiveData}
                  >
                    <Search className="w-4 h-4 mr-2" />
                    Refresh Bus Data
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <MapPin className="w-4 h-4 mr-2" />
                    Find Nearby Stops
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Zap className="w-4 h-4 mr-2" />
                    Plan Trip
                  </Button>
                  
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground mb-1">
                      Total Routes: {routes.length}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Last Update: {lastUpdated.toLocaleTimeString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold mb-4">Map Features</h2>
            <p className="text-muted-foreground">
              Advanced features to help you navigate the city efficiently
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card variant="interactive">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Navigation className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold mb-2">GPS Accuracy</h3>
                <p className="text-sm text-muted-foreground">
                  Precise location tracking with updates every 10 seconds
                </p>
              </CardContent>
            </Card>

            <Card variant="interactive">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Map className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold mb-2">Interactive Routes</h3>
                <p className="text-sm text-muted-foreground">
                  Click on any route to see stops and schedule information
                </p>
              </CardContent>
            </Card>

            <Card variant="interactive">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mx-auto mb-4">
                  <Bus className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-semibold mb-2">Real-time Updates</h3>
                <p className="text-sm text-muted-foreground">
                  Live bus positions and passenger capacity information
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LiveMap;