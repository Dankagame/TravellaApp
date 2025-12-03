import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../../components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useToast } from '../../hooks/use-toast';
import ApiConfig from '../../ApiConfing/ApiConfig';
import { 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  MapPin, 
  Plus,
  Eye,
  Edit,
  Trash2,
  RefreshCw,
  Filter,
  Search,
  Car,
  Construction,
  Cloud,
  Calendar,
  Users,
  AlertCircle
} from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';

interface TrafficReport {
  _id: string;
  routeId: string;
  location: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  status: 'clear' | 'light' | 'moderate' | 'heavy' | 'blocked';
  severity: number;
  estimatedDelay: number;
  description: string;
  cause: 'accident' | 'construction' | 'weather' | 'event' | 'breakdown' | 'rush_hour' | 'other';
  reportedBy: {
    userId?: string;
    userType: 'operator' | 'passenger' | 'admin' | 'system';
    name?: string;
  };
  affectedBuses: string[];
  startTime: string;
  endTime?: string;
  isResolved: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  verified: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  route?: any;
  createdAt: string;
  updatedAt: string;
}

const TrafficManagement = () => {
  const [trafficReports, setTrafficReports] = useState<TrafficReport[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [operatorBuses, setOperatorBuses] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<TrafficReport | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const { toast } = useToast();

  // New traffic report form state
  const [newReport, setNewReport] = useState({
    routeId: "",
    location: "",
    latitude: "",
    longitude: "",
    status: "light" as const,
    severity: 1,
    estimatedDelay: 0,
    description: "",
    cause: "other" as const,
    priority: "medium" as const,
    affectedBuses: [] as string[]
  });

  // Fetch all traffic reports
  const fetchTrafficReports = async () => {
    try {
      setIsLoading(true);
      const response = await ApiConfig.getAllTraffic();
      if (response.success) {
        setTrafficReports(response.data);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch traffic reports",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch routes
  const fetchRoutes = async () => {
    try {
      const response = await ApiConfig.getAllRoutes();
      if (response.success) {
        setRoutes(response.data);
      }
    } catch (error) {
      console.error('Error fetching routes:', error);
    }
  };

  // Fetch operator's buses
  const fetchOperatorBuses = async () => {
    try {
      const response = await ApiConfig.getOperatorBuses();
      if (response.success) {
        setOperatorBuses(response.data);
      }
    } catch (error) {
      console.error('Error fetching buses:', error);
    }
  };

  // Create new traffic report
  const handleCreateReport = async () => {
    if (!newReport.routeId || !newReport.location || !newReport.description) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    // Validate coordinates
    const lat = parseFloat(newReport.latitude) || -1.9441;
    const lng = parseFloat(newReport.longitude) || 30.0619;

    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      toast({
        title: "Error", 
        description: "Please enter valid GPS coordinates",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);

    try {
      const trafficData = {
        routeId: newReport.routeId,
        location: newReport.location.trim(),
        coordinates: {
          latitude: lat,
          longitude: lng
        },
        status: newReport.status,
        severity: newReport.severity,
        estimatedDelay: newReport.estimatedDelay,
        description: newReport.description.trim(),
        cause: newReport.cause
      };

      const response = await ApiConfig.createTrafficReport(trafficData);

      if (response.success) {
        toast({
          title: "Success",
          description: "Traffic report created successfully",
        });

        // Reset form
        setNewReport({
          routeId: "",
          location: "",
          latitude: "",
          longitude: "",
          status: "light",
          severity: 1,
          estimatedDelay: 0,
          description: "",
          cause: "other",
          priority: "medium",
          affectedBuses: []
        });

        setIsAddDialogOpen(false);
        fetchTrafficReports();
      } else {
        throw new Error(response.message || 'Failed to create traffic report');
      }
    } catch (error: any) {
      console.error('Error creating traffic report:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create traffic report",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  // Resolve traffic report
  const handleResolveReport = async (reportId: string) => {
    if (!window.confirm('Are you sure you want to resolve this traffic report?')) {
      return;
    }

    try {
      setIsLoading(true);
      
      const response = await ApiConfig.resolveTrafficReport(reportId, "Resolved by operator");
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Traffic report resolved successfully",
        });
        fetchTrafficReports();
      } else {
        throw new Error(response.message || 'Failed to resolve traffic report');
      }
    } catch (error: any) {
      console.error('Error resolving traffic report:', error);
      
      // Handle specific error types
      let errorMessage = "Failed to resolve traffic report";
      
      if (error.message?.includes('already resolved')) {
        errorMessage = "This traffic report has already been resolved";
      } else if (error.message?.includes('not found')) {
        errorMessage = "Traffic report not found";
      } else if (error.message?.includes('Access denied') || error.message?.includes('Forbidden')) {
        errorMessage = "You don't have permission to resolve this traffic report";
      } else if (error.message?.includes('Token is not valid')) {
        errorMessage = "Your session has expired. Please login again";
        // Redirect to login after showing the error
        setTimeout(() => {
          window.location.href = '/login';
        }, 2000);
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Get status badge color
  const getStatusBadge = (status: string) => {
    const colors = {
      clear: "bg-green-100 text-green-800",
      light: "bg-yellow-100 text-yellow-800",
      moderate: "bg-orange-100 text-orange-800",
      heavy: "bg-red-100 text-red-800",
      blocked: "bg-red-600 text-white"
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  // Get priority badge color
  const getPriorityBadge = (priority: string) => {
    const colors = {
      low: "bg-blue-100 text-blue-800",
      medium: "bg-yellow-100 text-yellow-800",
      high: "bg-orange-100 text-orange-800",
      critical: "bg-red-100 text-red-800"
    };
    return colors[priority as keyof typeof colors] || "bg-gray-100 text-gray-800";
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
    fetchTrafficReports();
    fetchRoutes();
    fetchOperatorBuses();
  }, []);

  // Filter reports based on search and filters
  const filteredReports = trafficReports.filter(report => {
    const matchesSearch = 
      report.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      report.route?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || report.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || report.priority === priorityFilter;
    
    const matchesTab = 
      activeTab === "all" ||
      (activeTab === "active" && !report.isResolved) ||
      (activeTab === "resolved" && report.isResolved) ||
      (activeTab === "unverified" && !report.verified);

    return matchesSearch && matchesStatus && matchesPriority && matchesTab;
  });

  if (isLoading) {
    return (
      <DashboardLayout userType="operator">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="operator">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Traffic Management</h1>
            <p className="text-muted-foreground">Monitor and manage traffic reports for your routes</p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={() => fetchTrafficReports()}
              variant="outline"
              size="sm"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Report Traffic
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create Traffic Report</DialogTitle>
                  <DialogDescription>
                    Report traffic conditions to help other operators and passengers
                  </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Route Selection */}
                  <div>
                    <Label htmlFor="route">Route *</Label>
                    <Select
                      value={newReport.routeId}
                      onValueChange={(value) => setNewReport({ ...newReport, routeId: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select route" />
                      </SelectTrigger>
                      <SelectContent>
                        {routes.map((route) => (
                          <SelectItem key={route._id} value={route._id}>
                            {route.routeNumber} - {route.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Location */}
                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      value={newReport.location}
                      onChange={(e) => setNewReport({ ...newReport, location: e.target.value })}
                      placeholder="e.g., Kimisagara Junction"
                    />
                  </div>

                  {/* Coordinates */}
                  <div>
                    <Label htmlFor="latitude">Latitude (optional)</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="0.000001"
                      min="-90"
                      max="90"
                      value={newReport.latitude}
                      onChange={(e) => setNewReport({ ...newReport, latitude: e.target.value })}
                      placeholder="-1.9441 (Kigali)"
                    />
                  </div>

                  <div>
                    <Label htmlFor="longitude">Longitude (optional)</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="0.000001"
                      min="-180"
                      max="180"
                      value={newReport.longitude}
                      onChange={(e) => setNewReport({ ...newReport, longitude: e.target.value })}
                      placeholder="30.0619 (Kigali)"
                    />
                  </div>

                  {/* Traffic Status */}
                  <div>
                    <Label htmlFor="status">Traffic Status *</Label>
                    <Select
                      value={newReport.status}
                      onValueChange={(value: any) => setNewReport({ ...newReport, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="clear">Clear</SelectItem>
                        <SelectItem value="light">Light Traffic</SelectItem>
                        <SelectItem value="moderate">Moderate Traffic</SelectItem>
                        <SelectItem value="heavy">Heavy Traffic</SelectItem>
                        <SelectItem value="blocked">Blocked</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Cause */}
                  <div>
                    <Label htmlFor="cause">Cause *</Label>
                    <Select
                      value={newReport.cause}
                      onValueChange={(value: any) => setNewReport({ ...newReport, cause: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="accident">Accident</SelectItem>
                        <SelectItem value="construction">Construction</SelectItem>
                        <SelectItem value="weather">Weather</SelectItem>
                        <SelectItem value="event">Event</SelectItem>
                        <SelectItem value="breakdown">Breakdown</SelectItem>
                        <SelectItem value="rush_hour">Rush Hour</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Severity */}
                  <div>
                    <Label htmlFor="severity">Severity (1-5)</Label>
                    <Input
                      id="severity"
                      type="number"
                      min="1"
                      max="5"
                      value={newReport.severity}
                      onChange={(e) => setNewReport({ ...newReport, severity: parseInt(e.target.value) || 1 })}
                    />
                  </div>

                  {/* Estimated Delay */}
                  <div>
                    <Label htmlFor="delay">Estimated Delay (minutes)</Label>
                    <Input
                      id="delay"
                      type="number"
                      min="0"
                      value={newReport.estimatedDelay}
                      onChange={(e) => setNewReport({ ...newReport, estimatedDelay: parseInt(e.target.value) || 0 })}
                    />
                  </div>

                  {/* Description */}
                  <div className="md:col-span-2">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      value={newReport.description}
                      onChange={(e) => setNewReport({ ...newReport, description: e.target.value })}
                      placeholder="Provide details about the traffic situation..."
                      rows={3}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      If coordinates are empty, default Kigali coordinates will be used.
                    </p>
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateReport} disabled={isCreating}>
                    {isCreating ? "Creating..." : "Create Report"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by location, description, or route..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="clear">Clear</SelectItem>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="heavy">Heavy</SelectItem>
                    <SelectItem value="blocked">Blocked</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priority</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Traffic Reports Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All Reports</TabsTrigger>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="resolved">Resolved</TabsTrigger>
            <TabsTrigger value="unverified">Unverified</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            <div className="grid gap-4">
              {filteredReports.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No traffic reports found</p>
                  </CardContent>
                </Card>
              ) : (
                filteredReports.map((report) => (
                  <Card key={report._id} className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getCauseIcon(report.cause)}
                          <h3 className="font-semibold">{report.location}</h3>
                          <Badge className={getStatusBadge(report.status)}>
                            {report.status}
                          </Badge>
                          <Badge className={getPriorityBadge(report.priority)}>
                            {report.priority}
                          </Badge>
                          {report.isResolved && (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Resolved
                            </Badge>
                          )}
                        </div>

                        <p className="text-sm text-muted-foreground mb-2">
                          {report.description}
                        </p>

                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            Route: {report.route?.name || 'Unknown'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {report.estimatedDelay}min delay
                          </span>
                          <span>
                            Severity: {report.severity}/5
                          </span>
                          <span>
                            {new Date(report.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedReport(report);
                            setIsViewDialogOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        
                        {!report.isResolved && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleResolveReport(report._id)}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Resolve
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* View Report Dialog */}
        <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Traffic Report Details</DialogTitle>
              <DialogDescription>
                Full details of the traffic report
              </DialogDescription>
            </DialogHeader>

            {selectedReport && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Location</Label>
                    <p className="font-medium">{selectedReport.location}</p>
                  </div>
                  <div>
                    <Label>Route</Label>
                    <p className="font-medium">{selectedReport.route?.name || 'Unknown'}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <Badge className={getStatusBadge(selectedReport.status)}>
                      {selectedReport.status}
                    </Badge>
                  </div>
                  <div>
                    <Label>Priority</Label>
                    <Badge className={getPriorityBadge(selectedReport.priority)}>
                      {selectedReport.priority}
                    </Badge>
                  </div>
                  <div>
                    <Label>Cause</Label>
                    <p className="font-medium flex items-center gap-2">
                      {getCauseIcon(selectedReport.cause)}
                      {selectedReport.cause}
                    </p>
                  </div>
                  <div>
                    <Label>Severity</Label>
                    <p className="font-medium">{selectedReport.severity}/5</p>
                  </div>
                  <div>
                    <Label>Estimated Delay</Label>
                    <p className="font-medium">{selectedReport.estimatedDelay} minutes</p>
                  </div>
                  <div>
                    <Label>Reported By</Label>
                    <p className="font-medium">
                      {selectedReport.reportedBy.name || selectedReport.reportedBy.userType}
                    </p>
                  </div>
                </div>

                <div>
                  <Label>Description</Label>
                  <p className="mt-1 text-sm bg-gray-50 p-3 rounded-md">
                    {selectedReport.description}
                  </p>
                </div>

                {selectedReport.coordinates && (
                  <div>
                    <Label>Coordinates</Label>
                    <p className="font-medium">
                      {selectedReport.coordinates.latitude}, {selectedReport.coordinates.longitude}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div>
                    <Label>Created</Label>
                    <p>{new Date(selectedReport.createdAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <Label>Last Updated</Label>
                    <p>{new Date(selectedReport.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsViewDialogOpen(false)}>
                Close
              </Button>
              {selectedReport && !selectedReport.isResolved && (
                <Button 
                  onClick={() => {
                    handleResolveReport(selectedReport._id);
                    setIsViewDialogOpen(false);
                  }}
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Resolve Report
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default TrafficManagement;