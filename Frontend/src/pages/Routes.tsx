import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Navbar from "@/components/layout/Navbar";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { 
  Route, 
  MapPin, 
  Clock, 
  DollarSign,
  Search,
  Navigation,
  Bus,
  Calendar,
  Users,
  Star,
  ArrowRight,
  Filter,
  Zap,
  Info,
  Loader2,
  AlertCircle
} from "lucide-react";
import { motion } from "framer-motion";

const Routes = () => {
  const navigate = useNavigate();
  const [searchFrom, setSearchFrom] = useState("");
  const [searchTo, setSearchTo] = useState("");
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [filterBy, setFilterBy] = useState("all");
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load routes data on component mount
  useEffect(() => {
    loadRoutes();
  }, []);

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
          from: route.startPoint,
          to: route.endPoint,
          distance: `${route.distance} km`,
          duration: `${route.estimatedDuration} min`,
          price: route.fare, // Price in RWF
          frequency: `Every ${route.frequency} min`,
          firstBus: route.operatingHours.start,
          lastBus: route.operatingHours.end,
          rating: 4.0 + Math.random() * 1, // Mock rating for now
          stops: route.stops?.length || 0,
          activeVehicles: Math.floor(Math.random() * 5) + 2, // Mock data
          category: route.routeType,
          description: `${route.routeType} route connecting ${route.startPoint} and ${route.endPoint}`,
          keyStops: route.stops?.slice(0, 4).map((stop: any) => stop.name) || [],
          schedule: {
            weekday: `${route.operatingHours.start} - ${route.operatingHours.end} (Every ${route.frequency} min)`,
            weekend: `${route.operatingHours.start} - ${route.operatingHours.end} (Every ${route.frequency + 5} min)`
          },
          features: getRouteFeatures(route.routeType),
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
      setRoutes(getMockRoutes());
    } finally {
      setLoading(false);
    }
  };

  const getRouteFeatures = (routeType: string): string[] => {
    const baseFeatures = ['GPS Tracking', 'Mobile Tickets'];
    switch (routeType) {
      case 'express':
        return [...baseFeatures, 'WiFi', 'AC', 'Express Service'];
      case 'luxury':
        return [...baseFeatures, 'WiFi', 'AC', 'USB Charging', 'Comfortable Seats'];
      case 'intercity':
        return [...baseFeatures, 'Long Distance', 'Rest Stops'];
      default:
        return baseFeatures;
    }
  };

  const getMockRoutes = () => [
    {
      id: "R001",
      name: "Kigali Express",
      from: "Nyabugogo",
      to: "Kimisagara",
      distance: "15.2 km",
      duration: "35 min",
      price: 500,
      frequency: "Every 15 min",
      firstBus: "05:30",
      lastBus: "23:45",
      rating: 4.5,
      stops: 8,
      activeVehicles: 6,
      category: "express",
      description: "Express route connecting major business districts",
      keyStops: ["Nyabugogo", "City Center", "Kacyiru", "Kimisagara"],
      schedule: {
        weekday: "05:30 - 23:45 (Every 15 min)",
        weekend: "06:00 - 23:00 (Every 20 min)"
      },
      features: ["WiFi", "AC", "USB Charging", "Express Service"]
    }
  ];

  const filteredRoutes = routes.filter(route => {
    const matchesSearch = 
      route.from.toLowerCase().includes(searchFrom.toLowerCase()) &&
      route.to.toLowerCase().includes(searchTo.toLowerCase()) ||
      route.keyStops.some(stop => 
        stop.toLowerCase().includes(searchFrom.toLowerCase()) ||
        stop.toLowerCase().includes(searchTo.toLowerCase())
      );
    
    const matchesFilter = filterBy === "all" || route.category === filterBy;
    
    return matchesSearch && matchesFilter;
  });

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'express': return 'bg-blue-100 text-blue-800';
      case 'urban': return 'bg-green-100 text-green-800';
      case 'suburban': return 'bg-orange-100 text-orange-800';
      case 'intercity': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Navigation handlers
  const handleBookTrip = (route: any) => {
    // Check if user is authenticated
    const isAuthenticated = ApiConfig.isAuthenticated();
    const userRole = ApiConfig.getUserRole();
    
    if (isAuthenticated && userRole === 'passenger') {
      // Navigate to booking page with route info
      navigate("/passenger/booking", { 
        state: { 
          routeId: route.id,
          routeName: route.name,
          from: route.from,
          to: route.to,
          price: route.price
        } 
      });
    } else {
      // Navigate to login page
      navigate("/login", { 
        state: { 
          redirectTo: "/passenger/booking",
          routeId: route.id,
          message: "Please login as a passenger to book this route"
        } 
      });
    }
  };

  const handleTrackLiveBuses = (route: any) => {
    // Navigate to bus tracking page with map view
    navigate("/tracking", { 
      state: { 
        view: "map",
        routeId: route.id
      } 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading routes...</p>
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
            <Button onClick={loadRoutes}>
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
              <Badge variant="secondary" className="mb-4">Routes</Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                Smart Route{" "}
                <span className="text-gradient">Planning</span>
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                Find the best routes with accurate schedules, prices, and travel times.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <Card className="max-w-4xl mx-auto">
            <CardContent className="p-6">
              <div className="grid md:grid-cols-4 gap-4">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="From..."
                    value={searchFrom}
                    onChange={(e) => setSearchFrom(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <div className="relative">
                  <Navigation className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                  <Input
                    placeholder="To..."
                    value={searchTo}
                    onChange={(e) => setSearchTo(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={filterBy} onValueChange={setFilterBy}>
                  <SelectTrigger>
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Filter by type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Routes</SelectItem>
                    <SelectItem value="urban">Urban</SelectItem>
                    <SelectItem value="suburban">Suburban</SelectItem>
                    <SelectItem value="intercity">Intercity</SelectItem>
                    <SelectItem value="express">Express</SelectItem>
                  </SelectContent>
                </Select>
                <Button>
                  <Search className="w-4 h-4 mr-2" />
                  Search Routes
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Routes List */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Routes List */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Available Routes ({filteredRoutes.length})</h2>
                <Badge variant="outline">{routes.length} total routes</Badge>
              </div>
              
              {filteredRoutes.length === 0 ? (
                <Card className="py-12">
                  <CardContent className="text-center">
                    <Route className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                    <h3 className="font-semibold mb-2">No routes found</h3>
                    <p className="text-muted-foreground">Try adjusting your search or filters</p>
                  </CardContent>
                </Card>
              ) : (
                filteredRoutes.map((route, index) => (
                  <motion.div
                    key={route.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Card 
                      className={`group cursor-pointer transition-all duration-300 border-border shadow-card hover:shadow-lg hover:border-primary/50 ${
                        selectedRoute === route.id ? 'border-primary shadow-lg ring-2 ring-primary/20' : ''
                      }`}
                      onClick={() => setSelectedRoute(selectedRoute === route.id ? null : route.id)}
                    >
                      <CardHeader className="pb-4">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            {/* Route Header */}
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2 flex-wrap">
                                  <CardTitle className="text-xl group-hover:text-primary transition-colors">
                                    {route.name}
                                  </CardTitle>
                                  <Badge 
                                    variant="outline" 
                                    className={`text-xs capitalize ${getCategoryColor(route.category)}`}
                                  >
                                    {route.category}
                                  </Badge>
                                  {route.routeNumber && (
                                    <Badge variant="secondary" className="text-xs">
                                      {route.routeNumber}
                                    </Badge>
                                  )}
                                </div>
                                
                                {/* Route Path */}
                                <div className="flex items-center gap-2 text-foreground mb-3">
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                                      <span className="font-medium text-sm truncate">{route.from}</span>
                                    </div>
                                    <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <div className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                                      <span className="font-medium text-sm truncate">{route.to}</span>
                                    </div>
                                  </div>
                                </div>

                                {/* Rating */}
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="flex items-center gap-1">
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                    <span className="text-sm font-medium">{route.rating.toFixed(1)}</span>
                                  </div>
                                  <span className="text-xs text-muted-foreground">•</span>
                                  <span className="text-xs text-muted-foreground">{route.stops} stops</span>
                                  <span className="text-xs text-muted-foreground">•</span>
                                  <span className="text-xs text-muted-foreground">{route.activeVehicles} buses</span>
                                </div>
                              </div>
                              
                              {/* Price Section */}
                              <div className="text-right ml-4 flex-shrink-0">
                                <div className="text-2xl font-bold text-primary mb-1">
                                  {route.price} RWF
                                </div>
                                <div className="flex items-center justify-end gap-1 text-sm text-muted-foreground mb-1">
                                  <Clock className="w-3 h-3" />
                                  <span>{route.duration}</span>
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {route.frequency}
                                </div>
                              </div>
                            </div>

                            {/* Route Info Bar */}
                            <div className="flex items-center gap-4 pt-3 border-t border-border flex-wrap">
                              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Navigation className="w-4 h-4" />
                                <span>{route.distance}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span>{route.firstBus} - {route.lastBus}</span>
                              </div>
                              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Bus className="w-4 h-4" />
                                <span>{route.activeVehicles} active buses</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardHeader>

                      {selectedRoute === route.id && (
                        <CardContent className="pt-0 border-t border-border">
                          <div className="grid md:grid-cols-2 gap-6 pt-4">
                            {/* Schedule & Stops */}
                            <div className="space-y-5">
                              <div className="p-4 bg-muted/50 rounded-lg">
                                <h4 className="font-semibold mb-3 flex items-center gap-2 text-foreground">
                                  <Calendar className="w-4 h-4 text-primary" />
                                  Operating Schedule
                                </h4>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between items-center p-2 bg-background rounded">
                                    <span className="text-muted-foreground font-medium">Weekdays:</span>
                                    <span className="font-medium text-foreground">{route.schedule.weekday}</span>
                                  </div>
                                  <div className="flex justify-between items-center p-2 bg-background rounded">
                                    <span className="text-muted-foreground font-medium">Weekends:</span>
                                    <span className="font-medium text-foreground">{route.schedule.weekend}</span>
                                  </div>
                                </div>
                              </div>

                              <div className="p-4 bg-muted/50 rounded-lg">
                                <h4 className="font-semibold mb-3 flex items-center gap-2 text-foreground">
                                  <MapPin className="w-4 h-4 text-primary" />
                                  Key Stops
                                </h4>
                                <div className="space-y-2">
                                  {route.keyStops.map((stop, idx) => (
                                    <div key={idx} className="flex items-center gap-3 p-2 bg-background rounded">
                                      <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                                        idx === 0 ? 'bg-green-500' : 
                                        idx === route.keyStops.length - 1 ? 'bg-red-500' : 'bg-primary'
                                      }`} />
                                      <span className="text-sm text-foreground">{stop}</span>
                                      {idx === 0 && (
                                        <Badge variant="secondary" className="text-xs ml-auto">Start</Badge>
                                      )}
                                      {idx === route.keyStops.length - 1 && (
                                        <Badge variant="secondary" className="text-xs ml-auto">End</Badge>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Features & Actions */}
                            <div className="space-y-5">
                              <div className="p-4 bg-muted/50 rounded-lg">
                                <h4 className="font-semibold mb-3 flex items-center gap-2 text-foreground">
                                  <Info className="w-4 h-4 text-primary" />
                                  Route Features
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {route.features.map((feature, idx) => (
                                    <Badge key={idx} variant="secondary" className="text-xs">
                                      {feature}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <Button 
                                  className="w-full" 
                                  size="lg"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBookTrip(route);
                                  }}
                                >
                                  <Zap className="w-4 h-4 mr-2" />
                                  Book Trip Now
                                </Button>
                                <Button 
                                  variant="outline" 
                                  className="w-full" 
                                  size="lg"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleTrackLiveBuses(route);
                                  }}
                                >
                                  <Bus className="w-4 h-4 mr-2" />
                                  Track Live Buses
                                </Button>
                              </div>

                              <div className="p-4 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg border border-primary/20">
                                <div className="grid grid-cols-2 gap-4 text-center">
                                  <div>
                                    <p className="text-3xl font-bold text-primary mb-1">{route.activeVehicles}</p>
                                    <p className="text-xs text-muted-foreground font-medium">Active Buses</p>
                                  </div>
                                  <div>
                                    <div className="flex items-center justify-center gap-1 mb-1">
                                      <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                                      <p className="text-3xl font-bold text-primary">{route.rating.toFixed(1)}</p>
                                    </div>
                                    <p className="text-xs text-muted-foreground font-medium">User Rating</p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  </motion.div>
                ))
              )}
            </div>

            {/* Route Info Sidebar */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Route Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-primary">{routes.length}</p>
                      <p className="text-xs text-muted-foreground">Total Routes</p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-green-600">{routes.reduce((acc, r) => acc + r.activeVehicles, 0)}</p>
                      <p className="text-xs text-muted-foreground">Active Buses</p>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">
                      {(routes.reduce((acc, r) => acc + r.rating, 0) / routes.length).toFixed(1)}
                    </p>
                    <p className="text-xs text-muted-foreground">Average Rating</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Popular Routes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {routes
                      .sort((a, b) => b.rating - a.rating)
                      .slice(0, 3)
                      .map((route) => (
                        <div key={route.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{route.name}</p>
                            <p className="text-xs text-muted-foreground">{route.from} → {route.to}</p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-sm font-medium">{route.rating}</span>
                          </div>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start">
                    <MapPin className="w-4 h-4 mr-2" />
                    Find Nearest Stop
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Clock className="w-4 h-4 mr-2" />
                    Check All Schedules
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <Bus className="w-4 h-4 mr-2" />
                    Live Map View
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Routes;