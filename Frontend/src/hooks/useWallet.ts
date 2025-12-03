import { useState, useEffect } from 'react';
import ApiConfig from '@/ApiConfing/ApiConfig';
import { useToast } from '@/hooks/use-toast';

interface CardData {
  _id: string;
  cardNumber: string;
  balance: number;
  cardType: 'standard' | 'student' | 'senior';
  status: 'active' | 'blocked' | 'expired';
  issuedDate: string;
  expiryDate: string;
  lastUsed: string | null;
  totalTopUps: number;
  totalSpent: number;
  tripCount: number;
}

interface Transaction {
  _id: string;
  type: 'credit' | 'debit';
  transactionType: 'topup' | 'payment' | 'refund';
  amount: number;
  description: string;
  status: 'completed' | 'pending' | 'failed';
  createdAt: string;
  updatedAt: string;
}

interface Analytics {
  totalTopUps: number;
  totalSpent: number;
  tripCount: number;
  averageSpendPerTrip: number;
  monthlySpending: { month: string; amount: number }[];
  topRoutes: { routeName: string; count: number; totalSpent: number }[];
}

interface UseWalletReturn {
  // Card data
  cardData: CardData | null;
  balance: number;
  
  // Transaction data
  transactions: Transaction[];
  analytics: Analytics | null;
  
  // Loading states
  loading: boolean;
  loadingTransactions: boolean;
  isProcessing: boolean;
  
  // Error states
  error: string | null;
  
  // Actions
  loadWalletData: () => Promise<void>;
  refreshBalance: () => Promise<void>;
  topUpCard: (amount: number, paymentMethod: string) => Promise<boolean>;
  loadTransactionHistory: () => Promise<void>;
  processPayment: (paymentData: {
    routeId: string;
    busId: string;
    amount: number;
    paymentType: 'route' | 'bus';
  }) => Promise<boolean>;
  updateCardStatus: (status: 'active' | 'blocked') => Promise<boolean>;
}

export const useWallet = (): UseWalletReturn => {
  // State for card information
  const [cardData, setCardData] = useState<CardData | null>(null);
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { toast } = useToast();

  // Load all wallet data
  const loadWalletData = async () => {
    setLoading(true);
    setError(null);
    
    try {
      await Promise.all([
        loadCardData(),
        loadTransactionHistory(),
        loadAnalytics()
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
      
      if (response.success && response.data) {
        setCardData(response.data);
        setBalance(response.data.balance || 0);
      } else {
        // If no card exists, try to create one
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
      throw err;
    }
  };

  const loadTransactionHistory = async () => {
    try {
      setLoadingTransactions(true);
      const response = await ApiConfig.getTransactionHistory({ limit: 20 });
      
      if (response.success && response.data) {
        setTransactions(response.data);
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
      
      if (response.success && response.data) {
        setAnalytics(response.data);
      }
    } catch (err: any) {
      console.error('Error loading analytics:', err);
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

  const topUpCard = async (amount: number, paymentMethod: string): Promise<boolean> => {
    if (amount < 500) {
      toast({
        title: "Invalid Amount",
        description: "Minimum top-up amount is RWF 500",
        variant: "destructive",
      });
      return false;
    }

    setIsProcessing(true);
    
    try {
      const response = await ApiConfig.topUpCard(amount, paymentMethod);
      
      if (response.success) {
        // Update balance and reload data
        await loadCardData();
        await loadTransactionHistory();
        await loadAnalytics();
        
        toast({
          title: "Top-up Successful! 🎉",
          description: `RWF ${amount.toLocaleString()} has been added to your wallet`,
        });
        
        return true;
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
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const processPayment = async (paymentData: {
    routeId: string;
    busId: string;
    amount: number;
    paymentType: 'route' | 'bus';
  }): Promise<boolean> => {
    setIsProcessing(true);
    
    try {
      const response = await ApiConfig.processPayment(paymentData);
      
      if (response.success) {
        // Update balance and reload data
        await loadCardData();
        await loadTransactionHistory();
        await loadAnalytics();
        
        toast({
          title: "Payment Successful! 🎉",
          description: `RWF ${paymentData.amount.toLocaleString()} has been deducted from your wallet`,
        });
        
        return true;
      } else {
        throw new Error(response.message || 'Payment failed');
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Failed",
        description: error.message || 'Please check your balance and try again',
        variant: "destructive",
      });
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const updateCardStatus = async (status: 'active' | 'blocked'): Promise<boolean> => {
    try {
      const response = await ApiConfig.updateCardStatus(status);
      
      if (response.success) {
        await loadCardData();
        
        toast({
          title: "Card Status Updated",
          description: `Your card has been ${status}`,
        });
        
        return true;
      } else {
        throw new Error(response.message || 'Failed to update card status');
      }
    } catch (error: any) {
      console.error('Update card status error:', error);
      toast({
        title: "Update Failed",
        description: error.message || 'Please try again later',
        variant: "destructive",
      });
      return false;
    }
  };

  // Load data on mount
  useEffect(() => {
    if (ApiConfig.isAuthenticated()) {
      loadWalletData();
    } else {
      setLoading(false);
      setError('User not authenticated');
    }
  }, []);

  return {
    // Data
    cardData,
    balance,
    transactions,
    analytics,
    
    // Loading states
    loading,
    loadingTransactions,
    isProcessing,
    
    // Error state
    error,
    
    // Actions
    loadWalletData,
    refreshBalance,
    topUpCard,
    loadTransactionHistory,
    processPayment,
    updateCardStatus,
  };
};

export default useWallet;