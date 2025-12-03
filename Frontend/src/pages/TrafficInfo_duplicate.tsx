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
      position: [report.coordinates?.latitude || -1.9441, report.coordinates?.longitude || 30.0619] as [number, number],
      description: report.description,
      impact: `${report.estimatedDelay} min delay`,
      affectedRoutes: report.route ? [report.route.name] : [],
      affectedBuses: report.affectedBuses || [],
      reportedAt: formatTimeAgo(report.createdAt),
      estimatedClearance: report.isResolved ? "Resolved" : "Unknown",
      isResolved: report.isResolved,
      verified: report.verified,
      status: report.status
    }));
  };

  // Format time ago
  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diff < 60) return `${diff} seconds ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  // Get cause icon
  const getCauseIcon = (cause: string) => {
    const icons = {
      accident: Car,
      construction: Construction,
      weather: Cloud,
      event: Calendar,
      breakdown: AlertTriangle,
      rush_hour: Users,
      other: AlertCircle
    };
    const Icon = icons[cause as keyof typeof icons] || AlertCircle;
    return <Icon className="h-4 w-4" />;
  };

  useEffect(() => {
    fetchTrafficData();
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchTrafficData();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // Get formatted traffic alerts
  const trafficAlerts = formatTrafficAlerts(trafficReports);

  // Generate road conditions from traffic data
  const roadConditions = routes.map(route => {
    const routeReports = trafficReports.filter(report => 
      report.routeId === route._id && !report.isResolved
    );
    
    const avgDelay = routeReports.length > 0 
      ? Math.round(routeReports.reduce((sum, report) => sum + report.estimatedDelay, 0) / routeReports.length)
      : 0;
    
    let condition = 'good';
    let trafficLevel = 'light';
    let avgSpeed = '40 km/h';
    
    if (avgDelay > 20) {
      condition = 'poor';
      trafficLevel = 'heavy';
      avgSpeed = '15 km/h';
    } else if (avgDelay > 10) {
      condition = 'moderate'; 
      trafficLevel = 'moderate';
      avgSpeed = '25 km/h';
    }
    
    return {
      road: `${route.name} (${route.startPoint} - ${route.endPoint})`,
      condition,
      traffic: trafficLevel,
      avgSpeed,
      normalSpeed: '40 km/h'
    };
  }).slice(0, 6); // Show only first 6 routes

  // Generate alternative routes suggestions
  const alternativeRoutes = routes.slice(0, 3).map(route => {
    const hasTraffic = trafficReports.some(report => 
      report.routeId === route._id && !report.isResolved
    );
    
    return {
      from: route.startPoint,
      to: route.endPoint,
      normal: { 
        route: route.name, 
        time: hasTraffic ? `${route.estimatedDuration + 15} min` : `${route.estimatedDuration} min`, 
        distance: `${route.distance} km` 
      },
      alternative: { 
        route: `Alternative via other routes`, 
        time: `${route.estimatedDuration + 5} min`, 
        distance: `${route.distance + 2} km`, 
        savings: hasTraffic ? "10 min faster than current conditions" : "Similar to normal conditions"
      }
    };
  });

  const getSeverityColor = (severity: string) => {
    switch(severity?.toLowerCase()) {
      case 'critical':
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200'; 
      case 'low': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getConditionColor = (condition: string) => {
    switch(condition) {
      case 'good': return 'text-green-600';
      case 'moderate': return 'text-yellow-600';
      case 'poor': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getTrafficTrend = (avgSpeed: string, normalSpeed: string) => {
    const ratio = parseInt(avgSpeed) / parseInt(normalSpeed);
    if (ratio >= 0.9) return { icon: Minus, color: 'text-green-600', text: 'Normal' };
    if (ratio >= 0.7) return { icon: TrendingDown, color: 'text-yellow-600', text: 'Slow' };
    return { icon: TrendingDown, color: 'text-red-600', text: 'Heavy' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-64 mt-20">
          <div className="flex items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span>Loading traffic data...</span>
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
              <Badge variant="secondary" className="mb-4">Traffic Information</Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                Stay Ahead of{" "}
                <span className="text-gradient">Traffic</span>
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                Real-time traffic updates, road conditions, and smart route alternatives.
              </p>
              <Button variant="accent" size="lg" onClick={() => fetchTrafficData(true)} disabled={refreshing}>
                {refreshing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Traffic Data
                  </>
                )}
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Traffic Content */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <Tabs defaultValue="alerts" className="w-full">
            <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto mb-8">
              <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
              <TabsTrigger value="conditions">Road Conditions</TabsTrigger>
              <TabsTrigger value="alternatives">Alternative Routes</TabsTrigger>
            </TabsList>

            {/* Traffic Alerts */}
            <TabsContent value="alerts" className="space-y-4">
              <div className="grid lg:grid-cols-3 gap-6">
                {/* Map Section */}
                <div className="lg:col-span-2">
                  <Card className="shadow-card border-border mb-6">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-primary" />
                        Traffic Map - Kigali
                      </CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Real-time traffic incidents across Kigali. Click on markers for details.
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[500px] rounded-lg overflow-hidden border border-border">
                        <TrafficMap 
                          incidents={trafficAlerts}
                          onIncidentSelect={(incident) => {
                            setSelectedAlert(incident.id);
                            setSelectedIncident(incident);
                          }}
                          selectedIncidentId={selectedAlert || undefined}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Alerts List */}
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold">Active Traffic Reports</h2>
                  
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
                                    <MapPin className="w-3 h-3" />
                                    {alert.location}
                                  </div>
                                  {alert.isResolved && (
                                    <Badge className="mt-2 bg-green-100 text-green-800">
                                      Resolved
                                    </Badge>
                                  )}
                                </div>
                              </div>
                              <Badge variant={alert.severity === 'critical' || alert.severity === 'high' ? 'destructive' : 'secondary'}>
                                {alert.severity}
                              </Badge>
                            </div>
                          </CardHeader>

                          {selectedAlert === alert.id && (
                            <CardContent className="pt-0">
                              <div className="space-y-4">
                                <p className="text-muted-foreground">{alert.description}</p>
                                
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <h5 className="font-medium text-sm mb-1">Impact</h5>
                                    <p className="text-sm text-red-600 font-medium">{alert.impact}</p>
                                  </div>
                                  <div>
                                    <h5 className="font-medium text-sm mb-1">Status</h5>
                                    <p className="text-sm">{alert.estimatedClearance}</p>
                                  </div>
                                </div>

                                {alert.affectedRoutes && alert.affectedRoutes.length > 0 && (
                                  <div>
                                    <h5 className="font-medium text-sm mb-2">Affected Routes</h5>
                                    <div className="flex flex-wrap gap-2 mb-2">
                                      {alert.affectedRoutes.map((route, idx) => (
                                        <Badge key={idx} variant="outline">{route}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                {alert.affectedBuses && alert.affectedBuses.length > 0 && (
                                  <div>
                                    <h5 className="font-medium text-sm mb-2">Affected Buses</h5>
                                    <div className="flex flex-wrap gap-2">
                                      {alert.affectedBuses.map((bus, idx) => (
                                        <Badge key={idx} variant="secondary">{bus}</Badge>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div className="flex justify-between items-center pt-2 border-t">
                                  <span className="text-xs text-muted-foreground">
                                    Reported {alert.reportedAt}
                                  </span>
                                  <Button 
                                    size="sm" 
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedIncident(alert);
                                      setSelectedAlert(alert.id);
                                    }}
                                  >
                                    View on Map
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          )}
                        </Card>
                      </motion.div>
                    ))
                  )}

                  {/* Traffic Summary */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Traffic Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Active Incidents</span>
                          <Badge variant="destructive">{trafficAlerts.length}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Average Delay</span>
                          <span className="font-medium text-orange-600">
                            {trafficReports.length > 0 
                              ? Math.round(trafficReports.reduce((sum, report) => sum + report.estimatedDelay, 0) / trafficReports.length)
                              : 0} minutes
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Traffic Level</span>
                          <Badge variant="secondary">
                            {trafficReports.length > 5 ? 'Heavy' : trafficReports.length > 2 ? 'Moderate' : 'Light'}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Button variant="outline" className="w-full justify-start">
                        <Navigation className="w-4 h-4 mr-2" />
                        Find Alternative Route
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <Clock className="w-4 h-4 mr-2" />
                        Check Bus Delays
                      </Button>
                      <Button variant="outline" className="w-full justify-start">
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Report New Incident
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Road Conditions */}
            <TabsContent value="conditions" className="space-y-4">
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <h2 className="text-2xl font-bold mb-4">Current Road Conditions</h2>
                  
                  <div className="grid gap-4">
                    {roadConditions.map((road, index) => (
                      <motion.div
                        key={road.road}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.1 }}
                      >
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between mb-4">
                              <h3 className="text-lg font-semibold flex items-center gap-2">
                                <Route className="w-5 h-5" />
                                {road.road}
                              </h3>
                              <Badge variant="outline" className={getConditionColor(road.condition)}>
                                {road.condition}
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-4">
                              <div className="text-center">
                                <p className="text-sm text-muted-foreground mb-1">Current Speed</p>
                                <p className="text-2xl font-bold">{road.avgSpeed}</p>
                                <p className="text-xs text-muted-foreground">Normal: {road.normalSpeed}</p>
                              </div>
                              <div className="text-center">
                                <p className="text-sm text-muted-foreground mb-1">Traffic Level</p>
                                <div className="flex items-center justify-center gap-1">
                                  {(() => {
                                    const trend = getTrafficTrend(road.avgSpeed, road.normalSpeed);
                                    return (
                                      <>
                                        <trend.icon className={`w-5 h-5 ${trend.color}`} />
                                        <span className={`font-medium ${trend.color}`}>{trend.text}</span>
                                      </>
                                    );
                                  })()}
                                </div>
                              </div>
                              <div className="text-center">
                                <p className="text-sm text-muted-foreground mb-1">Traffic Flow</p>
                                <Badge variant={road.traffic === 'light' ? 'secondary' : road.traffic === 'moderate' ? 'default' : 'destructive'}>
                                  {road.traffic}
                                </Badge>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Road Conditions Summary */}
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Road Conditions Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span>Good Conditions</span>
                          <Badge variant="secondary" className="bg-green-100 text-green-700">
                            {roadConditions.filter(r => r.condition === 'good').length}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Moderate Conditions</span>
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-700">
                            {roadConditions.filter(r => r.condition === 'moderate').length}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Poor Conditions</span>
                          <Badge variant="destructive">
                            {roadConditions.filter(r => r.condition === 'poor').length}
                          </Badge>
                        </div>
                        <div className="pt-4 border-t">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-muted-foreground">Average Speed</span>
                            <span className="font-medium">
                              {roadConditions.length > 0 
                                ? Math.round(roadConditions.reduce((sum, road) => sum + parseInt(road.avgSpeed), 0) / roadConditions.length)
                                : 0} km/h
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Traffic Map</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-[300px] rounded-lg overflow-hidden border border-border">
                        <TrafficMap 
                          incidents={trafficAlerts}
                          onIncidentSelect={(incident) => {
                            setSelectedAlert(incident.id);
                            setSelectedIncident(incident);
                          }}
                          selectedIncidentId={selectedAlert || undefined}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>

            {/* Alternative Routes */}
            <TabsContent value="alternatives" className="space-y-4">
              <h2 className="text-2xl font-bold">Suggested Alternative Routes</h2>
              
              <div className="grid gap-6">
                {alternativeRoutes.map((route, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Navigation className="w-5 h-5 text-primary" />
                          {route.from} → {route.to}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid md:grid-cols-2 gap-6">
                          {/* Normal Route */}
                          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                            <h4 className="font-semibold text-red-800 mb-3">Current Route</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Route:</span>
                                <span className="text-sm font-medium">{route.normal.route}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Time:</span>
                                <span className="text-sm font-medium text-red-600">{route.normal.time}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Distance:</span>
                                <span className="text-sm font-medium">{route.normal.distance}</span>
                              </div>
                            </div>
                          </div>

                          {/* Alternative Route */}
                          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <h4 className="font-semibold text-green-800 mb-3">Alternative Route</h4>
                            <div className="space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Route:</span>
                                <span className="text-sm font-medium">{route.alternative.route}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Time:</span>
                                <span className="text-sm font-medium text-green-600">{route.alternative.time}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Distance:</span>
                                <span className="text-sm font-medium">{route.alternative.distance}</span>
                              </div>
                              <div className="pt-2 border-t border-green-200">
                                <Badge variant="secondary" className="text-green-700">
                                  <TrendingUp className="w-3 h-3 mr-1" />
                                  {route.alternative.savings}
                                </Badge>
                              </div>
                            </div>
                            <Button className="w-full mt-4" size="sm">
                              <Zap className="w-3 h-3 mr-1" />
                              Use This Route
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </section>
    </div>
  );
};

export default TrafficInfo;