import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Route as RouteIcon, 
  Plus, 
  Search, 
  MapPin,
  Clock,
  Bus,
  Loader2,
  DollarSign,
  X,
  Save
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import ApiConfig from "@/ApiConfing/ApiConfig";

const ManageRoutes = () => {
  const [routes, setRoutes] = useState([]);
  const [operatorBuses, setOperatorBuses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRouteType, setSelectedRouteType] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const { toast } = useToast();

  // New route form state
  const [newRoute, setNewRoute] = useState({
    name: "",
    routeNumber: "",
    startPoint: "",
    endPoint: "",
    distance: "",
    estimatedDuration: "",
    fare: "",
    operatingHours: {
      start: "06:00",
      end: "22:00"
    },
    frequency: "",
    routeType: "urban",
    color: "#0D9488",
    stops: []
  });

  // Stop management state
  const [newStop, setNewStop] = useState({
    name: "",
    order: "",
    latitude: "",
    longitude: "",
    estimatedArrival: ""
  });

  // Fetch all available routes
  const fetchRoutes = async () => {
    try {
      setIsLoading(true);
      const response = await ApiConfig.getAllRoutes({ status: 'active' });
      if (response.success) {
        setRoutes(response.data || []);
      } else {
        throw new Error(response.message || 'Failed to fetch routes');
      }
    } catch (error) {
      console.error('Error fetching routes:', error);
      toast({
        title: "Error",
        description: "Failed to load routes. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch operator's buses to show assignments
  const fetchOperatorBuses = async () => {
    try {
      const response = await ApiConfig.getMyBuses();
      if (response.success) {
        setOperatorBuses(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching buses:', error);
    }
  };

  // Create new route
  const handleCreateRoute = async () => {
    if (!newRoute.name || !newRoute.routeNumber || !newRoute.startPoint || !newRoute.endPoint) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const routeData = {
      name: newRoute.name.trim(),
      routeNumber: newRoute.routeNumber.trim().toUpperCase(),
      startPoint: newRoute.startPoint.trim(),
      endPoint: newRoute.endPoint.trim(),
      distance: parseFloat(newRoute.distance),
      estimatedDuration: parseInt(newRoute.estimatedDuration),
      fare: parseInt(newRoute.fare),
      operatingHours: newRoute.operatingHours,
      frequency: parseInt(newRoute.frequency),
      routeType: newRoute.routeType,
      color: newRoute.color,
      stops: newRoute.stops
    };

    try {
      setIsCreating(true);
      console.log('Creating route with data:', routeData);

      const response = await ApiConfig.createRoute(routeData);
      
      if (response.success) {
        setRoutes(prevRoutes => [...prevRoutes, response.data]);
        setNewRoute({
          name: "",
          routeNumber: "",
          startPoint: "",
          endPoint: "",
          distance: "",
          estimatedDuration: "",
          fare: "",
          operatingHours: { start: "06:00", end: "22:00" },
          frequency: "",
          routeType: "urban",
          color: "#0D9488",
          stops: []
        });
        setIsAddDialogOpen(false);
        toast({
          title: "Route Created Successfully! 🛣️",
          description: `${response.data.name} has been created and is pending approval`,
        });
      } else {
        throw new Error(response.message || 'Failed to create route');
      }
    } catch (error) {
      console.error('Error creating route:', error);
      toast({
        title: "Error Creating Route",
        description: error.message || "Failed to create route. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  // Add stop to route
  const addStop = () => {
    if (!newStop.name || !newStop.order) {
      toast({
        title: "Missing Stop Information",
        description: "Please enter stop name and order",
        variant: "destructive",
      });
      return;
    }

    // Validate GPS coordinates
    const latitude = parseFloat(newStop.latitude);
    const longitude = parseFloat(newStop.longitude);
    
    if (newStop.latitude && (isNaN(latitude) || latitude < -90 || latitude > 90)) {
      toast({
        title: "Invalid Latitude",
        description: "Latitude must be between -90 and 90",
        variant: "destructive",
      });
      return;
    }
    
    if (newStop.longitude && (isNaN(longitude) || longitude < -180 || longitude > 180)) {
      toast({
        title: "Invalid Longitude", 
        description: "Longitude must be between -180 and 180",
        variant: "destructive",
      });
      return;
    }

    const stop = {
      name: newStop.name.trim(),
      order: parseInt(newStop.order),
      location: {
        latitude: newStop.latitude ? latitude : -1.944, // Default to Kigali coordinates if empty
        longitude: newStop.longitude ? longitude : 30.059
      },
      estimatedArrival: parseInt(newStop.estimatedArrival) || 0
    };

    setNewRoute(prev => ({
      ...prev,
      stops: [...prev.stops, stop].sort((a, b) => a.order - b.order)
    }));

    setNewStop({
      name: "",
      order: "",
      latitude: "",
      longitude: "",
      estimatedArrival: ""
    });
  };

  // Remove stop from route
  const removeStop = (index: number) => {
    setNewRoute(prev => ({
      ...prev,
      stops: prev.stops.filter((_, i) => i !== index)
    }));
  };

  useEffect(() => {
    fetchRoutes();
    fetchOperatorBuses();
  }, []);

  const filteredRoutes = routes.filter(route => {
    const matchesSearch = route.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.startPoint?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.endPoint?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      route.routeNumber?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesType = selectedRouteType === "all" || route.routeType === selectedRouteType;
    
    return matchesSearch && matchesType;
  });

  // Get operator's buses assigned to a specific route
  const getBusesOnRoute = (routeId: string) => {
    return operatorBuses.filter(bus => bus.routeId === routeId);
  };

  // Assign bus to route
  const assignBusToRoute = async (busId: string, routeId: string) => {
    try {
      const response = await ApiConfig.updateBus(busId, { routeId });
      if (response.success) {
        setOperatorBuses(prevBuses => 
          prevBuses.map(bus => 
            bus._id === busId ? { ...bus, routeId, route: routes.find(r => r._id === routeId) } : bus
          )
        );
        toast({
          title: "Bus Assigned",
          description: "Bus has been assigned to the route successfully",
        });
      } else {
        throw new Error(response.message || 'Failed to assign bus to route');
      }
    } catch (error) {
      console.error('Error assigning bus:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to assign bus to route",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout userType="operator">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="operator">
      <div className="p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Manage Routes</h1>
            <p className="text-muted-foreground mt-2">
              View available routes, manage bus assignments, and create new routes
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex-shrink-0">
                <Plus className="w-4 h-4 mr-2" />
                Add New Route
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New Route</DialogTitle>
                <DialogDescription>
                  Add a new route to your network. This route will be pending approval from admin.
                </DialogDescription>
              </DialogHeader>

              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic">Basic Info</TabsTrigger>
                  <TabsTrigger value="schedule">Schedule</TabsTrigger>
                  <TabsTrigger value="stops">Stops</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Route Name *</Label>
                      <Input
                        id="name"
                        placeholder="e.g., Downtown Express"
                        value={newRoute.name}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, name: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="routeNumber">Route Number *</Label>
                      <Input
                        id="routeNumber"
                        placeholder="e.g., R001"
                        value={newRoute.routeNumber}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, routeNumber: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="startPoint">Start Point *</Label>
                      <Input
                        id="startPoint"
                        placeholder="e.g., Nyabugogo Terminal"
                        value={newRoute.startPoint}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, startPoint: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endPoint">End Point *</Label>
                      <Input
                        id="endPoint"
                        placeholder="e.g., Kimisagara"
                        value={newRoute.endPoint}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, endPoint: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="distance">Distance (km) *</Label>
                      <Input
                        id="distance"
                        type="number"
                        step="0.1"
                        placeholder="15.5"
                        value={newRoute.distance}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, distance: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="estimatedDuration">Duration (min) *</Label>
                      <Input
                        id="estimatedDuration"
                        type="number"
                        placeholder="45"
                        value={newRoute.estimatedDuration}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, estimatedDuration: e.target.value }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="fare">Fare (RWF) *</Label>
                      <Input
                        id="fare"
                        type="number"
                        placeholder="500"
                        value={newRoute.fare}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, fare: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="routeType">Route Type</Label>
                      <Select value={newRoute.routeType} onValueChange={(value) => setNewRoute(prev => ({ ...prev, routeType: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="urban">Urban</SelectItem>
                          <SelectItem value="suburban">Suburban</SelectItem>
                          <SelectItem value="intercity">Intercity</SelectItem>
                          <SelectItem value="express">Express</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="color">Route Color</Label>
                      <Input
                        id="color"
                        type="color"
                        value={newRoute.color}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, color: e.target.value }))}
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="schedule" className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="startTime">Start Time *</Label>
                      <Input
                        id="startTime"
                        type="time"
                        value={newRoute.operatingHours.start}
                        onChange={(e) => setNewRoute(prev => ({ 
                          ...prev, 
                          operatingHours: { ...prev.operatingHours, start: e.target.value } 
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endTime">End Time *</Label>
                      <Input
                        id="endTime"
                        type="time"
                        value={newRoute.operatingHours.end}
                        onChange={(e) => setNewRoute(prev => ({ 
                          ...prev, 
                          operatingHours: { ...prev.operatingHours, end: e.target.value } 
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="frequency">Frequency (min) *</Label>
                      <Input
                        id="frequency"
                        type="number"
                        placeholder="15"
                        value={newRoute.frequency}
                        onChange={(e) => setNewRoute(prev => ({ ...prev, frequency: e.target.value }))}
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-2">Schedule Preview</h4>
                    <p className="text-sm text-muted-foreground">
                      Buses will run from {newRoute.operatingHours.start} to {newRoute.operatingHours.end} 
                      {newRoute.frequency && ` with a frequency of every ${newRoute.frequency} minutes`}
                    </p>
                  </div>
                </TabsContent>

                <TabsContent value="stops" className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium mb-3">Add Stop</h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Add bus stops along your route. Coordinates are optional - leave empty for default Kigali center coordinates.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                      <div>
                        <Label htmlFor="stopName">Stop Name</Label>
                        <Input
                          id="stopName"
                          placeholder="Stop name"
                          value={newStop.name}
                          onChange={(e) => setNewStop(prev => ({ ...prev, name: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="stopOrder">Order</Label>
                        <Input
                          id="stopOrder"
                          type="number"
                          placeholder="1"
                          value={newStop.order}
                          onChange={(e) => setNewStop(prev => ({ ...prev, order: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="latitude">Latitude (-90 to 90)</Label>
                        <Input
                          id="latitude"
                          type="number"
                          step="0.000001"
                          min="-90"
                          max="90"
                          placeholder="-1.944 (Kigali)"
                          value={newStop.latitude}
                          onChange={(e) => setNewStop(prev => ({ ...prev, latitude: e.target.value }))}
                        />
                      </div>
                      <div>
                        <Label htmlFor="longitude">Longitude (-180 to 180)</Label>
                        <Input
                          id="longitude"
                          type="number"
                          step="0.000001"
                          min="-180"
                          max="180"
                          placeholder="30.059 (Kigali)"
                          value={newStop.longitude}
                          onChange={(e) => setNewStop(prev => ({ ...prev, longitude: e.target.value }))}
                        />
                      </div>
                      <div className="flex items-end">
                        <Button onClick={addStop} className="w-full">
                          <Plus className="w-4 h-4 mr-2" />
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>

                  {newRoute.stops.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-3">Route Stops ({newRoute.stops.length})</h4>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {newRoute.stops.map((stop, index) => (
                          <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline">{stop.order}</Badge>
                              <div>
                                <p className="font-medium">{stop.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  {stop.location.latitude}, {stop.location.longitude}
                                </p>
                              </div>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => removeStop(index)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>
              </Tabs>

              <DialogFooter className="flex gap-2">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isCreating}>
                  Cancel
                </Button>
                <Button onClick={handleCreateRoute} disabled={isCreating}>
                  {isCreating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Route...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Create Route
                    </>
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search routes by name, start point, or end point..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedRouteType} onValueChange={setSelectedRouteType}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Routes</SelectItem>
              <SelectItem value="express">Express</SelectItem>
              <SelectItem value="urban">Urban</SelectItem>
              <SelectItem value="suburban">Suburban</SelectItem>
              <SelectItem value="intercity">Intercity</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Routes Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRoutes.map((route) => {
            const busesOnRoute = getBusesOnRoute(route._id);
            return (
              <Card key={route._id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{route.name}</CardTitle>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                        <RouteIcon className="w-4 h-4" />
                        <span>{route.routeNumber || 'N/A'}</span>
                      </div>
                    </div>
                    <Badge variant={route.status === 'active' ? 'default' : 'secondary'}>
                      {route.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-green-500" />
                      <span className="text-sm">{route.startPoint}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-500" />
                      <span className="text-sm">{route.endPoint}</span>
                    </div>
                  </div>

                  <div className="flex justify-between text-sm">
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4" />
                      <span>{route.fare || 'N/A'} RWF</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      <span>{route.estimatedDuration || route.duration || 'N/A'} min</span>
                    </div>
                  </div>

                  {/* My Buses on this Route */}
                  <div className="border-t pt-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium">My Buses ({busesOnRoute.length})</span>
                      <Select onValueChange={(busId) => assignBusToRoute(busId, route._id)}>
                        <SelectTrigger className="w-32 h-8 text-xs">
                          <Plus className="w-3 h-3 mr-1" />
                          Assign Bus
                        </SelectTrigger>
                        <SelectContent>
                          {operatorBuses
                            .filter(bus => !bus.routeId || bus.routeId !== route._id)
                            .map((bus) => (
                              <SelectItem key={bus._id} value={bus._id}>
                                {bus.busNumber} ({bus.plateNumber})
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {busesOnRoute.length > 0 ? (
                      <div className="space-y-1">
                        {busesOnRoute.map((bus) => (
                          <div key={bus._id} className="flex items-center justify-between p-2 bg-muted/50 rounded-md">
                            <div className="flex items-center gap-2">
                              <Bus className="w-3 h-3" />
                              <span className="text-xs">{bus.busNumber}</span>
                              <Badge variant="outline" className="text-xs">
                                {bus.status || 'active'}
                              </Badge>
                            </div>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => assignBusToRoute(bus._id, '')}
                              className="h-6 w-6 p-0 hover:bg-destructive/20"
                            >
                              <X className="w-3 h-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground">No buses assigned</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredRoutes.length === 0 && (
          <div className="text-center py-12">
            <RouteIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-2">No routes found</h3>
            <p className="text-sm text-gray-500">
              {searchQuery ? "No routes match your search criteria" : "No routes available at the moment"}
            </p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ManageRoutes;