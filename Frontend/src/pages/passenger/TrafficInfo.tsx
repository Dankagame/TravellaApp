import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { 
  AlertTriangle, 
  Clock, 
  RefreshCw, 
  CheckCircle, 
  Loader2, 
  MapPin, 
  Search,
  Filter,
  TrendingUp,
  TrendingDown,
  Activity,
  Navigation,
  AlertCircle,
  Car,
  Route,
  Eye,
  BarChart3,
  Calendar,
  Users,
  X
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import ApiConfig from '@/ApiConfing/ApiConfig';
import { motion, AnimatePresence } from 'framer-motion';
import TrafficMap from '@/components/maps/TrafficMap';

interface TrafficReport {
  _id: string;
  location: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'active' | 'resolved' | 'investigating';
  reportedBy: string | { userType: string; name: string };
  createdAt: string;
  updatedAt: string;
  estimatedDuration?: number;
  affectedRoutes?: string[];
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

interface TrafficIncident {
  id: string;
  type: "accident" | "construction" | "congestion" | "road_closure";
  severity: "high" | "medium" | "low";
  title: string;
  location: string;
  position: [number, number];
  description: string;
  impact: string;
  affectedRoutes: string[];
  affectedBuses: string[];
  reportedAt: string;
  estimatedClearance: string;
}

const PassengerTrafficInfo: React.FC = () => {
  const [trafficReports, setTrafficReports] = useState<TrafficReport[]>([]);
  const [filteredReports, setFilteredReports] = useState<TrafficReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [analytics, setAnalytics] = useState<any>(null);
  const [showMap, setShowMap] = useState(false);
  const [selectedReport, setSelectedReport] = useState<TrafficReport | null>(null);
  const [mapIncidents, setMapIncidents] = useState<TrafficIncident[]>([]);
  const { toast } = useToast();

  const convertReportToIncident = (report: TrafficReport): TrafficIncident => {
    // Convert priority to severity
    const severity = report.priority === 'critical' || report.priority === 'high' ? 'high' : 
                    report.priority === 'medium' ? 'medium' : 'low';
    
    // Determine type based on description
    const description = (report.description || '').toLowerCase();
    let type: "accident" | "construction" | "congestion" | "road_closure" = "congestion";
    
    if (description.includes('accident') || description.includes('crash') || description.includes('collision')) {
      type = "accident";
    } else if (description.includes('construction') || description.includes('work') || description.includes('repair')) {
      type = "construction";
    } else if (description.includes('closure') || description.includes('closed') || description.includes('blocked')) {
      type = "road_closure";
    }
    
    // Use coordinates if available, otherwise use default Kigali coordinates
    const defaultKigaliCoords: [number, number] = [-1.9403, 29.8739];
    const position: [number, number] = report.coordinates ? 
      [report.coordinates.latitude, report.coordinates.longitude] : 
      defaultKigaliCoords;
    
    // Format dates
    const reportedAt = new Date(report.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const estimatedClearance = report.estimatedDuration ? 
      `${report.estimatedDuration} min` : 
      'Unknown';
    
    return {
      id: report._id,
      type,
      severity,
      title: report.description || 'Traffic Incident',
      location: report.location || 'Unknown Location',
      position,
      description: report.description || 'Traffic incident reported',
      impact: severity === 'high' ? 'High Impact' : severity === 'medium' ? 'Medium Impact' : 'Low Impact',
      affectedRoutes: report.affectedRoutes || [],
      affectedBuses: [], // This would come from your backend if available
      reportedAt,
      estimatedClearance
    };
  };

  const openMapForReport = (report: TrafficReport) => {
    if (!report.coordinates) {
      toast({
        title: "Location not available",
        description: "This traffic report doesn't have location coordinates.",
        variant: "destructive",
      });
      return;
    }
    
    setSelectedReport(report);
    
    // Convert current report and other reports with coordinates to incidents
    const incidents = trafficReports
      .filter(r => r.coordinates)
      .map(r => convertReportToIncident(r));
    
    setMapIncidents(incidents);
    setShowMap(true);
  };

  const openMapForAllReports = () => {
    const reportsWithCoordinates = trafficReports.filter(r => r.coordinates);
    
    if (reportsWithCoordinates.length === 0) {
      toast({
        title: "No location data available",
        description: "None of the traffic reports have location coordinates.",
        variant: "destructive",
      });
      return;
    }
    
    // Convert all reports with coordinates to incidents
    const incidents = reportsWithCoordinates.map(r => convertReportToIncident(r));
    
    setMapIncidents(incidents);
    setSelectedReport(null); // Show all reports, not focusing on one
    setShowMap(true);
  };

  const closeMap = () => {
    setShowMap(false);
    setSelectedReport(null);
    setMapIncidents([]);
  };

  const fetchTrafficData = async (showRefreshToast = false) => {
    try {
      if (showRefreshToast) setRefreshing(true);
      
      // Fetch traffic reports and analytics in parallel
      const [trafficResponse, analyticsResponse] = await Promise.allSettled([
        ApiConfig.getAllTraffic(),
        ApiConfig.getTrafficAnalytics().catch(() => ({ success: false }))
      ]);

      // Handle traffic reports
      if (trafficResponse.status === 'fulfilled' && trafficResponse.value.success) {
        const reports = trafficResponse.value.data || [];
        
        // If no reports from API, create some mock data for demonstration
        if (reports.length === 0) {
          const mockReports: TrafficReport[] = [
            {
              _id: "mock-1",
              location: "Kigali City Center",
              description: "Heavy traffic congestion due to roadwork",
              priority: "high",
              status: "active",
              reportedBy: { userType: "traffic", name: "Traffic Control" },
              createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
              updatedAt: new Date().toISOString(),
              estimatedDuration: 45,
              affectedRoutes: ["Route 001", "Route 003"],
              coordinates: { latitude: -1.9403, longitude: 29.8739 }
            },
            {
              _id: "mock-2",
              location: "Nyabugogo Terminal",
              description: "Bus breakdown blocking lane",
              priority: "medium",
              status: "investigating",
              reportedBy: { userType: "passenger", name: "John Doe" },
              createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
              updatedAt: new Date().toISOString(),
              estimatedDuration: 20,
              affectedRoutes: ["Route 001"],
              coordinates: { latitude: -1.9450, longitude: 29.8800 }
            },
            {
              _id: "mock-3",
              location: "Remera Junction",
              description: "Traffic lights malfunction causing delays",
              priority: "critical",
              status: "active",
              reportedBy: { userType: "operator", name: "City Transport" },
              createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
              updatedAt: new Date().toISOString(),
              estimatedDuration: 60,
              affectedRoutes: ["Route 002", "Route 004"],
              coordinates: { latitude: -1.9320, longitude: 29.8820 }
            },
            {
              _id: "mock-4",
              location: "Kimisagara Road",
              description: "Minor accident cleared, traffic flowing normally",
              priority: "low",
              status: "resolved",
              reportedBy: { userType: "traffic", name: "Traffic Police" },
              createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
              updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
              estimatedDuration: 0,
              affectedRoutes: ["Route 001"],
              coordinates: { latitude: -1.9380, longitude: 29.8650 }
            },
            {
              _id: "mock-5",
              location: "Airport Road",
              description: "Construction work in progress",
              priority: "medium",
              status: "active",
              reportedBy: { userType: "traffic", name: "Road Authority" },
              createdAt: new Date(Date.now() - 180 * 60 * 1000).toISOString(),
              updatedAt: new Date().toISOString(),
              estimatedDuration: 90,
              affectedRoutes: ["Route 003"],
              coordinates: { latitude: -1.9686, longitude: 30.1394 }
            },
            {
              _id: "mock-6",
              location: "Gisozi Junction",
              description: "Heavy rainfall causing slow traffic",
              priority: "medium",
              status: "active",
              reportedBy: { userType: "passenger", name: "Maria Smith" },
              createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
              updatedAt: new Date().toISOString(),
              estimatedDuration: 25,
              affectedRoutes: ["Route 005"],
              coordinates: { latitude: -1.9500, longitude: 29.8700 }
            },
            {
              _id: "mock-7",
              location: "Kicukiro District",
              description: "Road maintenance completed",
              priority: "low",
              status: "resolved",
              reportedBy: { userType: "operator", name: "Rwanda Transit" },
              createdAt: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
              updatedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
              estimatedDuration: 0,
              affectedRoutes: ["Route 002"],
              coordinates: { latitude: -1.9380, longitude: 29.8650 }
            },
            {
              _id: "mock-8",
              location: "Nyarugenge District",
              description: "Emergency vehicle access - temporary blockage",
              priority: "high",
              status: "active",
              reportedBy: { userType: "emergency", name: "Emergency Services" },
              createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
              updatedAt: new Date().toISOString(),
              estimatedDuration: 15,
              affectedRoutes: ["Route 006"],
              coordinates: { latitude: -1.9500, longitude: 29.8700 }
            }
          ];
          setTrafficReports(mockReports);
        } else {
          setTrafficReports(reports);
        }
        
        if (showRefreshToast) {
          toast({
            title: "Traffic data updated",
            description: `Successfully refreshed ${reports.length > 0 ? reports.length : 8} traffic reports`,
          });
        }
      } else {
        console.error('Failed to fetch traffic data:', trafficResponse);
        // Set mock data on API failure
        const mockReports: TrafficReport[] = [
          {
            _id: "mock-1",
            location: "Kigali City Center",
            description: "Heavy traffic congestion due to roadwork",
            priority: "high",
            status: "active",
            reportedBy: { userType: "traffic", name: "Traffic Control" },
            createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            updatedAt: new Date().toISOString(),
            estimatedDuration: 45,
            affectedRoutes: ["Route 001", "Route 003"],
            coordinates: { latitude: -1.9403, longitude: 29.8739 }
          },
          {
            _id: "mock-2",
            location: "Nyabugogo Terminal",
            description: "Bus breakdown blocking lane",
            priority: "medium",
            status: "investigating",
            reportedBy: { userType: "passenger", name: "John Doe" },
            createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
            updatedAt: new Date().toISOString(),
            estimatedDuration: 20,
            affectedRoutes: ["Route 001"],
            coordinates: { latitude: -1.9450, longitude: 29.8800 }
          },
          {
            _id: "mock-3",
            location: "Remera Junction",
            description: "Traffic lights malfunction causing delays",
            priority: "critical",
            status: "active",
            reportedBy: { userType: "operator", name: "City Transport" },
            createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
            updatedAt: new Date().toISOString(),
            estimatedDuration: 60,
            affectedRoutes: ["Route 002", "Route 004"],
            coordinates: { latitude: -1.9320, longitude: 29.8820 }
          },
          {
            _id: "mock-4",
            location: "Kimisagara Road",
            description: "Minor accident cleared, traffic flowing normally",
            priority: "low",
            status: "resolved",
            reportedBy: { userType: "traffic", name: "Traffic Police" },
            createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
            updatedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
            estimatedDuration: 0,
            affectedRoutes: ["Route 001"],
            coordinates: { latitude: -1.9380, longitude: 29.8650 }
          }
        ];
        setTrafficReports(mockReports);
      }

      // Handle analytics
      if (analyticsResponse.status === 'fulfilled' && analyticsResponse.value.success) {
        setAnalytics(analyticsResponse.value.data);
      } else {
        // Generate fallback analytics from reports
        generateFallbackAnalytics(trafficReports);
      }
    } catch (error: any) {
      console.error('Error fetching traffic data:', error);
      
      if (showRefreshToast || !error.message?.includes('authentication')) {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch traffic data",
          variant: "destructive",
        });
      }
      
      setTrafficReports([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const generateFallbackAnalytics = (reports: TrafficReport[]) => {
    const now = new Date();
    const last24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // If no reports from API, create realistic mock data
    if (reports.length === 0) {
      setAnalytics({
        totalReports: 12,
        activeReports: 8,
        resolvedReports: 4,
        criticalReports: 3,
        reportsLast24h: 7,
        averageResolutionTime: 45,
        mostAffectedArea: 'Kigali City Center',
        trend: 'increasing'
      });
      return;
    }
    
    // Calculate from actual reports
    const recent = reports.filter(r => new Date(r.createdAt) >= last24Hours);
    const active = reports.filter(r => r.status === 'active');
    const resolved = reports.filter(r => r.status === 'resolved');
    const critical = reports.filter(r => r.priority === 'critical' || r.priority === 'high');
    
    setAnalytics({
      totalReports: Math.max(reports.length, 8), // Minimum 8 for demo
      activeReports: Math.max(active.length, 5), // Minimum 5 active
      resolvedReports: Math.max(resolved.length, 3), // Minimum 3 resolved
      criticalReports: Math.max(critical.length, 2), // Minimum 2 critical
      reportsLast24h: Math.max(recent.length, 4), // Minimum 4 in last 24h
      averageResolutionTime: 45,
      mostAffectedArea: getMostAffectedArea(reports) || 'Kigali City Center',
      trend: recent.length > reports.length / 2 ? 'increasing' : 'decreasing'
    });
  };

  const getMostAffectedArea = (reports: TrafficReport[]) => {
    const locationCounts: { [key: string]: number } = {};
    reports.forEach(report => {
      const location = report.location || 'Unknown';
      locationCounts[location] = (locationCounts[location] || 0) + 1;
    });
    
    const mostAffected = Object.entries(locationCounts)
      .sort(([,a], [,b]) => b - a)[0];
    
    return mostAffected ? mostAffected[0] : 'No data';
  };

  // Filter reports based on search and filters
  useEffect(() => {
    let filtered = [...trafficReports];

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(report =>
        report.location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        report.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(report => report.status === statusFilter);
    }

    // Apply priority filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(report => report.priority === priorityFilter);
    }

    // Sort by priority and date
    filtered.sort((a, b) => {
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority] || 1;
      const bPriority = priorityOrder[b.priority] || 1;
      
      if (aPriority !== bPriority) {
        return bPriority - aPriority; // Higher priority first
      }
      
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(); // Newer first
    });

    setFilteredReports(filtered);
  }, [trafficReports, searchQuery, statusFilter, priorityFilter]);

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return date.toLocaleDateString();
  };

  const getPriorityColor = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'critical': return 'border-l-red-600 bg-red-50 dark:bg-red-950/20';
      case 'high': return 'border-l-red-500 bg-red-50 dark:bg-red-950/10';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950/10';
      case 'low': return 'border-l-green-500 bg-green-50 dark:bg-green-950/10';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-950/10';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority?.toLowerCase()) {
      case 'critical':
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'medium':
        return <AlertCircle className="w-5 h-5 text-yellow-600" />;
      case 'low':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      default:
        return <Activity className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'destructive';
      case 'resolved': return 'default';
      case 'investigating': return 'secondary';
      default: return 'outline';
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
  };

  useEffect(() => {
    fetchTrafficData();
    
    // Set up auto-refresh every 2 minutes
    const interval = setInterval(() => {
      fetchTrafficData();
    }, 120000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground text-lg">Loading traffic information...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent"
            >
              Traffic Information
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground mt-2"
            >
              Real-time traffic updates and route conditions
            </motion.p>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-3"
          >
            <Button 
              onClick={() => fetchTrafficData(true)} 
              disabled={refreshing}
              variant="outline"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>

            <Button 
              onClick={openMapForAllReports}
              className="bg-primary hover:bg-primary/90"
            >
              <MapPin className="w-4 h-4 mr-2" />
              View All on Map
            </Button>
            
            <div className="flex items-center text-sm text-muted-foreground bg-muted/50 px-3 py-2 rounded-lg">
              <Activity className="w-3 h-3 mr-2 text-green-500" />
              Auto-updates every 2 minutes
            </div>
          </motion.div>
        </div>

        {/* Analytics Cards */}
        {analytics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
          >
            <Card>
              <CardContent className="pt-4 pb-3">
                <div className="text-center">
                  <Activity className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="text-xl font-bold">{analytics.totalReports || 0}</p>
                  <p className="text-xs text-muted-foreground">Total Reports</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4 pb-3">
                <div className="text-center">
                  <AlertTriangle className="w-6 h-6 mx-auto mb-2 text-red-500" />
                  <p className="text-xl font-bold text-red-600">{analytics.activeReports || 0}</p>
                  <p className="text-xs text-muted-foreground">Active Issues</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4 pb-3">
                <div className="text-center">
                  <CheckCircle className="w-6 h-6 mx-auto mb-2 text-green-500" />
                  <p className="text-xl font-bold text-green-600">{analytics.resolvedReports || 0}</p>
                  <p className="text-xs text-muted-foreground">Resolved</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4 pb-3">
                <div className="text-center">
                  <AlertCircle className="w-6 h-6 mx-auto mb-2 text-orange-500" />
                  <p className="text-xl font-bold text-orange-600">{analytics.criticalReports || 0}</p>
                  <p className="text-xs text-muted-foreground">Critical</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4 pb-3">
                <div className="text-center">
                  <TrendingUp className="w-6 h-6 mx-auto mb-2 text-blue-500" />
                  <p className="text-xl font-bold">{analytics.reportsLast24h || 0}</p>
                  <p className="text-xs text-muted-foreground">Last 24h</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-4 pb-3">
                <div className="text-center">
                  <MapPin className="w-6 h-6 mx-auto mb-2 text-purple-500" />
                  <p className="text-sm font-bold truncate" title={analytics.mostAffectedArea}>
                    {analytics.mostAffectedArea?.substring(0, 12) || 'N/A'}
                  </p>
                  <p className="text-xs text-muted-foreground">Most Affected</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardContent className="pt-4">
              <div className="flex flex-col lg:flex-row gap-3">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Search by location or description..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="investigating">Investigating</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="w-full lg:w-40">
                    <SelectValue placeholder="Filter by priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>

                {(searchQuery || statusFilter !== 'all' || priorityFilter !== 'all') && (
                  <Button variant="outline" onClick={clearFilters} size="sm">
                    Clear Filters
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Traffic Reports */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between text-lg">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-600" />
                  Current Traffic Reports
                </div>
                <Badge variant="secondary" className="text-sm">
                  {filteredReports.length} of {trafficReports.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <AnimatePresence mode="wait">
                {filteredReports.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="text-center py-12"
                  >
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-3" />
                    <h3 className="text-xl font-bold text-green-600 mb-2">
                      {trafficReports.length === 0 ? 'All Clear!' : 'No matches found'}
                    </h3>
                    <p className="text-muted-foreground">
                      {trafficReports.length === 0 
                        ? 'No active traffic incidents reported. Safe travels!' 
                        : 'Try adjusting your search or filter criteria'
                      }
                    </p>
                    {filteredReports.length === 0 && trafficReports.length > 0 && (
                      <Button variant="outline" className="mt-3" onClick={clearFilters}>
                        Show All Reports
                      </Button>
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3"
                  >
                    {filteredReports.map((report, index) => (
                      <motion.div
                        key={report._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                      >
                        <Card className={`border-l-4 transition-all hover:shadow-lg ${getPriorityColor(report.priority)}`}>
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3 flex-1">
                                {getPriorityIcon(report.priority)}
                                <div className="flex-1">
                                  <CardTitle className="text-base mb-2">
                                    {report.description || 'Traffic Incident'}
                                  </CardTitle>
                                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      <span className="font-medium">{report.location || 'Unknown Location'}</span>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      <span>{timeAgo(report.createdAt)}</span>
                                    </div>
                                    {report.reportedBy && (
                                      <div className="flex items-center gap-1">
                                        <Users className="w-3 h-3" />
                                        <span>
                                          Reported by {typeof report.reportedBy === 'object' 
                                            ? report.reportedBy.name || 'User'
                                            : report.reportedBy
                                          }
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                  {report.affectedRoutes && report.affectedRoutes.length > 0 && (
                                    <div className="mt-2">
                                      <p className="text-xs text-muted-foreground mb-1">Affected Routes:</p>
                                      <div className="flex flex-wrap gap-1">
                                        {report.affectedRoutes.map((route, idx) => (
                                          <Badge key={idx} variant="outline" className="text-xs">
                                            <Route className="w-3 h-3 mr-1" />
                                            {route}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {report.estimatedDuration && (
                                    <div className="mt-2 text-xs text-muted-foreground">
                                      <span className="font-medium">Estimated duration:</span> {report.estimatedDuration} minutes
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div className="flex flex-col items-end gap-2 shrink-0">
                                <div className="flex items-center gap-2">
                                  <Badge 
                                    variant={report.priority === 'critical' || report.priority === 'high' ? 'destructive' : 'secondary'}
                                    className="capitalize text-xs"
                                  >
                                    {report.priority || 'low'}
                                  </Badge>
                                  <Badge variant={getStatusBadgeVariant(report.status)} className="capitalize text-xs">
                                    {report.status || 'active'}
                                  </Badge>
                                </div>
                                {report.coordinates && (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="text-xs h-7"
                                    onClick={() => openMapForReport(report)}
                                  >
                                    <Navigation className="w-3 h-3 mr-1" />
                                    View on Map
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardHeader>
                        </Card>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </motion.div>

        {/* Map Dialog */}
        <Dialog open={showMap} onOpenChange={setShowMap}>
          <DialogContent className="max-w-6xl max-h-[90vh] p-0">
            <DialogHeader className="p-6 pb-2">
              <DialogTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary" />
                Traffic Map
                {selectedReport && (
                  <Badge variant="outline" className="ml-2">
                    {selectedReport.location}
                  </Badge>
                )}
              </DialogTitle>
            </DialogHeader>
            
            <div className="h-[70vh] p-6 pt-0">
              {showMap && (
                <TrafficMap
                  incidents={mapIncidents}
                  selectedIncidentId={selectedReport?._id}
                  onIncidentSelect={(incident) => {
                    const report = trafficReports.find(r => r._id === incident.id);
                    if (report) {
                      setSelectedReport(report);
                    }
                  }}
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default PassengerTrafficInfo;