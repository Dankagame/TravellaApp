import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import Navbar from "@/components/layout/Navbar";
import TrafficMap from "@/components/maps/TrafficMap";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Route,
  Navigation,
  Car,
  Construction,
  Zap,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Minus,
  Cloud,
  Calendar,
  Users,
  AlertCircle,
  Loader2,
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";

const TrafficInfo = () => {
  const [selectedAlert, setSelectedAlert] = useState<string | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<any>(null);
  const [trafficReports, setTrafficReports] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  // Fetch traffic data from API
  const fetchTrafficData = async (showRefreshToast = false) => {
    try {
      if (showRefreshToast) setRefreshing(true);
      
      const [trafficResponse, routesResponse] = await Promise.all([
        ApiConfig.getAllTraffic(),
        ApiConfig.getAllRoutes()
      ]);

      if (trafficResponse.success) {
        setTrafficReports(trafficResponse.data);
      }

      if (routesResponse.success) {
        setRoutes(routesResponse.data);
      }

      if (showRefreshToast) {
        toast({
          title: "Traffic data updated",
          description: "Successfully refreshed traffic information",
        });
      }
    } catch (error) {
      console.error('Error fetching traffic data:', error);
      toast({
        title: "Error",
        description: "Failed to fetch traffic data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Convert API data to display format
  const formatTrafficAlerts = (reports: any[]) => {
    return reports.map((report) => ({
      id: report._id,
      type: report.cause,
      severity: report.priority,
      title: `${report.cause.charAt(0).toUpperCase() + report.cause.slice(1)} on ${report.route?.name || 'Unknown Route'}`,
      location: report.location,
      description: report.description,
      time: new Date(report.createdAt),
      status: report.status,
      coordinates: report.location?.coordinates || [0, 0]
    }));
  };

  // Convert API data to route conditions
  const formatRouteConditions = (reports: any[], routes: any[]) => {
    const routeConditions = routes.map((route) => {
      const routeReports = reports.filter(report => 
        report.routeId === route._id || report.route?._id === route._id
      );
      
      let condition = 'normal';
      if (routeReports.length > 0) {
        const priorities = routeReports.map(r => r.priority || r.severity);
        if (priorities.includes('high')) condition = 'heavy';
        else if (priorities.includes('medium')) condition = 'moderate';
        else condition = 'light';
      }

      return {
        route: route.name,
        condition,
        duration: getRandomDuration(),
        incidents: routeReports.length,
        alternative: routeReports.length > 0 ? getAlternativeRoute(route.name) : null
      };
    });

    return routeConditions;
  };

  // Helper functions
  const getRandomDuration = () => {
    const durations = ['25-30 min', '30-35 min', '20-25 min', '35-40 min', '15-20 min'];
    return durations[Math.floor(Math.random() * durations.length)];
  };

  const getAlternativeRoute = (routeName: string) => {
    const alternatives = {
      'Downtown Express': 'City Center Loop',
      'University Line': 'Campus Shuttle',
      'Airport Connect': 'Express Terminal',
      'Shopping District': 'Mall Connector'
    };
    return alternatives[routeName] || 'Alternative Route Available';
  };

  const timeAgo = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hr ago`;
    return date.toLocaleDateString();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'high': return 'border-l-red-500 bg-red-50 dark:bg-red-950';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'low': return 'border-l-green-500 bg-green-50 dark:bg-green-950';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-950';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'heavy': return 'text-red-600 bg-red-100 dark:bg-red-900 dark:text-red-300';
      case 'moderate': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900 dark:text-yellow-300';
      case 'light': return 'text-orange-600 bg-orange-100 dark:bg-orange-900 dark:text-orange-300';
      case 'normal': return 'text-green-600 bg-green-100 dark:bg-green-900 dark:text-green-300';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getCauseIcon = (cause: string) => {
    const iconMap = {
      'accident': Car,
      'construction': Construction,
      'breakdown': AlertTriangle,
      'weather': Cloud,
      'event': Calendar,
      'congestion': Users
    };
    const Icon = iconMap[cause?.toLowerCase()] || AlertCircle;
    return <Icon className="w-5 h-5 text-muted-foreground" />;
  };

  // Initial data fetch
  useEffect(() => {
    fetchTrafficData();
  }, []);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchTrafficData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const trafficAlerts = formatTrafficAlerts(trafficReports);
  const routeConditions = formatRouteConditions(trafficReports, routes);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading traffic information...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-7xl">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl font-bold text-foreground mb-4">
              Live Traffic Information
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
              Real-time traffic updates and route conditions to help you plan your journey
            </p>
            
            <div className="flex justify-center items-center gap-4">
              <Button 
                onClick={() => fetchTrafficData(true)} 
                disabled={refreshing}
                className="bg-primary hover:bg-primary/90"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
                {refreshing ? 'Refreshing...' : 'Refresh Data'}
              </Button>
              
              <div className="flex items-center text-sm text-muted-foreground">
                <Clock className="w-4 h-4 mr-1" />
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
          </motion.div>

          <Tabs defaultValue="alerts" className="space-y-8">
            <TabsList className="grid w-full grid-cols-3 lg:w-[400px] mx-auto">
              <TabsTrigger value="alerts" className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Live Alerts ({trafficAlerts.length})
              </TabsTrigger>
              <TabsTrigger value="routes" className="flex items-center gap-2">
                <Route className="w-4 h-4" />
                Route Status
              </TabsTrigger>
              <TabsTrigger value="map" className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Traffic Map
              </TabsTrigger>
            </TabsList>

            <TabsContent value="alerts" className="space-y-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                      <AlertTriangle className="w-6 h-6 text-orange-600" />
                      Current Traffic Alerts
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-red-600">{trafficAlerts.filter(a => a.severity === 'high').length}</div>
                        <div className="text-sm text-muted-foreground">High Priority</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-yellow-600">{trafficAlerts.filter(a => a.severity === 'medium').length}</div>
                        <div className="text-sm text-muted-foreground">Medium Priority</div>
                      </div>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600">{trafficAlerts.filter(a => a.severity === 'low').length}</div>
                        <div className="text-sm text-muted-foreground">Low Priority</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="space-y-4">
                  {trafficAlerts.length === 0 ? (
                    <Card>
                      <CardContent className="text-center py-12">
                        <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-green-600 mb-2">All Clear!</h3>
                        <p className="text-muted-foreground">No active traffic incidents reported</p>
                      </CardContent>
                    </Card>
                  ) : (
                    trafficAlerts.map((alert, index) => (
                      <motion.div
                        key={alert.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                      >
                        <Card 
                          className={`cursor-pointer transition-all hover:shadow-lg border-l-4 ${getSeverityColor(alert.severity)}`}
                          onClick={() => setSelectedAlert(selectedAlert === alert.id ? null : alert.id)}
                        >
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3">
                                {alert.type && getCauseIcon(alert.type)}
                                <div>
                                  <CardTitle className="text-lg">{alert.title}</CardTitle>
                                  <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                    <Clock className="w-3 h-3" />
                                    {timeAgo(alert.time)}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant={alert.severity === 'high' ? 'destructive' : alert.severity === 'medium' ? 'default' : 'secondary'}>
                                  {alert.severity?.toUpperCase()}
                                </Badge>
                                <Badge variant="outline">
                                  {alert.status?.toUpperCase()}
                                </Badge>
                              </div>
                            </div>
                          </CardHeader>
                          
                          {selectedAlert === alert.id && (
                            <CardContent className="border-t bg-muted/30">
                              <div className="pt-4">
                                <p className="text-sm mb-3">{alert.description}</p>
                                <div className="flex items-center text-sm text-muted-foreground">
                                  <MapPin className="w-4 h-4 mr-1" />
                                  Location: {alert.coordinates[1]?.toFixed(4)}, {alert.coordinates[0]?.toFixed(4)}
                                </div>
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            </TabsContent>

            <TabsContent value="routes" className="space-y-6">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                      <Route className="w-6 h-6 text-green-600" />
                      Route Conditions
                    </CardTitle>
                  </CardHeader>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {routeConditions.map((route, index) => (
                    <motion.div
                      key={route.route}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <Card className="h-full">
                        <CardHeader>
                          <CardTitle className="text-lg">{route.route}</CardTitle>
                          <Badge className={getConditionColor(route.condition)}>
                            {route.condition.toUpperCase()}
                          </Badge>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Current Duration</span>
                            <span className="font-medium">{route.duration}</span>
                          </div>
                          
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Active Incidents</span>
                            <span className="font-medium">{route.incidents}</span>
                          </div>

                          {route.alternative && (
                            <div className="pt-2 border-t">
                              <div className="flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400">
                                <Navigation className="w-3 h-3" />
                                Alternative: {route.alternative}
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-2 pt-2">
                            {route.condition === 'normal' && <TrendingUp className="w-4 h-4 text-green-600" />}
                            {route.condition === 'light' && <Minus className="w-4 h-4 text-orange-600" />}
                            {route.condition === 'moderate' && <TrendingDown className="w-4 h-4 text-yellow-600" />}
                            {route.condition === 'heavy' && <AlertTriangle className="w-4 h-4 text-red-600" />}
                            <span className="text-xs text-muted-foreground">
                              {route.condition === 'normal' && 'Free flowing traffic'}
                              {route.condition === 'light' && 'Minor delays possible'}
                              {route.condition === 'moderate' && 'Moderate delays expected'}
                              {route.condition === 'heavy' && 'Heavy delays, consider alternatives'}
                            </span>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </TabsContent>

            <TabsContent value="map">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                      <MapPin className="w-6 h-6 text-blue-600" />
                      Interactive Traffic Map
                    </CardTitle>
                    <p className="text-muted-foreground">
                      Real-time traffic visualization with incident markers
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[600px] rounded-lg border bg-muted/50 flex items-center justify-center">
                      <TrafficMap incidents={trafficAlerts} />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
};

export default TrafficInfo;