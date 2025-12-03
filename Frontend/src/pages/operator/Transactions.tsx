import React, { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { DollarSign, TrendingUp, TrendingDown, Search, Download, Calendar, Bus, Loader2, RefreshCw } from "lucide-react";

const Transactions = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [revenueSummary, setRevenueSummary] = useState<any>(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTransactions: 0
  });
  const { toast } = useToast();

  const fetchData = async (page = 1, showRefreshToast = false) => {
    try {
      if (showRefreshToast) setRefreshing(true);
      else setLoading(true);

      const transactionsResponse = await ApiConfig.getAllTransactionsForOperator({
        page,
        limit: 10
      });

      if (transactionsResponse.success) {
        setTransactions(transactionsResponse.data.transactions);
        setPagination(transactionsResponse.data.pagination);
      }

      const analyticsResponse = await ApiConfig.getOperatorTransactionAnalytics({
        period: 'week'
      });

      if (analyticsResponse.success) {
        setAnalytics(analyticsResponse.data);
      }

      const summaryResponse = await ApiConfig.getOperatorRevenueSummary();

      if (summaryResponse.success) {
        setRevenueSummary(summaryResponse.data);
      }

      if (showRefreshToast) {
        toast({
          title: "Data refreshed",
          description: "Transaction data has been updated successfully",
        });
      }

    } catch (error: any) {
      console.error('Error fetching transaction data:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch transaction data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (amount: number) => {
    return `RWF ${amount?.toLocaleString() || 0}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'pending': return 'secondary';
      case 'failed': return 'destructive';
      case 'cancelled': return 'outline';
      default: return 'outline';
    }
  };

  if (loading) {
    return (
      <DashboardLayout userType="operator">
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading transaction data...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="operator">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Transactions</h1>
            <p className="text-muted-foreground">Revenue overview and transaction history</p>
          </div>
          <div className="flex gap-3">
            <Button 
              variant="outline"
              onClick={() => fetchData(pagination.currentPage, true)}
              disabled={refreshing}
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {revenueSummary && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="default" className="text-xs">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +12%
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{formatCurrency(revenueSummary.today.total)}</p>
                  <p className="text-sm text-muted-foreground">Today's Revenue</p>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="default" className="text-xs">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +8%
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{formatCurrency(revenueSummary.week.total)}</p>
                  <p className="text-sm text-muted-foreground">This Week</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="default" className="text-xs">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +15%
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{formatCurrency(revenueSummary.month.total)}</p>
                  <p className="text-sm text-muted-foreground">This Month</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Bus className="w-5 h-5 text-primary" />
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    <TrendingDown className="w-3 h-3 mr-1" />
                    -2%
                  </Badge>
                </div>
                <div className="mt-4">
                  <p className="text-2xl font-bold">{formatCurrency(revenueSummary.today.avg)}</p>
                  <p className="text-sm text-muted-foreground">Avg. per Trip</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest booking transactions for your buses</CardDescription>
            </div>
            <div className="relative w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search transactions..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Transaction ID</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Passenger</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Route</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Bus</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Amount</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Date</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length > 0 ? (
                    transactions
                      .filter(tx =>
                        tx._id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        tx.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        tx.routeId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                        tx.busId?.busNumber?.toLowerCase().includes(searchQuery.toLowerCase())
                      )
                      .map((tx) => (
                        <tr key={tx._id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                          <td className="py-3 px-4 font-mono text-sm">{tx._id}</td>
                          <td className="py-3 px-4">{tx.userId?.name || 'Unknown User'}</td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {tx.routeId?.name ? `${tx.routeId.name} (${tx.routeId.routeNumber})` : 'N/A'}
                          </td>
                          <td className="py-3 px-4">{tx.busId?.busNumber || 'N/A'}</td>
                          <td className="py-3 px-4 font-semibold">{formatCurrency(tx.amount)}</td>
                          <td className="py-3 px-4 text-muted-foreground">{formatDate(tx.createdAt)}</td>
                          <td className="py-3 px-4">
                            <Badge variant={getStatusColor(tx.status)}>
                              {tx.status}
                            </Badge>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-muted-foreground">
                        {searchQuery ? 'No transactions found matching your search' : 'No transactions found'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between mt-4">
                <p className="text-sm text-muted-foreground">
                  Showing {Math.min((pagination.currentPage - 1) * 10 + 1, pagination.totalTransactions)} to {Math.min(pagination.currentPage * 10, pagination.totalTransactions)} of {pagination.totalTransactions} transactions
                </p>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => fetchData(pagination.currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    onClick={() => fetchData(pagination.currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Transactions;
