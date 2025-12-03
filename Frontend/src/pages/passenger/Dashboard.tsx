import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/card";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import ApiConfig from "../../ApiConfing/ApiConfig";
// import { useUserProfile } from "../../hooks/useUserProfile";
import { 
  Wallet, 
  Bus, 
  Route, 
  TrendingUp, 
  Clock, 
  MapPin,
  ArrowUpRight,
  ArrowRight,
  Navigation,
  CreditCard,
  Loader2,
  AlertCircle,
  User
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const PassengerDashboard = () => {
  const navigate = useNavigate();
  const [buses, setBuses] = useState<any[]>([]);
  const [cardData, setCardData] = useState<any>(null);
  const [recentTrips, setRecentTrips] = useState<any[]>([]);
  const [quickStats, setQuickStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tripsLoading, setTripsLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // const { profile } = useUserProfile();

  // Get user profile from localStorage or token
  const getUserName = () => {
    try {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        const user = JSON.parse(userStr);
        return user.fullName || user.email || 'Passenger';
      }
    } catch (error) {
      console.error('Error getting user profile:', error);
    }
    return 'Passenger';
  };

  // Load all dashboard data
  useEffect(() => {
    loadDashboardData();
    
    // Set up real-time updates every 30 seconds for buses
    const interval = setInterval(loadBuses, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    await Promise.all([
      loadBuses(),
      loadCardData(),
      loadRecentTrips(),
    ]);
    setLoading(false);
  };

  const loadCardData = async () => {
    try {
      const response = await ApiConfig.getCard();
      if (response.success && response.data) {
        setCardData(response.data);
        calculateQuickStats(response.data);
      } else {
        // Create a default card if none exists
        const createResponse = await ApiConfig.createCard('standard');
        if (createResponse.success) {
          setCardData(createResponse.data);
          calculateQuickStats(createResponse.data);
        }
      }
    } catch (error) {
      console.error('Error loading card data:', error);
      // Set fallback data
      const fallbackCard = { balance: 0, totalSpent: 0, totalTrips: 0 };
      setCardData(fallbackCard);
      calculateQuickStats(fallbackCard);
    }
  };

  const loadRecentTrips = async () => {
    setTripsLoading(true);
    try {
      // Get payment transactions only (actual trips where money was deducted)
      const response = await ApiConfig.getTransactionHistory({
        limit: 10 // Get more to filter properly
      });
      
      if (response.success && response.data && response.data.transactions) {
        console.log('All transactions:', response.data.transactions);
        
        // Filter for completed trips that have bus and route information
        const actualTrips = response.data.transactions
          .filter((tx: any) => {
            const isPayment = tx.transactionType === 'payment';
            const isCompleted = tx.status === 'completed';
            const hasRoute = tx.busId || tx.routeId;
            
            console.log(`Transaction ${tx._id}: payment=${isPayment}, completed=${isCompleted}, hasRoute=${hasRoute}`);
            
            return isPayment && isCompleted && hasRoute;
          })
          .slice(0, 3) // Take only the 3 most recent
          .map((tx: any) => ({
            id: tx._id || tx.id,
            route: tx.routeId?.name || 
                   (tx.routeId?.startPoint && tx.routeId?.endPoint 
                     ? `${tx.routeId.startPoint} → ${tx.routeId.endPoint}` 
                     : tx.description) || 'Unknown Route',
            bus: tx.busId?.busNumber || 
                 tx.busId?.licensePlate || 
                 'Unknown Bus',
            date: formatTripDate(tx.createdAt || tx.date),
            price: `RWF ${(tx.amount || 0).toLocaleString()}`,
            status: 'completed',
            startStop: tx.tripDetails?.startStop || 'Unknown',
            endStop: tx.tripDetails?.endStop || 'In Progress',
            busType: tx.busId?.busType || 'standard',
            routeInfo: tx.routeId
          }));
        
        setRecentTrips(actualTrips);
        console.log('Loaded recent trips:', actualTrips);
      } else {
        setRecentTrips([]);
        console.log('No trip transactions found');
      }
    } catch (error) {
      console.error('Error loading recent trips:', error);
      setRecentTrips([]);
    }
    setTripsLoading(false);
  };

  const calculateQuickStats = (cardInfo: any) => {
    setStatsLoading(true);
    
    // Fetch additional data for stats calculation
    Promise.all([
      ApiConfig.getTransactionHistory().catch(() => ({ success: false, data: [] })),
      ApiConfig.getUserAnalytics().catch(() => ({ success: false, data: null }))
    ]).then(([transactionsRes, analyticsRes]) => {
      // Ensure transactions is always an array - handle nested structure
      let transactions = [];
      if (transactionsRes?.success && transactionsRes?.data) {
        // Handle nested structure: response.data.transactions
        if (Array.isArray(transactionsRes.data.transactions)) {
          transactions = transactionsRes.data.transactions;
        }
        // Handle direct structure: response.data is array
        else if (Array.isArray(transactionsRes.data)) {
          transactions = transactionsRes.data;
        }
      }
      
      console.log('Stats calculation - transactions:', transactions);
      
      // Calculate current month stats
      const currentMonth = new Date().getMonth();
      const currentYear = new Date().getFullYear();
      
      const currentMonthTx = transactions.filter((tx: any) => {
        const txDate = new Date(tx.createdAt || tx.date);
        return txDate.getMonth() === currentMonth && 
               txDate.getFullYear() === currentYear &&
               tx.transactionType === 'payment' && 
               tx.status === 'completed' &&
               (tx.busId || tx.routeId); // Only actual trips
      });

      const lastMonthTx = transactions.filter((tx: any) => {
        const txDate = new Date(tx.createdAt || tx.date);
        const lastMonth = currentMonth === 0 ? 11 : currentMonth - 1;
        const lastMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;
        return txDate.getMonth() === lastMonth && 
               txDate.getFullYear() === lastMonthYear &&
               tx.transactionType === 'payment' && 
               tx.status === 'completed' &&
               (tx.busId || tx.routeId); // Only actual trips
      });

      const topupTransactions = transactions.filter((tx: any) => 
        tx.transactionType === 'topup' && tx.status === 'completed'
      );

      const currentMonthSpent = currentMonthTx.reduce((sum: number, tx: any) => sum + (tx.amount || 0), 0);
      const currentMonthTrips = currentMonthTx.length;
      const totalSpent = transactions
        .filter((tx: any) => 
          tx.transactionType === 'payment' && 
          tx.status === 'completed' &&
          (tx.busId || tx.routeId) // Only actual trips
        )
        .reduce((sum: number, tx: any) => sum + (tx.amount || 0), 0);
      
      const totalTopups = topupTransactions.reduce((sum: number, tx: any) => sum + (tx.amount || 0), 0);
      const lastMonthTrips = lastMonthTx.length;
      
      // Calculate changes
      const tripsChange = lastMonthTrips > 0 ? currentMonthTrips - lastMonthTrips : currentMonthTrips;
      const topupsThisWeek = topupTransactions
        .filter((tx: any) => {
          const txDate = new Date(tx.createdAt || tx.date);
          const weekAgo = new Date();
          weekAgo.setDate(weekAgo.getDate() - 7);
          return txDate >= weekAgo;
        })
        .reduce((sum: number, tx: any) => sum + (tx.amount || 0), 0);

      // Find most used route (only from actual trips)
      const routeCount: { [key: string]: number } = {};
      transactions
        .filter((tx: any) => 
          tx.transactionType === 'payment' && 
          tx.status === 'completed' &&
          (tx.busId || tx.routeId) // Only actual trips
        )
        .forEach((tx: any) => {
          const routeName = tx.routeId?.name || 
                           (tx.routeId?.startPoint && tx.routeId?.endPoint 
                             ? `${tx.routeId.startPoint} → ${tx.routeId.endPoint}` 
                             : tx.description) || 
                           'Unknown Route';
          routeCount[routeName] = (routeCount[routeName] || 0) + 1;
        });
      
      const favoriteRoute = Object.keys(routeCount).length > 0 
        ? Object.entries(routeCount).sort(([,a], [,b]) => b - a)[0][0]
        : 'No trips yet';

      const stats = [
        { 
          icon: Wallet, 
          label: "Balance", 
          value: `RWF ${(cardInfo?.balance || 0).toLocaleString()}`, 
          change: topupsThisWeek > 0 ? `+RWF ${topupsThisWeek.toLocaleString()} this week` : 'No recent top-ups', 
          color: "text-primary" 
        },
        { 
          icon: Bus, 
          label: "Trips This Month", 
          value: currentMonthTrips.toString(), 
          change: tripsChange >= 0 ? `+${tripsChange} from last month` : `${tripsChange} from last month`, 
          color: "text-success" 
        },
        { 
          icon: Route, 
          label: "Favorite Route", 
          value: favoriteRoute.length > 25 ? favoriteRoute.substring(0, 25) + '...' : favoriteRoute, 
          color: "text-accent" 
        },
        { 
          icon: TrendingUp, 
          label: "Total Spent", 
          value: `RWF ${currentMonthSpent.toLocaleString()}`, 
          change: "This month", 
          color: "text-warning" 
        },
      ];

      setQuickStats(stats);
      setStatsLoading(false);
    }).catch((error) => {
      console.error('Error calculating stats:', error);
      // Fallback stats
      setQuickStats([
        { icon: Wallet, label: "Balance", value: `RWF ${(cardInfo?.balance || 0).toLocaleString()}`, change: "Current balance", color: "text-primary" },
        { icon: Bus, label: "Trips This Month", value: "0", change: "No trips yet", color: "text-success" },
        { icon: Route, label: "Favorite Route", value: "No trips yet", color: "text-accent" },
        { icon: TrendingUp, label: "Total Spent", value: "RWF 0", change: "This month", color: "text-warning" },
      ]);
      setStatsLoading(false);
    });
  };

  const formatTripDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return `Today, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
    } else if (diffDays === 2) {
      return `Yesterday, ${date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}`;
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const loadBuses = async () => {
    try {
      setError(null);
      
      const busesResponse = await ApiConfig.getAllBuses({ status: 'active' });

      let formattedBuses: any[] = [];

      // Process buses
      if (busesResponse.success && busesResponse.data && busesResponse.data.length > 0) {
        formattedBuses = busesResponse.data.map((bus: any) => {
          // Use Rwanda coordinates if no location is provided
          const defaultPositions = [
            [-1.9403, 29.8739], // Kigali City
            [-1.9500, 29.8700], // Nyarugenge
            [-1.9450, 29.8800], // Gasabo
            [-1.9380, 29.8650], // Kicukiro
            [-1.9320, 29.8820], // Kimisagara
          ];
          
          const randomPosition = defaultPositions[Math.floor(Math.random() * defaultPositions.length)];
          const position = bus.location 
            ? [bus.location.latitude, bus.location.longitude]
            : randomPosition;

          return {
            id: bus._id,
            _id: bus._id,
            busNumber: bus.busNumber,
            plateNumber: bus.plateNumber,
            capacity: bus.capacity,
            currentPassengers: bus.currentPassengers || 0,
            status: bus.status,
            busType: bus.busType,
            operatorId: bus.operatorId,
            routeId: bus.routeId,
            position: position,
            route: bus.route ? `${bus.route.startPoint} → ${bus.route.endPoint}` : 'Unknown Route',
            routeName: bus.route?.name || 'Unknown Route',
            currentStop: bus.location ? 'Live Location' : 'Unknown',
            nextStop: 'Next Stop',
            eta: bus.status === 'active' ? `${Math.floor(Math.random() * 20 + 5)} min` : 'Stopped',
            delay: Math.floor(Math.random() * 5),
            speed: bus.status === 'active' ? Math.floor(Math.random() * 40 + 20) : 0,
            operator: bus.operator,
            fuelType: bus.fuelType,
            manufactureYear: bus.manufactureYear
          };
        });
      } else {
        // Use mock buses if API fails or returns empty
        formattedBuses = [
          {
            id: "bus-1",
            _id: "bus-1",
            busNumber: "KG-001",
            plateNumber: "RAB 001A",
            capacity: 40,
            currentPassengers: 25,
            status: "active",
            busType: "standard",
            routeId: "route-1",
            position: [-1.9403, 29.8739],
            route: "Nyabugogo → Kimisagara",
            routeName: "City Express",
            currentStop: "Nyabugogo Terminal",
            nextStop: "Kacyiru",
            eta: "5 min",
            delay: 0,
            speed: 35,
            operator: { companyName: "Kigali Bus Service" },
            fuelType: "diesel",
            manufactureYear: 2020
          },
          {
            id: "bus-2",
            _id: "bus-2",
            busNumber: "KG-015",
            plateNumber: "RAB 015B",
            capacity: 35,
            currentPassengers: 18,
            status: "active",
            busType: "luxury",
            routeId: "route-2",
            position: [-1.9320, 29.8820],
            route: "Remera → Kicukiro",
            routeName: "Cross City",
            currentStop: "Remera",
            nextStop: "Nyarutarama",
            eta: "8 min",
            delay: 2,
            speed: 32,
            operator: { companyName: "Rwanda Transit" },
            fuelType: "electric",
            manufactureYear: 2022
          },
          {
            id: "bus-3",
            _id: "bus-3",
            busNumber: "KG-023",
            plateNumber: "RAB 023C",
            capacity: 50,
            currentPassengers: 32,
            status: "active",
            busType: "express",
            routeId: "route-3",
            position: [-1.9686, 29.1394],
            route: "Kanombe → Gisozi",
            routeName: "Airport Line",
            currentStop: "Kanombe Airport",
            nextStop: "Kicukiro",
            eta: "12 min",
            delay: 0,
            speed: 45,
            operator: { companyName: "Airport Express" },
            fuelType: "diesel",
            manufactureYear: 2021
          },
        ];
      }

      setBuses(formattedBuses);
      setLoading(false);
    } catch (err: any) {
      console.error("Error loading buses:", err);
      setError(err.message || "Failed to load buses");
      setLoading(false);
    }
  };

  const handleTrackBus = (bus: any) => {
    // Navigate to tracking page with bus selected
    navigate("/passenger/tracking", {
      state: {
        busId: bus.id,
        busNumber: bus.busNumber,
        route: bus.route,
        routeName: bus.routeName
      }
    });
  };

  const handleBookBus = (bus: any) => {
    // Navigate to booking page with bus info
    navigate("/passenger/booking", {
      state: {
        busId: bus.id,
        busNumber: bus.busNumber,
        route: bus.route,
        routeName: bus.routeName,
        price: bus.route?.fare || 300
      }
    });
  };

  return (
    <DashboardLayout userType="passenger">
      <div className="space-y-6">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Welcome back, {getUserName()}! 👋</h1>
            <p className="text-muted-foreground">Here's what's happening with your travel today.</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline" 
              onClick={loadDashboardData}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <ArrowUpRight className="w-4 h-4 mr-2" />
              )}
              Refresh
            </Button>
            <Button variant="outline" asChild>
              <Link to="/passenger/tracking">
                <MapPin className="w-4 h-4 mr-2" />
                Live Map
              </Link>
            </Button>
            <Button asChild>
              <Link to="/passenger/booking">
                Book a Trip
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Quick Stats - Real Data */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsLoading ? (
            // Loading skeleton for stats
            [...Array(4)].map((_, index) => (
              <Card key={index}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="w-10 h-10 rounded-lg bg-muted animate-pulse" />
                    <div className="w-16 h-4 bg-muted rounded animate-pulse" />
                  </div>
                  <div className="mt-4 space-y-2">
                    <div className="w-24 h-6 bg-muted rounded animate-pulse" />
                    <div className="w-20 h-4 bg-muted rounded animate-pulse" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            quickStats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div className={`w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center ${stat.color}`}>
                        <stat.icon className="w-5 h-5" />
                      </div>
                      {stat.change && (
                        <Badge variant="secondary" className="text-xs">
                          {stat.change}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm text-muted-foreground">{stat.label}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Trips - Real Data */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Recent Trips</CardTitle>
              <Link to="/passenger/analytics" className="text-sm text-primary hover:underline flex items-center gap-1">
                View all
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {tripsLoading ? (
                // Loading skeleton for trips
                <div className="space-y-4">
                  {[...Array(3)].map((_, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted animate-pulse" />
                        <div className="space-y-2">
                          <div className="w-32 h-4 bg-muted rounded animate-pulse" />
                          <div className="w-24 h-3 bg-muted rounded animate-pulse" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="w-16 h-4 bg-muted rounded animate-pulse" />
                        <div className="w-12 h-3 bg-muted rounded animate-pulse" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recentTrips.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Bus className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No Recent Trips</h3>
                  <p className="text-sm mb-4">You haven't booked any bus trips yet</p>
                  <Button variant="outline" asChild>
                    <Link to="/passenger/booking">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Book Your First Trip
                    </Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {recentTrips.map((trip) => (
                    <div key={trip.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Bus className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{trip.route}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <span>Bus {trip.bus}</span>
                            <span>•</span>
                            <span>{trip.date}</span>
                          </div>
                          {trip.startStop && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                              <MapPin className="w-3 h-3" />
                              <span>{trip.startStop}</span>
                              {trip.endStop && trip.endStop !== 'In Progress' && (
                                <>
                                  <ArrowRight className="w-3 h-3" />
                                  <span>{trip.endStop}</span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-primary">{trip.price}</p>
                        <Badge variant="default" className="text-xs">
                          Trip Completed
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {recentTrips.length >= 3 && (
                    <div className="text-center pt-2">
                      <Button variant="ghost" size="sm" asChild>
                        <Link to="/passenger/analytics">
                          View all trips
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Nearby Buses */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-lg">Available Buses</CardTitle>
              <Link to="/passenger/tracking" className="text-sm text-primary hover:underline flex items-center gap-1">
                Live map
                <ArrowUpRight className="w-3 h-3" />
              </Link>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin text-primary" />
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <AlertCircle className="w-8 h-8 text-destructive mb-2" />
                  <p className="text-sm text-muted-foreground">{error}</p>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={loadBuses}
                    className="mt-4"
                  >
                    Try Again
                  </Button>
                </div>
              ) : buses.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Bus className="w-8 h-8 text-muted-foreground mb-2 opacity-50" />
                  <p className="text-sm text-muted-foreground">No buses available</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {buses.slice(0, 5).map((bus) => (
                    <motion.div
                      key={bus.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="group"
                    >
                      <Card 
                        className="hover:shadow-md transition-all duration-300 cursor-pointer border-border hover:border-primary/50"
                        onClick={() => handleTrackBus(bus)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex items-start gap-3 flex-1">
                              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                <Bus className="w-5 h-5 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1">
                                  <p className="font-semibold text-sm">Bus {bus.busNumber || bus.id}</p>
                                  <Badge 
                                    variant={bus.status === 'active' ? 'default' : 'secondary'}
                                    className="text-xs"
                                  >
                                    {bus.status}
                                  </Badge>
                                </div>
                                <p className="text-sm font-medium text-foreground mb-1">{bus.route}</p>
                                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-3 h-3" />
                                    {bus.currentStop}
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Navigation className="w-3 h-3" />
                                    {bus.speed} km/h
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-2">
                                  <div className="flex-1 bg-muted rounded-full h-1.5">
                                    <div 
                                      className="bg-primary h-full rounded-full transition-all" 
                                      style={{ width: `${(bus.currentPassengers / bus.capacity) * 100}%` }}
                                    />
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {bus.currentPassengers}/{bus.capacity}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end gap-2 shrink-0">
                              <div className="text-right">
                                <p className="font-semibold text-primary text-sm">{bus.eta}</p>
                                <p className="text-xs text-muted-foreground">ETA</p>
                              </div>
                              <div className="flex gap-1">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-7 px-2 text-xs"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleTrackBus(bus);
                                  }}
                                >
                                  <MapPin className="w-3 h-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleBookBus(bus);
                                  }}
                                >
                                  <CreditCard className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                  {buses.length > 5 && (
                    <div className="text-center pt-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        asChild
                        className="text-primary"
                      >
                        <Link to="/passenger/tracking">
                          View all {buses.length} buses
                          <ArrowRight className="w-4 h-4 ml-1" />
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { icon: Wallet, label: "Top Up", path: "/passenger/wallet", color: "bg-primary" },
                { icon: Bus, label: "Book Trip", path: "/passenger/booking", color: "bg-blue-500" },
                { icon: MapPin, label: "Track Bus", path: "/passenger/tracking", color: "bg-green-500" },
                { icon: Route, label: "View Routes", path: "/passenger/routes", color: "bg-orange-500" },
              ].map((action, index) => (
                <Link
                  key={index}
                  to={action.path}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl bg-secondary hover:bg-secondary/80 transition-all hover:-translate-y-1"
                >
                  <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center`}>
                    <action.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <span className="font-medium text-sm">{action.label}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default PassengerDashboard;
