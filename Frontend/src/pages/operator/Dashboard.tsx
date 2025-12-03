import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Bus, 
  Route, 
  DollarSign, 
  Users,
  TrendingUp,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  RefreshCw,
  Clock,
  MapPin
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { useDashboard } from "@/hooks/useDashboard";
import { useOperatorProfile } from "@/hooks/useOperatorProfile";

const OperatorDashboard = () => {
  const {
    dashboardData,
    fetchDashboardData,
    calculateStats,
    prepareRevenueChartData,
    prepareBusPerformanceData,
    prepareRouteDistributionData,
    getRecentAlerts
  } = useDashboard();

  const { profile: operatorProfile, loading: profileLoading, error: profileError } = useOperatorProfile();

  const stats = calculateStats();
  const recentAlerts = getRecentAlerts();

  const dynamicStats = [
    { 
      icon: Bus, 
      label: "Active Buses", 
      value: stats.activeBuses.toString(), 
      change: `${dashboardData.buses.length} total`, 
      color: "text-primary" 
    },
    { 
      icon: Route, 
      label: "Routes", 
      value: stats.totalRoutes.toString(), 
      change: `${stats.busesInMaintenance} in maintenance`, 
      color: "text-success" 
    },
    { 
      icon: Users, 
      label: "Passengers Today", 
      value: stats.todayPassengers.toLocaleString(), 
      change: `${dashboardData.transactions.length} transactions`, 
      color: "text-accent" 
    },
    { 
      icon: DollarSign, 
      label: "Revenue Today", 
      value: `RWF ${stats.todayRevenue.toLocaleString()}`, 
      change: `RWF ${stats.monthlyRevenue.toLocaleString()} this month`, 
      color: "text-warning" 
    },
  ];

  if (dashboardData.loading || profileLoading) {
    return (
      <DashboardLayout userType="operator">
        <div className="flex items-center justify-center h-96">
          <div className="flex items-center space-x-2">
            <RefreshCw className="w-6 h-6 animate-spin" />
            <span className="text-lg">
              {profileLoading ? 'Loading operator profile...' : 'Loading dashboard data...'}
            </span>
          </div>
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
            <h1 className="text-2xl md:text-3xl font-bold">
              {operatorProfile ? `${operatorProfile.companyName} Dashboard` : 'Operator Dashboard'}
            </h1>
            <p className="text-muted-foreground">
              {operatorProfile ? `Welcome back, ${operatorProfile.companyName}` : 'Real-time overview of your fleet operations'}
              {dashboardData.lastUpdated && (
                <span className="ml-2 text-xs">
                  • Last updated: {dashboardData.lastUpdated.toLocaleTimeString()}
                </span>
              )}
            </p>
            {operatorProfile && (
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {operatorProfile.address?.city}, {operatorProfile.address?.district}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Member since {new Date(operatorProfile.createdAt).getFullYear()}
                </span>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={fetchDashboardData} 
              disabled={dashboardData.loading}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${dashboardData.loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline" asChild>
              <Link to="/operator/traffic">
                <AlertTriangle className="w-4 h-4 mr-2" />
                Traffic Alerts
              </Link>
            </Button>
            <Button variant="hero" asChild>
              <Link to="/operator/buses">
                <Plus className="w-4 h-4 mr-2" />
                Add Bus
              </Link>
            </Button>
          </div>
        </div>

        {/* Error Banner */}
        {(dashboardData.error || profileError) && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <div className="space-y-1">
                {dashboardData.error && (
                  <p className="text-sm text-destructive">{dashboardData.error}</p>
                )}
                {profileError && (
                  <p className="text-sm text-destructive">Profile: {profileError}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {dynamicStats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card variant="interactive">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className={`w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center ${stat.color}`}>
                      <stat.icon className="w-5 h-5" />
                    </div>
                    <Badge variant="muted" className="text-xs">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {stat.change}
                    </Badge>
                  </div>
                  <div className="mt-4">
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <Card className="lg:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Weekly Revenue</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Total: RWF {stats.monthlyRevenue.toLocaleString()}
                </p>
              </div>
              <Link to="/operator/transactions" className="text-sm text-primary hover:underline flex items-center gap-1">
                View details
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={prepareRevenueChartData()}>
                    <defs>
                      <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#0D9488" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `${value/1000000}M`} />
                    <Tooltip 
                      contentStyle={{ 
                        background: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number) => [`RWF ${value.toLocaleString()}`, "Revenue"]}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="#0D9488" 
                      strokeWidth={2}
                      fillOpacity={1} 
                      fill="url(#revenueGradient)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentAlerts.length > 0 ? (
                  recentAlerts.map((alert, index) => (
                    <div key={index} className="p-3 rounded-lg bg-secondary/50">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className={`w-4 h-4 mt-0.5 ${
                          alert.type === "error" ? "text-destructive" : 
                          alert.type === "warning" ? "text-warning" : "text-primary"
                        }`} />
                        <div>
                          <p className="text-sm font-medium">{alert.message}</p>
                          <p className="text-xs text-muted-foreground">{alert.time}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">No recent alerts</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bus Performance & Route Distribution */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Bus Performance */}
          <Card>
            <CardHeader>
              <CardTitle>Top Performing Buses</CardTitle>
              <p className="text-sm text-muted-foreground">Revenue by bus this week</p>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={prepareBusPerformanceData()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `${value/1000}K`} />
                    <Tooltip 
                      contentStyle={{ 
                        background: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number, name: string) => [
                        `RWF ${value.toLocaleString()}`,
                        name === 'revenue' ? 'Revenue' : 'Trips'
                      ]}
                    />
                    <Bar dataKey="revenue" fill="#0D9488" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Route Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Route Revenue Distribution</CardTitle>
              <p className="text-sm text-muted-foreground">Revenue share by route</p>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={prepareRouteDistributionData()}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: RWF ${value.toLocaleString()}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {prepareRouteDistributionData().map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        background: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number) => [`RWF ${value.toLocaleString()}`, "Revenue"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Fleet */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Fleet Status</CardTitle>
            <Link to="/operator/buses" className="text-sm text-primary hover:underline flex items-center gap-1">
              Manage all
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {dashboardData.buses.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Bus Number</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Type</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Route</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Capacity</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Location</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboardData.buses.slice(0, 10).map((bus) => (
                      <tr key={bus._id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                        <td className="py-3 px-4 font-medium">{bus.busNumber}</td>
                        <td className="py-3 px-4 capitalize">{bus.busType}</td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {bus.route?.name || 'No route assigned'}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={
                            bus.status === "active" ? "success" : 
                            bus.status === "maintenance" ? "warning" :
                            "secondary"
                          }>
                            {bus.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          {bus.currentPassengers || 0}/{bus.capacity}
                        </td>
                        <td className="py-3 px-4">
                          {bus.location ? (
                            <div className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              <span className="text-xs">
                                {bus.location.latitude.toFixed(3)}, {bus.location.longitude.toFixed(3)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground text-sm">No location</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <Bus className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-medium mb-2">No buses found</h3>
                <p className="text-muted-foreground mb-4">Start by adding your first bus to the fleet</p>
                <Button asChild>
                  <Link to="/operator/buses">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Bus
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Transactions</CardTitle>
            <Link to="/operator/transactions" className="text-sm text-primary hover:underline flex items-center gap-1">
              View all
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </CardHeader>
          <CardContent>
            {dashboardData.transactions.length > 0 ? (
              <div className="space-y-3">
                {dashboardData.transactions.slice(0, 5).map((transaction) => (
                  <div key={transaction._id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="font-medium">RWF {transaction.amount.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">
                          {transaction.busId?.busNumber || 'Unknown Bus'} • 
                          {new Date(transaction.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge variant={transaction.status === 'completed' ? 'success' : 'warning'}>
                        {transaction.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {new Date(transaction.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4">
                <p className="text-sm text-muted-foreground">No recent transactions</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default OperatorDashboard;