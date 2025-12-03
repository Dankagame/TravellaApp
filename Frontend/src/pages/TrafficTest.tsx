import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { 
  AlertTriangle, 
  Check, 
  Clock, 
  MapPin, 
  Plus,
  RefreshCw
} from 'lucide-react';
import ApiConfig from '@/ApiConfing/ApiConfig';

type SeverityType = 'low' | 'medium' | 'high';

interface TrafficReport {
  _id: string;
  routeId: string;
  severity: SeverityType;
  description: string;
  location: {
    coordinates: [number, number];
  };
  status: 'active' | 'resolved' | 'unverified';
  reportedBy: string;
  createdAt: string;
  resolvedAt?: string;
}

const TrafficTest: React.FC = () => {
  const [reports, setReports] = useState<TrafficReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [newReport, setNewReport] = useState<{
    routeId: string;
    severity: SeverityType;
    description: string;
    latitude: string;
    longitude: string;
  }>({
    routeId: '',
    severity: 'medium',
    description: '',
    latitude: '',
    longitude: ''
  });

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await ApiConfig.getAllTraffic();
      setReports(response.data || []);
      setMessage(`Loaded ${response.data?.length || 0} traffic reports`);
    } catch (error) {
      setMessage('Error fetching reports: ' + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const createReport = async () => {
    try {
      if (!newReport.routeId || !newReport.description || !newReport.latitude || !newReport.longitude) {
        setMessage('Please fill all fields');
        return;
      }

      const reportData = {
        routeId: newReport.routeId,
        severity: newReport.severity,
        description: newReport.description,
        location: {
          coordinates: [parseFloat(newReport.longitude), parseFloat(newReport.latitude)]
        }
      };

      await ApiConfig.createTrafficReport(reportData);
      setMessage('Traffic report created successfully!');
      setNewReport({
        routeId: '',
        severity: 'medium',
        description: '',
        latitude: '',
        longitude: ''
      });
      fetchReports();
    } catch (error) {
      setMessage('Error creating report: ' + (error as Error).message);
    }
  };

  const resolveReport = async (reportId: string) => {
    try {
      await ApiConfig.resolveTrafficReport(reportId);
      setMessage('Traffic report resolved successfully!');
      fetchReports();
    } catch (error) {
      setMessage('Error resolving report: ' + (error as Error).message);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': return <Check className="h-4 w-4" />;
      case 'active': return <AlertTriangle className="h-4 w-4" />;
      case 'unverified': return <Clock className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Traffic API Test</h1>
        <Button onClick={fetchReports} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {message && (
        <Alert>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* Create New Report */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Plus className="h-5 w-5 mr-2" />
            Create Traffic Report
          </CardTitle>
          <CardDescription>Test the traffic report creation API</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="routeId">Route ID</Label>
              <Input
                id="routeId"
                placeholder="Enter route ID (e.g., route123)"
                value={newReport.routeId}
                onChange={(e) => setNewReport(prev => ({ ...prev, routeId: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="severity">Severity</Label>
              <Select 
                value={newReport.severity} 
                onValueChange={(value: SeverityType) => 
                  setNewReport(prev => ({ ...prev, severity: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                id="latitude"
                type="number"
                step="0.000001"
                placeholder="e.g., 40.7128"
                value={newReport.latitude}
                onChange={(e) => setNewReport(prev => ({ ...prev, latitude: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                id="longitude"
                type="number"
                step="0.000001"
                placeholder="e.g., -74.0060"
                value={newReport.longitude}
                onChange={(e) => setNewReport(prev => ({ ...prev, longitude: e.target.value }))}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the traffic situation..."
              value={newReport.description}
              onChange={(e) => setNewReport(prev => ({ ...prev, description: e.target.value }))}
            />
          </div>

          <Button onClick={createReport} className="w-full">
            Create Traffic Report
          </Button>
        </CardContent>
      </Card>

      {/* Reports List */}
      <Card>
        <CardHeader>
          <CardTitle>Traffic Reports ({reports.length})</CardTitle>
          <CardDescription>Current traffic reports in the system</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p>Loading traffic reports...</p>
            </div>
          ) : reports.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <AlertTriangle className="h-8 w-8 mx-auto mb-4" />
              <p>No traffic reports found</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reports.map((report) => (
                <Card key={report._id} className="border-l-4 border-l-orange-500">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center space-x-2">
                        {getStatusIcon(report.status)}
                        <Badge variant={getSeverityColor(report.severity)}>
                          {report.severity.toUpperCase()}
                        </Badge>
                        <Badge variant="outline">{report.status}</Badge>
                      </div>
                      {report.status === 'active' && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => resolveReport(report._id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Resolve
                        </Button>
                      )}
                    </div>
                    
                    <h3 className="font-semibold mb-2">{report.description}</h3>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        Route: {report.routeId}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(report.createdAt).toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="text-sm text-gray-600">
                      Location: {report.location.coordinates[1].toFixed(6)}, {report.location.coordinates[0].toFixed(6)}
                    </div>
                    
                    {report.resolvedAt && (
                      <div className="text-sm text-green-600 mt-2">
                        Resolved: {new Date(report.resolvedAt).toLocaleString()}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TrafficTest;