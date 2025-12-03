import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, RefreshCw, CheckCircle, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Navbar from '@/components/layout/Navbar';
import ApiConfig from '@/ApiConfing/ApiConfig';

const TrafficInfo: React.FC = () => {
  const [trafficReports, setTrafficReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  const fetchTrafficData = async (showRefreshToast = false) => {
    try {
      if (showRefreshToast) setRefreshing(true);
      
      const trafficResponse = await ApiConfig.getAllTraffic();

      if (trafficResponse.success) {
        setTrafficReports(trafficResponse.data || []);
        
        if (showRefreshToast) {
          toast({
            title: "Traffic data updated",
            description: "Successfully refreshed traffic information",
          });
        }
      } else {
        throw new Error(trafficResponse.message || 'Failed to fetch traffic data');
      }
    } catch (error: any) {
      console.error('Error fetching traffic data:', error);
      
      // Only show toast for refresh attempts or if it's not an auth error
      if (showRefreshToast || !error.message?.includes('authentication')) {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch traffic data",
          variant: "destructive",
        });
      }
      
      // Set empty array if there's an error
      setTrafficReports([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    return date.toLocaleDateString();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity?.toLowerCase()) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-green-500 bg-green-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  useEffect(() => {
    fetchTrafficData();
  }, []);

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
          <div className="text-center mb-12">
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
          </div>

          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-xl">
                <AlertTriangle className="w-6 h-6 text-orange-600" />
                Current Traffic Alerts ({trafficReports.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trafficReports.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-green-600 mb-2">All Clear!</h3>
                    <p className="text-muted-foreground">No active traffic incidents reported</p>
                  </div>
                ) : (
                  trafficReports.map((report) => (
                    <Card 
                      key={report._id}
                      className={`border-l-4 ${getSeverityColor(report.priority || report.severity)}`}
                    >
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-muted-foreground" />
                            <div>
                              <CardTitle className="text-lg">
                                {report.description || 'Traffic Incident'}
                              </CardTitle>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                                <Clock className="w-3 h-3" />
                                {timeAgo(report.createdAt)}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={(report.priority || report.severity) === 'high' ? 'destructive' : 'default'}>
                              {(report.priority || report.severity || 'low').toUpperCase()}
                            </Badge>
                            <Badge variant="outline">
                              {(report.status || 'active').toUpperCase()}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default TrafficInfo;
