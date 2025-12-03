import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Wallet as WalletIcon, 
  Plus, 
  ArrowUpRight, 
  ArrowDownLeft,
  CreditCard,
  Smartphone,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  AlertCircle,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Activity
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import ApiConfig from "@/ApiConfing/ApiConfig";

const quickAmounts = [1000, 2000, 5000, 10000];

const Wallet = () => {
  // State for card information
  const [cardData, setCardData] = useState<any>(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [trafficAlerts, setTrafficAlerts] = useState<any[]>([]);
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Top-up form state
  const [topUpAmount, setTopUpAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"momo" | "card">("momo");
  const [isProcessing, setIsProcessing] = useState(false);
  
  const { toast } = useToast();

  // Load all wallet data on component mount
  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Load card data first (this might create a card if needed)
      await loadCardData();
      
      // Load other data in parallel
      await Promise.allSettled([
        loadTransactionHistory(),
        loadAnalytics(),
        loadTrafficAlerts()
      ]);
    } catch (err: any) {
      console.error('Error loading wallet data:', err);
      setError(err.message || 'Failed to load wallet data');
    } finally {
      setLoading(false);
    }
  };

  const loadCardData = async () => {
    try {
      const response = await ApiConfig.getCard();
      console.log('Card API response:', response); // Debug log
      
      if (response.success && response.data) {
        setCardData(response.data);
        const newBalance = response.data.balance || 0;
        setBalance(newBalance);
        console.log('Updated balance to:', newBalance); // Debug log
      } else {
        // If no card exists, try to create one
        console.log('No card found, trying to create one...');
        const createResponse = await ApiConfig.createCard();
        if (createResponse.success) {
          setCardData(createResponse.data);
          setBalance(createResponse.data.balance || 0);
          toast({
            title: "Card Created",
            description: "A new TapGo card has been created for you!",
          });
        }
      }
    } catch (err: any) {
      console.error('Error loading card data:', err);
      
      // If it's a "User not found" or card not found error, try to create a card
      if (err.message?.includes('not found') || err.message?.includes('Card not found')) {
        try {
          const createResponse = await ApiConfig.createCard();
          if (createResponse.success) {
            setCardData(createResponse.data);
            setBalance(createResponse.data.balance || 0);
            toast({
              title: "Card Created",
              description: "A new TapGo card has been created for you!",
            });
            return; // Don't throw the error if card creation succeeded
          }
        } catch (createErr: any) {
          console.error('Error creating card:', createErr);
          throw createErr;
        }
      }
      
      throw err;
    }
  };

  const loadTransactionHistory = async () => {
    try {
      setLoadingTransactions(true);
      const response = await ApiConfig.getTransactionHistory({ limit: 10 });
      
      console.log('Transaction API response:', response); // Debug log
      
      if (response.success && response.data) {
        // Handle different response formats from backend
        let transactions = [];
        if (Array.isArray(response.data)) {
          transactions = response.data;
        } else if (response.data.transactions && Array.isArray(response.data.transactions)) {
          transactions = response.data.transactions;
        }
        
        setTransactions(transactions);
        console.log('Loaded transactions:', transactions); // Debug log
      }
    } catch (err: any) {
      console.error('Error loading transactions:', err);
    } finally {
      setLoadingTransactions(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await ApiConfig.getUserAnalytics();
      console.log('Analytics API response:', response); // Debug log
      
      if (response.success && response.data) {
        console.log('Analytics data:', response.data); // Debug log
        setAnalytics(response.data);
      } else {
        // Fallback: calculate from card data and transactions
        console.log('Analytics failed, calculating from local data...');
        if (cardData && transactions.length > 0) {
          const topupTransactions = transactions.filter(tx => 
            tx.transactionType === 'topup' || tx.type === 'credit'
          );
          const paymentTransactions = transactions.filter(tx => 
            tx.transactionType === 'payment' || tx.type === 'debit'
          );
          
          const totalTopUps = topupTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
          const totalSpent = paymentTransactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
          
          const fallbackAnalytics = {
            card: {
              balance: cardData.balance || 0,
              totalTopUps: totalTopUps,
              totalSpent: totalSpent,
              tripCount: paymentTransactions.length
            },
            summary: {
              totalTopUps: totalTopUps,
              totalSpent: totalSpent,
              totalTrips: paymentTransactions.length,
              avgTripCost: paymentTransactions.length > 0 ? totalSpent / paymentTransactions.length : 0
            }
          };
          
          console.log('Using fallback analytics:', fallbackAnalytics);
          setAnalytics(fallbackAnalytics);
        }
      }
    } catch (err: any) {
      console.error('Error loading analytics:', err);
      
      // Emergency fallback: show basic card data
      if (cardData) {
        const emergencyAnalytics = {
          card: {
            balance: cardData.balance || 0,
            totalTopUps: cardData.totalTopUps || 0,
            totalSpent: cardData.totalSpent || 0,
            tripCount: cardData.tripCount || 0
          }
        };
        console.log('Using emergency analytics from card data:', emergencyAnalytics);
        setAnalytics(emergencyAnalytics);
      }
    }
  };

  const loadTrafficAlerts = async () => {
    try {
      const response = await ApiConfig.getActiveTraffic();
      
      if (response.success && response.data) {
        // Show only high priority traffic alerts that might affect wallet usage
        const highPriorityAlerts = response.data
          .filter((alert: any) => alert.priority === 'high' || alert.priority === 'critical')
          .slice(0, 3);
        setTrafficAlerts(highPriorityAlerts);
      }
    } catch (err: any) {
      console.error('Error loading traffic alerts:', err);
    }
  };

  const refreshBalance = async () => {
    try {
      const response = await ApiConfig.checkCardBalance();
      
      if (response.success && response.data) {
        setBalance(response.data.balance);
        toast({
          title: "Balance Updated",
          description: "Your card balance has been refreshed",
        });
      }
    } catch (err: any) {
      toast({
        title: "Error",
        description: "Failed to refresh balance",
        variant: "destructive",
      });
    }
  };

  const handleTopUp = async () => {
    if (!topUpAmount || parseInt(topUpAmount) < 500) {
      toast({
        title: "Invalid Amount",
        description: "Minimum top-up amount is RWF 500",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    
    try {
      // Map frontend payment method to backend enum values
      const backendPaymentMethod = paymentMethod === 'momo' ? 'mobile_money' : paymentMethod;
      
      const response = await ApiConfig.topUpCard(parseInt(topUpAmount), backendPaymentMethod);
      
      if (response.success) {
        console.log('Top-up successful, response:', response); // Debug log
        
        // Update balance from API response
        if (response.data?.newBalance !== undefined) {
          setBalance(response.data.newBalance);
          console.log('Updated balance from API response:', response.data.newBalance);
        } else {
          // Fallback: reload card data to get updated balance
          await loadCardData();
        }
        
        // Reload transaction history and analytics
        await loadTransactionHistory();
        await loadAnalytics();
        
        toast({
          title: "Top-up Successful! 🎉",
          description: `RWF ${parseInt(topUpAmount).toLocaleString()} has been added to your wallet`,
        });
        setTopUpAmount("");
      } else {
        throw new Error(response.message || 'Top-up failed');
      }
    } catch (error: any) {
      console.error('Top-up error:', error);
      toast({
        title: "Top-up Failed",
        description: error.message || 'Please try again later',
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'credit':
      case 'topup':
        return <ArrowDownLeft className="w-5 h-5 text-success" />;
      case 'debit':
      case 'payment':
        return <ArrowUpRight className="w-5 h-5 text-destructive" />;
      default:
        return <Activity className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'credit':
      case 'topup':
        return 'bg-success/10';
      case 'debit':
      case 'payment':
        return 'bg-destructive/10';
      default:
        return 'bg-muted/50';
    }
  };

  if (loading) {
    return (
      <DashboardLayout userType="passenger">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">Loading your wallet...</p>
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
            <h3 className="text-lg font-semibold mb-2">Unable to load wallet</h3>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={loadWalletData}>
              <RefreshCw className="w-4 h-4 mr-2" />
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
            <h1 className="text-2xl md:text-3xl font-bold">Wallet</h1>
            <p className="text-muted-foreground">Manage your TapGo card balance and transactions</p>
          </div>
          <Button variant="outline" onClick={refreshBalance}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Traffic Alerts */}
        {trafficAlerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <CardTitle className="text-orange-800 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" />
                  Traffic Alerts
                </CardTitle>
                <CardDescription className="text-orange-600">
                  High priority traffic conditions that may affect your trips
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {trafficAlerts.map((alert, index) => (
                    <div key={alert._id || index} className="flex items-center justify-between p-3 rounded-lg bg-white border">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-orange-500 rounded-full" />
                        <div>
                          <p className="font-medium text-orange-800">{alert.location}</p>
                          <p className="text-sm text-orange-600">{alert.description}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-orange-700 bg-orange-100">
                        {alert.priority}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Balance Card */}
          <Card className="lg:col-span-1 gradient-primary text-primary-foreground overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary-foreground/10 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary-foreground/10 rounded-full translate-y-1/2 -translate-x-1/2" />
            <CardContent className="pt-6 relative z-10">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <WalletIcon className="w-5 h-5" />
                  <span className="text-sm opacity-90">TapGo Card Balance</span>
                </div>
                <Button variant="ghost" size="sm" onClick={refreshBalance} className="text-primary-foreground hover:bg-primary-foreground/20">
                  <RefreshCw className="w-4 h-4" />
                </Button>
              </div>
              <p className="text-4xl font-bold mb-2">RWF {balance.toLocaleString()}</p>
              {cardData && (
                <div className="space-y-1 mb-4">
                  <p className="text-xs opacity-75">Card Number: {cardData.cardNumber}</p>
                  <p className="text-xs opacity-75">Card Type: {cardData.cardType}</p>
                  <p className="text-xs opacity-75">Status: {cardData.status}</p>
                </div>
              )}
              {analytics && (
                <div className="flex gap-2">
                  <Badge className="bg-primary-foreground/20 text-primary-foreground border-0">
                    {analytics.totalSpent > analytics.totalTopUps ? (
                      <>
                        <TrendingDown className="w-3 h-3 mr-1" />
                        -RWF {(analytics.totalSpent - analytics.totalTopUps).toLocaleString()} this month
                      </>
                    ) : (
                      <>
                        <TrendingUp className="w-3 h-3 mr-1" />
                        +RWF {(analytics.totalTopUps - analytics.totalSpent).toLocaleString()} this month
                      </>
                    )}
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Top Up Card */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Top Up Wallet</CardTitle>
              <CardDescription>Add funds to your TapGo card using Mobile Money or Card</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Payment Method */}
              <div className="flex gap-3">
                <button
                  onClick={() => setPaymentMethod("momo")}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                    paymentMethod === "momo" 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  }`}
                  disabled={isProcessing}
                >
                  <Smartphone className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="font-medium text-sm">Mobile Money</p>
                  <p className="text-xs text-muted-foreground">MTN, Airtel Money</p>
                </button>
                <button
                  onClick={() => setPaymentMethod("card")}
                  className={`flex-1 p-4 rounded-lg border-2 transition-all ${
                    paymentMethod === "card" 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:border-primary/50"
                  }`}
                  disabled={isProcessing}
                >
                  <CreditCard className="w-6 h-6 mx-auto mb-2 text-primary" />
                  <p className="font-medium text-sm">Debit/Credit Card</p>
                  <p className="text-xs text-muted-foreground">Visa, MasterCard</p>
                </button>
              </div>

              {/* Quick Amounts */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Quick amounts</p>
                <div className="flex flex-wrap gap-2">
                  {[1000, 2000, 5000, 10000].map((amount) => (
                    <Button
                      key={amount}
                      variant={topUpAmount === amount.toString() ? "default" : "outline"}
                      size="sm"
                      onClick={() => setTopUpAmount(amount.toString())}
                      disabled={isProcessing}
                    >
                      RWF {amount.toLocaleString()}
                    </Button>
                  ))}
                </div>
              </div>

              {/* Custom Amount */}
              <div>
                <p className="text-sm text-muted-foreground mb-2">Or enter custom amount</p>
                <div className="flex gap-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">RWF</span>
                    <Input
                      type="number"
                      placeholder="0"
                      value={topUpAmount}
                      onChange={(e) => setTopUpAmount(e.target.value)}
                      className="pl-12"
                      disabled={isProcessing}
                      min="500"
                      max="100000"
                    />
                  </div>
                  <Button 
                    variant="default" 
                    onClick={handleTopUp}
                    disabled={isProcessing || !topUpAmount}
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        Top Up
                        <Plus className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Analytics Summary */}
        {analytics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Usage Summary</CardTitle>
                  <CardDescription>Your card usage statistics</CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={loadAnalytics}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <TrendingUp className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-2xl font-bold">RWF {(analytics.card?.totalTopUps || analytics.summary?.totalTopUps || 0).toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Top-ups</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <TrendingDown className="w-8 h-8 text-destructive mx-auto mb-2" />
                    <p className="text-2xl font-bold">RWF {(analytics.card?.totalSpent || analytics.summary?.totalSpent || 0).toLocaleString()}</p>
                    <p className="text-sm text-muted-foreground">Total Spent</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <Activity className="w-8 h-8 text-success mx-auto mb-2" />
                    <p className="text-2xl font-bold">{analytics.card?.tripCount || analytics.summary?.totalTrips || '0'}</p>
                    <p className="text-sm text-muted-foreground">Total Trips</p>
                  </div>
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <WalletIcon className="w-8 h-8 text-accent mx-auto mb-2" />
                    <p className="text-2xl font-bold">
                      RWF {(analytics.summary?.avgTripCost || 0).toFixed(0)}
                    </p>
                    <p className="text-sm text-muted-foreground">Avg. per Trip</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Transaction History */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>Your recent wallet activity</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={loadTransactionHistory} disabled={loadingTransactions}>
                {loadingTransactions ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                Refresh
              </Button>
              <Button variant="outline" size="sm">
                <Clock className="w-4 h-4 mr-2" />
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loadingTransactions ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : transactions.length > 0 ? (
              <div className="space-y-3">
                {transactions.map((tx, index) => (
                  <motion.div
                    key={tx._id || tx.id || index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getTransactionColor(tx.type || tx.transactionType)}`}>
                        {getTransactionIcon(tx.type || tx.transactionType)}
                      </div>
                      <div>
                        <p className="font-medium">
                          {tx.description || 
                           (tx.type === 'credit' || tx.transactionType === 'topup' ? 'Wallet Top-up' : 
                            tx.type === 'debit' || tx.transactionType === 'payment' ? 'Trip Payment' : 'Transaction')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(tx.createdAt || tx.date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-semibold ${
                        tx.type === 'credit' || tx.transactionType === 'topup' ? 'text-success' : 'text-foreground'
                      }`}>
                        {tx.type === 'credit' || tx.transactionType === 'topup' ? '+' : '-'}RWF {Math.abs(tx.amount).toLocaleString()}
                      </p>
                      <Badge variant="muted" className="text-xs">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        {tx.status || 'completed'}
                      </Badge>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No transactions yet</p>
                <p className="text-sm text-muted-foreground">Your transaction history will appear here</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Wallet;
