import { useState, useEffect, useCallback } from 'react';
import ApiConfig from '@/ApiConfing/ApiConfig';

interface DashboardData {
  buses: any[];
  transactions: any[];
  analytics: any;
  revenueSummary: any;
  trafficReports: any[];
  loading: boolean;
  error: string | null;
  lastUpdated: Date | null;
}

interface DashboardStats {
  activeBuses: number;
  totalRoutes: number;
  todayPassengers: number;
  todayRevenue: number;
  busesInMaintenance: number;
  monthlyRevenue: number;
}

export const useDashboard = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    buses: [],
    transactions: [],
    analytics: null,
    revenueSummary: null,
    trafficReports: [],
    loading: true,
    error: null,
    lastUpdated: null
  });

  // Fetch dashboard data
  const fetchDashboardData = useCallback(async () => {
    setDashboardData(prev => ({ ...prev, loading: true, error: null }));

    try {
      const [
        busesResponse,
        transactionsResponse,
        analyticsResponse,
        revenueResponse,
        trafficResponse
      ] = await Promise.allSettled([
        ApiConfig.getMyBuses(),
        ApiConfig.getAllTransactionsForOperator({ limit: 20, page: 1 }),
        ApiConfig.getOperatorTransactionAnalytics({ period: 'week' }),
        ApiConfig.getOperatorRevenueSummary(),
        ApiConfig.getAllTraffic({ limit: 10, isResolved: false })
      ]);

      const newData: Partial<DashboardData> = {
        buses: busesResponse.status === 'fulfilled' ? (busesResponse.value?.data || []) : [],
        transactions: transactionsResponse.status === 'fulfilled' ? 
          (transactionsResponse.value?.data?.transactions || []) : [],
        analytics: analyticsResponse.status === 'fulfilled' ? analyticsResponse.value?.data : null,
        revenueSummary: revenueResponse.status === 'fulfilled' ? revenueResponse.value?.data : null,
        trafficReports: trafficResponse.status === 'fulfilled' ? (trafficResponse.value?.data || []) : [],
        loading: false,
        lastUpdated: new Date()
      };

      // Check for any errors
      const errors = [busesResponse, transactionsResponse, analyticsResponse, revenueResponse, trafficResponse]
        .filter(result => result.status === 'rejected')
        .map(result => result.reason?.message || 'Unknown error');

      if (errors.length > 0) {
        console.warn('Some dashboard data failed to load:', errors);
        newData.error = `Failed to load some data: ${errors.join(', ')}`;
      }

      setDashboardData(prev => ({ ...prev, ...newData }));
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      setDashboardData(prev => ({
        ...prev,
        loading: false,
        error: error.message || 'Failed to load dashboard data'
      }));
    }
  }, []);

  // Calculate dashboard statistics
  const calculateStats = useCallback((): DashboardStats => {
    const { buses, revenueSummary } = dashboardData;

    // Bus statistics
    const activeBuses = buses.filter(bus => bus.status === 'active').length;
    const busesInMaintenance = buses.filter(bus => bus.status === 'maintenance').length;
    
    // Unique routes
    const routeIds = new Set(buses.map(bus => bus.routeId).filter(Boolean));
    const totalRoutes = routeIds.size;

    // Revenue and passenger statistics
    const todayRevenue = revenueSummary?.today?.total || 0;
    const monthlyRevenue = revenueSummary?.month?.total || 0;
    const todayPassengers = revenueSummary?.today?.count || 0;

    return {
      activeBuses,
      totalRoutes,
      todayPassengers,
      todayRevenue,
      busesInMaintenance,
      monthlyRevenue
    };
  }, [dashboardData]);

  // Prepare chart data for weekly revenue
  const prepareRevenueChartData = useCallback(() => {
    if (!dashboardData.analytics?.dailyRevenue) return [];

    return dashboardData.analytics.dailyRevenue.map((item: any) => ({
      day: new Date(item._id).toLocaleDateString('en', { weekday: 'short' }),
      revenue: item.revenue,
      trips: item.tripCount
    })).slice(-7); // Last 7 days
  }, [dashboardData.analytics]);

  // Prepare bus performance data
  const prepareBusPerformanceData = useCallback(() => {
    if (!dashboardData.analytics?.busRevenue) return [];

    return dashboardData.analytics.busRevenue.slice(0, 5).map((item: any) => ({
      name: item.busNumber,
      revenue: item.revenue,
      trips: item.tripCount
    }));
  }, [dashboardData.analytics]);

  // Prepare route distribution data
  const prepareRouteDistributionData = useCallback(() => {
    if (!dashboardData.analytics?.routeRevenue) return [];

    const colors = ['#0D9488', '#06B6D4', '#8B5CF6', '#F59E0B', '#EF4444'];
    
    return dashboardData.analytics.routeRevenue.slice(0, 5).map((item: any, index: number) => ({
      name: item.routeName || `Route ${item.routeNumber}`,
      value: item.revenue,
      fill: colors[index % colors.length],
      trips: item.tripCount
    }));
  }, [dashboardData.analytics]);

  // Get recent alerts from traffic and bus data
  const getRecentAlerts = useCallback(() => {
    const alerts: any[] = [];

    // Add maintenance buses as alerts
    dashboardData.buses.forEach(bus => {
      if (bus.status === 'maintenance') {
        alerts.push({
          type: 'warning',
          message: `Bus ${bus.busNumber} is under maintenance`,
          time: 'Recently',
          severity: 'medium'
        });
      }
    });

    // Add traffic alerts
    dashboardData.trafficReports.slice(0, 3).forEach(report => {
      alerts.push({
        type: report.severity > 2 ? 'error' : 'info',
        message: `Traffic ${report.status} on ${report.location}`,
        time: new Date(report.createdAt).toLocaleString(),
        severity: report.severity > 2 ? 'high' : 'low'
      });
    });

    return alerts.slice(0, 5); // Limit to 5 most recent
  }, [dashboardData.buses, dashboardData.trafficReports]);

  // Auto-refresh data every 30 seconds
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, [fetchDashboardData]);

  return {
    dashboardData,
    fetchDashboardData,
    calculateStats,
    prepareRevenueChartData,
    prepareBusPerformanceData,
    prepareRouteDistributionData,
    getRecentAlerts
  };
};