import { useState, useEffect } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { 
  TrendingUp, 
  TrendingDown,
  Bus,
  Route,
  Wallet,
  Calendar,
  RefreshCw,
  Loader2,
  AlertCircle,
  MapPin,
  CreditCard
} from "lucide-react";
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
import { useToast } from "../../hooks/use-toast";
import { motion } from "framer-motion";
import ApiConfig from "../../ApiConfing/ApiConfig";

const Analytics = () => {
  // State management
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [cardData, setCardData] = useState<any>(null);
  const [spendingData, setSpendingData] = useState<any[]>([]);
  const [tripsData, setTripsData] = useState<any[]>([]);
  const [routesData, setRoutesData] = useState<any[]>([]);
  const [routeUsage, setRouteUsage] = useState<any[]>([]);
  const [stats, setStats] = useState<any[]>([]);
  const [summaryStats, setSummaryStats] = useState<any>({});
  
  const { toast } = useToast();

  // Load all analytics data on component mount
  useEffect(() => {
    loadAnalyticsData();
  }, []);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load data in parallel
      const [analyticsRes, transactionsRes, cardRes] = await Promise.allSettled([
        ApiConfig.getUserAnalytics(),
        ApiConfig.getTransactionHistory({ limit: 100 }),
        ApiConfig.getCard()
      ]);

      let analyticsData = null;
      let transactionsData = [];
      let cardInfo = null;

      // Process analytics
      if (analyticsRes.status === 'fulfilled' && analyticsRes.value.success) {
        analyticsData = analyticsRes.value.data;
        setAnalytics(analyticsData);
      }

      // Process transactions
      if (transactionsRes.status === 'fulfilled' && transactionsRes.value.success) {
        transactionsData = Array.isArray(transactionsRes.value.data) 
          ? transactionsRes.value.data 
          : transactionsRes.value.data?.transactions || [];
        setTransactions(transactionsData);
      }

      // Process card data
      if (cardRes.status === 'fulfilled' && cardRes.value.success) {
        cardInfo = cardRes.value.data;
        setCardData(cardInfo);
      }

      // Process and calculate analytics
      processAnalyticsData(analyticsData, transactionsData, cardInfo);

    } catch (err: any) {
      console.error('Analytics loading error:', err);
      setError(err.message || 'Failed to load analytics');
      toast({
        title: "Error Loading Analytics",
        description: "Unable to load your analytics data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const refreshAnalytics = async () => {
    setRefreshing(true);
    await loadAnalyticsData();
    setRefreshing(false);
    toast({
      title: "Analytics Refreshed",
      description: "Your analytics data has been updated.",
    });
  };

  const processAnalyticsData = (analyticsData: any, transactionsData: any[], cardInfo: any) => {
    // Calculate spending data for the last 6 months
    const monthlySpending = calculateMonthlySpending(transactionsData);
    setSpendingData(monthlySpending);

    // Calculate weekly trip pattern
    const weeklyTrips = calculateWeeklyTrips(transactionsData);
    setTripsData(weeklyTrips);

    // Calculate route usage (if available in transaction data)
    const routeStats = calculateRouteUsage(transactionsData);
    setRouteUsage(routeStats);

    // Calculate routes data for the list
    const routeListData = calculateRouteData(transactionsData);
    setRoutesData(routeListData);

    // Calculate summary data
    const summaryData = calculateSummaryData(transactionsData, cardInfo);
    setSummaryStats(summaryData);

    // Calculate summary stats
    const summaryStats = calculateSummaryStats(analyticsData, transactionsData, cardInfo);
    setStats(summaryStats);
  };

  const calculateMonthlySpending = (transactions: any[]) => {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData: { [key: string]: number } = {};
    
    // Initialize last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthKey = monthNames[date.getMonth()];
      monthlyData[monthKey] = 0;
    }

    // Process transactions
    transactions.forEach(tx => {
      if (tx.transactionType === 'payment' || tx.type === 'debit') {
        const txDate = new Date(tx.createdAt || tx.date);
        const monthKey = monthNames[txDate.getMonth()];
        if (monthlyData.hasOwnProperty(monthKey)) {
          monthlyData[monthKey] += tx.amount || 0;
        }
      }
    });

    return Object.entries(monthlyData).map(([month, amount]) => ({
      month,
      amount
    }));
  };

  const calculateWeeklyTrips = (transactions: any[]) => {
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyData: { [key: string]: number } = {};
    
    // Initialize week days
    weekDays.forEach(day => {
      weeklyData[day] = 0;
    });

    // Get last 7 days of data
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    transactions.forEach(tx => {
      if (tx.transactionType === 'payment' || tx.type === 'debit') {
        const txDate = new Date(tx.createdAt || tx.date);
        if (txDate > oneWeekAgo) {
          const dayIndex = (txDate.getDay() + 6) % 7; // Convert Sunday=0 to Monday=0
          const dayKey = weekDays[dayIndex];
          weeklyData[dayKey]++;
        }
      }
    });

    return weekDays.map(day => ({
      day,
      trips: weeklyData[day]
    }));
  };

  const calculateRouteData = (transactions: any[]) => {
    const routeMap = new Map();
    
    transactions.forEach(tx => {
      if (tx.transactionType === 'payment' || tx.type === 'debit') {
        const routeName = tx.routeId?.name || tx.description || 'Unknown Route';
        const amount = tx.amount || 0;
        
        if (routeMap.has(routeName)) {
          const existing = routeMap.get(routeName);
          routeMap.set(routeName, {
            route: routeName,
            trips: existing.trips + 1,
            totalSpent: existing.totalSpent + amount
          });
        } else {
          routeMap.set(routeName, {
            route: routeName,
            trips: 1,
            totalSpent: amount
          });
        }
      }
    });

    return Array.from(routeMap.values())
      .sort((a, b) => b.trips - a.trips)
      .slice(0, 5); // Top 5 routes
  };

  const calculateRouteUsage = (transactions: any[]) => {
    const routeCount: { [key: string]: number } = {};
    let totalTrips = 0;

    // Count route usage from transactions
    transactions.forEach(tx => {
      if (tx.transactionType === 'payment' || tx.type === 'debit') {
        const routeName = tx.routeId?.name || tx.description || 'Unknown Route';
        routeCount[routeName] = (routeCount[routeName] || 0) + 1;
        totalTrips++;
      }
    });

    // Convert to percentage and get top 4 routes
    const routeEntries = Object.entries(routeCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);

    const colors = ['#0D9488', '#F59E0B', '#10B981', '#94A3B8'];
    
    const result = routeEntries.map(([name, count], index) => ({
      name,
      value: totalTrips > 0 ? Math.round((count / totalTrips) * 100) : 0,
      color: colors[index]
    }));

    // Add "Others" if there are more than 3 routes
    const topRoutesTotal = result.reduce((sum, route) => sum + route.value, 0);
    if (topRoutesTotal < 100 && Object.keys(routeCount).length > 3) {
      result.push({
        name: 'Others',
        value: 100 - topRoutesTotal,
        color: colors[3]
      });
    }

    return result.length > 0 ? result : [
      { name: "No routes yet", value: 100, color: "#94A3B8" }
    ];
  };

  const calculateSummaryData = (transactions: any[], cardInfo: any) => {
    // Calculate totals from transactions
    const topupTransactions = transactions.filter(tx => 
      tx.transactionType === 'topup' || tx.type === 'credit'
    );
    const paymentTransactions = transactions.filter(tx => 
      tx.transactionType === 'payment' || tx.type === 'debit'
    );

    const totalTopups = topupTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
    const totalSpent = paymentTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
    const totalTrips = paymentTransactions.length;
    const topupCount = topupTransactions.length;

    return {
      totalTopups,
      totalSpent,
      totalTrips,
      topupCount,
      currentBalance: cardInfo?.balance || 0
    };
  };

  const calculateSummaryStats = (analyticsData: any, transactions: any[], cardInfo: any) => {
    const currentMonth = new Date().getMonth();
    const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    
    // Calculate current month vs last month
    const currentMonthTx = transactions.filter(tx => {
      const txDate = new Date(tx.createdAt || tx.date);
      return txDate.getMonth() === currentMonth && 
             (tx.transactionType === 'payment' || tx.type === 'debit');
    });

    const lastMonthTx = transactions.filter(tx => {
      const txDate = new Date(tx.createdAt || tx.date);
      return txDate.getMonth() === lastMonth && 
             (tx.transactionType === 'payment' || tx.type === 'debit');
    });

    const currentMonthSpent = currentMonthTx.reduce((sum, tx) => sum + (tx.amount || 0), 0);
    const lastMonthSpent = lastMonthTx.reduce((sum, tx) => sum + (tx.amount || 0), 0);
    const spentChange = lastMonthSpent > 0 ? 
      Math.round(((currentMonthSpent - lastMonthSpent) / lastMonthSpent) * 100) : 0;

    const currentMonthTrips = currentMonthTx.length;
    const lastMonthTrips = lastMonthTx.length;
    const tripsChange = lastMonthTrips > 0 ? 
      Math.round(((currentMonthTrips - lastMonthTrips) / lastMonthTrips) * 100) : 0;

    // Count unique routes
    const uniqueRoutes = new Set();
    transactions.forEach(tx => {
      if (tx.routeId?.name || tx.description) {
        uniqueRoutes.add(tx.routeId?.name || tx.description);
      }
    });

    // Calculate average trips per week
    const weeksOfData = Math.max(1, Math.ceil(transactions.length / 7));
    const avgTripsPerWeek = transactions.length / weeksOfData;

    return [
      { 
        icon: Wallet, 
        label: "Total Spent", 
        value: `RWF ${currentMonthSpent.toLocaleString()}`, 
        change: `${spentChange >= 0 ? '+' : ''}${spentChange}%`, 
        trend: spentChange >= 0 ? "up" : "down",
        description: "This month"
      },
      { 
        icon: Bus, 
        label: "Total Trips", 
        value: currentMonthTrips.toString(), 
        change: `${tripsChange >= 0 ? '+' : ''}${tripsChange}%`, 
        trend: tripsChange >= 0 ? "up" : "down",
        description: "This month"
      },
      { 
        icon: Route, 
        label: "Routes Used", 
        value: uniqueRoutes.size.toString(), 
        change: `${uniqueRoutes.size}`, 
        trend: uniqueRoutes.size > 5 ? "up" : "down",
        description: "Different routes"
      },
      { 
        icon: Calendar, 
        label: "Avg. Trips/Week", 
        value: avgTripsPerWeek.toFixed(1), 
        change: `${avgTripsPerWeek > 5 ? '+' : ''}${(avgTripsPerWeek - 5).toFixed(1)}`, 
        trend: avgTripsPerWeek > 5 ? "up" : "down",
        description: "Weekly average"
      },
    ];
  };

  if (loading) {
    return (
      <DashboardLayout userType="passenger">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your analytics...</p>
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
            <Button onClick={loadAnalyticsData}>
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Analytics</h1>
            <p className="text-muted-foreground">Track your travel patterns and spending</p>
          </div>
          <Button 
            variant="outline" 
            onClick={refreshAnalytics}
            disabled={refreshing}
          >
            {refreshing ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4 mr-2" />
            )}
            Refresh
          </Button>
        </div>

        {/* Stats Grid - Real Data */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <stat.icon className="w-5 h-5 text-primary" />
                    </div>
                    <Badge variant={stat.trend === "up" ? "default" : "secondary"} className="text-xs">
                      {stat.trend === "up" ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                      {stat.change}
                    </Badge>
                  </div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Spending Chart - Real Data */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Monthly Spending</CardTitle>
                <CardDescription>Your transportation expenses over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={spendingData}>
                      <defs>
                        <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#0D9488" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(value) => `${value/1000}k`} />
                      <Tooltip 
                        contentStyle={{ 
                          background: "hsl(var(--card))", 
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value: number) => [`RWF ${value.toLocaleString()}`, "Spent"]}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="amount" 
                        stroke="#0D9488" 
                        strokeWidth={2}
                        fillOpacity={1} 
                        fill="url(#spendingGradient)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                {spendingData.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Bus className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No spending data available yet</p>
                    <p className="text-xs">Start using your card to see trends</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Trips by Day - Real Data */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Weekly Trip Pattern</CardTitle>
                <CardDescription>Number of trips per day this week</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={tripsData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <Tooltip 
                        contentStyle={{ 
                          background: "hsl(var(--card))", 
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px"
                        }}
                        formatter={(value: number) => [value, "Trips"]}
                      />
                      <Bar dataKey="trips" fill="#0D9488" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {tripsData.every(day => day.trips === 0) && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>No trips this week yet</p>
                    <p className="text-xs">Book a trip to see your travel patterns</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Routes Analysis - Real Data */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Popular Routes</CardTitle>
              <CardDescription>Your most frequently used transportation routes</CardDescription>
            </CardHeader>
            <CardContent>
              {routesData.length > 0 ? (
                <div className="space-y-4">
                  {routesData.map((route, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <h4 className="font-medium">{route.route}</h4>
                          <p className="text-sm text-muted-foreground">
                            {route.trips} trip{route.trips !== 1 ? 's' : ''} • RWF {route.totalSpent.toLocaleString()} total
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {((route.trips / routesData.reduce((sum, r) => sum + r.trips, 0)) * 100).toFixed(0)}%
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <MapPin className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No Route Data</h3>
                  <p className="text-sm">Start taking trips to see your route preferences</p>
                  <Button variant="outline" className="mt-4" onClick={() => window.location.href = "/passenger/routes"}>
                    Browse Routes
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Usage Summary - Real Data */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Usage Summary</CardTitle>
              <CardDescription>Your card usage statistics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="text-center p-4">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                    <CreditCard className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-green-600">
                    RWF {summaryStats.totalTopups?.toLocaleString() || '0'}
                  </h3>
                  <p className="text-sm text-muted-foreground">Total Top-ups</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {summaryStats.topupCount || 0} transaction{(summaryStats.topupCount || 0) !== 1 ? 's' : ''}
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-blue-100 dark:bg-blue-900/20 flex items-center justify-center">
                    <Bus className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-blue-600">
                    RWF {summaryStats.totalSpent?.toLocaleString() || '0'}
                  </h3>
                  <p className="text-sm text-muted-foreground">Total Spent</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {summaryStats.totalTrips || 0} trip{(summaryStats.totalTrips || 0) !== 1 ? 's' : ''}
                  </p>
                </div>
                
                <div className="text-center p-4">
                  <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                    <Wallet className="w-8 h-8 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-purple-600">
                    RWF {(cardData?.balance || 0).toLocaleString()}
                  </h3>
                  <p className="text-sm text-muted-foreground">Current Balance</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Available funds
                  </p>
                </div>
              </div>
              
              {(summaryStats.totalTopups || 0) === 0 && (
                <div className="mt-6 p-4 bg-muted/50 rounded-lg text-center">
                  <p className="text-sm text-muted-foreground mb-2">
                    Start using your travel card to see detailed analytics
                  </p>
                  <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    <Button 
                      size="sm" 
                      variant="outline" 
                      onClick={() => window.location.href = "/passenger/wallet"}
                    >
                      Top Up Card
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => window.location.href = "/passenger/booking"}
                    >
                      Book Trip
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Route Usage */}
          <Card>
            <CardHeader>
              <CardTitle>Most Used Routes</CardTitle>
              <CardDescription>Your favorite routes by usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={routeUsage}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {routeUsage.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        background: "hsl(var(--card))", 
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px"
                      }}
                      formatter={(value: number) => [`${value}%`, "Usage"]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 mt-4">
                {routeUsage.map((route) => (
                  <div key={route.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: route.color }} />
                      <span className="text-sm">{route.name}</span>
                    </div>
                    <span className="text-sm font-medium">{route.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity Summary */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Travel Summary</CardTitle>
              <CardDescription>Key insights from your travel data</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                  <p className="text-sm text-muted-foreground mb-1">Peak Travel Time</p>
                  <p className="text-xl font-bold">8:00 - 9:00 AM</p>
                  <p className="text-xs text-muted-foreground">Most trips taken during morning commute</p>
                </div>
                <div className="p-4 rounded-lg bg-accent/5 border border-accent/20">
                  <p className="text-sm text-muted-foreground mb-1">Average Trip Cost</p>
                  <p className="text-xl font-bold">RWF 1,478</p>
                  <p className="text-xs text-muted-foreground">Based on last 30 days</p>
                </div>
                <div className="p-4 rounded-lg bg-success/5 border border-success/20">
                  <p className="text-sm text-muted-foreground mb-1">Money Saved</p>
                  <p className="text-xl font-bold">RWF 12,500</p>
                  <p className="text-xs text-muted-foreground">Compared to traditional fares</p>
                </div>
                <div className="p-4 rounded-lg bg-warning/5 border border-warning/20">
                  <p className="text-sm text-muted-foreground mb-1">Carbon Footprint</p>
                  <p className="text-xl font-bold">-45 kg CO₂</p>
                  <p className="text-xs text-muted-foreground">Environmental impact saved</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
