import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { 
  Search, 
  MapPin, 
  Clock, 
  Bus,
  ArrowRight,
  Star,
  Filter,
  Loader2,
  AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";

const RoutesPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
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
          start: route.startPoint,
          end: route.endPoint,
          distance: `${route.distance} km`,
          duration: `${route.estimatedDuration} min`,
          price: `RWF ${route.fare}`,
          frequency: `Every ${route.frequency} min`,
          firstBus: route.operatingHours.start,
          lastBus: route.operatingHours.end,
          rating: 4.0 + Math.random() * 1, // Mock rating for now
          stops: route.stops?.length || 0,
          buses: Math.floor(Math.random() * 5) + 2, // Mock data
          category: route.routeType,
          popular: route.routeType === 'express' || Math.random() > 0.6, // Express routes and some random ones are popular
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

  const getMockRoutes = () => [
    {
      id: "R001",
      name: "Kigali Express",
      start: "Nyabugogo",
      end: "Kimisagara", 
      price: "RWF 500",
      duration: "35 min",
      frequency: "Every 15 min",
      buses: 6,
      rating: 4.5,
      popular: true,
      category: "express"
    },
    {
      id: "R002",
      name: "Downtown Express",
      start: "Central Station",
      end: "Airport Terminal",
      price: "RWF 1,200",
      duration: "45 min",
      frequency: "Every 15 min",
      buses: 8,
      rating: 4.8,
      popular: true,
      category: "express"
    },
    {
      id: "R003",
      name: "City Loop",
      start: "City Center",
      end: "Shopping Mall",
      price: "RWF 800",
      duration: "30 min",
      frequency: "Every 10 min",
      buses: 12,
      rating: 4.6,
      popular: true,
      category: "urban"
    },
    {
      id: "R004",
      name: "University Line",
      start: "University Campus",
      end: "Hospital Complex",
      price: "RWF 600",
      duration: "25 min",
      frequency: "Every 20 min",
      buses: 5,
      rating: 4.5,
      popular: false,
      category: "urban"
    },
    {
      id: "R005",
      name: "Suburb Connect",
      start: "Residential Area",
      end: "Business District",
      price: "RWF 1,000",
      duration: "35 min",
      frequency: "Every 12 min",
      buses: 7,
      rating: 4.4,
      popular: false,
      category: "suburban"
    },
    {
      id: "R006",
      name: "Market Express",
      start: "Main Market",
      end: "Transport Hub",
      price: "RWF 500",
      duration: "20 min",
      frequency: "Every 8 min",
      buses: 10,
      rating: 4.7,
      popular: true,
      category: "express"
    }
  ];

  const filteredRoutes = routes.filter(route => {
    const matchesSearch = route.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.start.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.end.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterBy === "all" || route.category === filterBy || 
      (filterBy === "popular" && route.popular);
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
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Routes</h1>
            <p className="text-muted-foreground">Browse all available bus routes</p>
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search routes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterBy} onValueChange={setFilterBy}>
              <SelectTrigger className="w-40">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filter by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Routes</SelectItem>
                <SelectItem value="popular">Popular</SelectItem>
                <SelectItem value="urban">Urban</SelectItem>
                <SelectItem value="suburban">Suburban</SelectItem>
                <SelectItem value="intercity">Intercity</SelectItem>
                <SelectItem value="express">Express</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Routes Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredRoutes.map((route) => (
            <Card key={route.id} variant="interactive">
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{route.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-accent text-accent" />
                        <span className="text-sm font-medium">{route.rating.toFixed(1)}</span>
                      </div>
                      {route.category && (
                        <Badge 
                          variant="outline" 
                          className={`text-xs capitalize ${getCategoryColor(route.category)}`}
                        >
                          {route.category}
                        </Badge>
                      )}
                      {route.routeNumber && (
                        <Badge variant="secondary" className="text-xs">
                          {route.routeNumber}
                        </Badge>
                      )}
                    </div>
                  </div>
                  {route.popular && (
                    <Badge variant="accent">Popular</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Route Path */}
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-3 h-3 rounded-full bg-primary" />
                    <div className="w-0.5 h-8 bg-border" />
                    <div className="w-3 h-3 rounded-full bg-accent" />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div>
                      <p className="font-medium">{route.start}</p>
                      <p className="text-xs text-muted-foreground">Start Point</p>
                    </div>
                    <div>
                      <p className="font-medium">{route.end}</p>
                      <p className="text-xs text-muted-foreground">End Point</p>
                    </div>
                  </div>
                </div>

                {/* Route Info */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{route.duration}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bus className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">{route.buses} buses</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div>
                    <p className="text-xl font-bold text-primary">{route.price}</p>
                    <p className="text-xs text-muted-foreground">{route.frequency}</p>
                    {(route.firstBus && route.lastBus) && (
                      <p className="text-xs text-muted-foreground">{route.firstBus} - {route.lastBus}</p>
                    )}
                  </div>
                  <Button variant="hero" size="sm" asChild>
                    <Link to={`/passenger/booking?route=${route.id}`}>
                      Book Now
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredRoutes.length === 0 && (
          <Card className="py-12">
            <CardContent className="text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-2">No routes found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
};

export default RoutesPage;
