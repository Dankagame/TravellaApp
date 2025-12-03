import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Navbar from "@/components/layout/Navbar";
import { 
  Wallet, 
  CreditCard, 
  Shield, 
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  Smartphone,
  Building2,
  Banknote,
  CheckCircle2,
  Clock,
  AlertCircle,
  QrCode
} from "lucide-react";
import { motion } from "framer-motion";

const PaymentServices = () => {
  const [balance, setBalance] = useState(45.50);
  const [topupAmount, setTopupAmount] = useState("");
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("mobile");

  const transactions = [
    {
      id: "T001",
      type: "trip",
      description: "Downtown Express - Airport Terminal",
      amount: -2.50,
      status: "completed",
      date: "2024-12-02 14:30",
      busId: "BUS001"
    },
    {
      id: "T002", 
      type: "topup",
      description: "Mobile Money Top-up",
      amount: 25.00,
      status: "completed", 
      date: "2024-12-02 09:15",
      method: "Mobile Money"
    },
    {
      id: "T003",
      type: "trip", 
      description: "University Loop - Campus Gate",
      amount: -1.75,
      status: "completed",
      date: "2024-12-01 16:45",
      busId: "BUS012"
    },
    {
      id: "T004",
      type: "topup",
      description: "Card Top-up", 
      amount: 50.00,
      status: "pending",
      date: "2024-12-01 12:00",
      method: "Debit Card"
    },
    {
      id: "T005",
      type: "trip",
      description: "Shopping District - Mall Entrance", 
      amount: -2.00,
      status: "completed",
      date: "2024-11-30 18:20",
      busId: "BUS007"
    }
  ];

  const paymentMethods = [
    {
      id: "mobile",
      name: "Mobile Money",
      icon: Smartphone,
      description: "MTN Mobile Money, Airtel Money, Tigo Cash",
      fees: "No fees",
      processingTime: "Instant"
    },
    {
      id: "card", 
      name: "Debit/Credit Card",
      icon: CreditCard,
      description: "Visa, Mastercard, American Express",
      fees: "2% fee",
      processingTime: "1-3 minutes"
    },
    {
      id: "bank",
      name: "Bank Transfer",
      icon: Building2,
      description: "Direct bank account transfer",
      fees: "No fees",
      processingTime: "5-10 minutes"
    },
    {
      id: "cash",
      name: "Cash Points",
      icon: Banknote,
      description: "Add cash at authorized locations",
      fees: "Small service fee",
      processingTime: "Instant"
    }
  ];

  const handleTopup = () => {
    if (topupAmount && parseFloat(topupAmount) > 0) {
      setBalance(balance + parseFloat(topupAmount));
      setTopupAmount("");
      // In real app, would process payment here
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'pending': return 'text-yellow-600 bg-yellow-50'; 
      case 'failed': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'completed': return CheckCircle2;
      case 'pending': return Clock;
      case 'failed': return AlertCircle;
      default: return Clock;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-20 pb-12 gradient-hero">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge variant="secondary" className="mb-4">Payment Services</Badge>
              <h1 className="text-4xl md:text-6xl font-bold text-primary-foreground mb-6">
                Seamless{" "}
                <span className="text-gradient">Digital Payments</span>
              </h1>
              <p className="text-lg text-primary-foreground/80 mb-8">
                Pay for your trips instantly with our secure digital wallet and multiple payment options.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Wallet Overview */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <Card className="gradient-primary text-primary-foreground">
              <CardContent className="p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Wallet className="w-8 h-8" />
                    <h2 className="text-2xl font-bold">My Wallet</h2>
                  </div>
                  <Badge variant="secondary" className="bg-white/20 text-primary-foreground">
                    Active
                  </Badge>
                </div>
                
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <p className="text-primary-foreground/80 mb-2">Current Balance</p>
                    <p className="text-4xl font-bold">${balance.toFixed(2)}</p>
                    <p className="text-primary-foreground/60 text-sm mt-2">
                      Last updated: Just now
                    </p>
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <Button variant="accent" className="bg-white text-primary hover:bg-white/90">
                      <Plus className="w-4 h-4 mr-2" />
                      Top Up Wallet
                    </Button>
                    <Button variant="outline" className="border-white/30 text-primary-foreground hover:bg-white/10">
                      <QrCode className="w-4 h-4 mr-2" />
                      QR Code Payment
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Payment Content */}
      <section className="py-8 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <Tabs defaultValue="topup" className="w-full">
              <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto mb-8">
                <TabsTrigger value="topup">Top Up</TabsTrigger>
                <TabsTrigger value="history">Transaction History</TabsTrigger>
                <TabsTrigger value="methods">Payment Methods</TabsTrigger>
              </TabsList>

              {/* Top Up */}
              <TabsContent value="topup" className="space-y-6">
                <div className="grid lg:grid-cols-2 gap-8">
                  <Card>
                    <CardHeader>
                      <CardTitle>Add Money to Wallet</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <label className="text-sm font-medium mb-2 block">Amount to Add</label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">$</span>
                          <Input
                            type="number"
                            placeholder="0.00"
                            value={topupAmount}
                            onChange={(e) => setTopupAmount(e.target.value)}
                            className="pl-8"
                          />
                        </div>
                        <div className="flex gap-2 mt-3">
                          {[10, 25, 50, 100].map((amount) => (
                            <Button
                              key={amount}
                              variant="outline"
                              size="sm"
                              onClick={() => setTopupAmount(amount.toString())}
                            >
                              ${amount}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-sm font-medium mb-3 block">Payment Method</label>
                        <div className="grid grid-cols-2 gap-3">
                          {paymentMethods.map((method) => (
                            <Card
                              key={method.id}
                              className={`cursor-pointer transition-all ${
                                selectedPaymentMethod === method.id ? 'border-primary bg-primary/5' : ''
                              }`}
                              onClick={() => setSelectedPaymentMethod(method.id)}
                            >
                              <CardContent className="p-4">
                                <div className="flex items-center gap-2 mb-2">
                                  <method.icon className="w-4 h-4" />
                                  <span className="font-medium text-sm">{method.name}</span>
                                </div>
                                <p className="text-xs text-muted-foreground">{method.fees}</p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>

                      <Button 
                        className="w-full" 
                        onClick={handleTopup}
                        disabled={!topupAmount || parseFloat(topupAmount) <= 0}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add ${topupAmount || '0.00'} to Wallet
                      </Button>
                    </CardContent>
                  </Card>

                  <div className="space-y-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Payment Security</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="flex items-start gap-3">
                          <Shield className="w-5 h-5 text-green-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium">Bank-level Encryption</h4>
                            <p className="text-sm text-muted-foreground">All transactions are encrypted and secure</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium">PCI Compliant</h4>
                            <p className="text-sm text-muted-foreground">Payment card industry standards</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                          <div>
                            <h4 className="font-medium">Fraud Protection</h4>
                            <p className="text-sm text-muted-foreground">Advanced fraud detection systems</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Quick Stats</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-green-600">$127.25</p>
                            <p className="text-xs text-muted-foreground">Total Added</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-blue-600">$81.75</p>
                            <p className="text-xs text-muted-foreground">Total Spent</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              {/* Transaction History */}
              <TabsContent value="history" className="space-y-4">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold">Transaction History</h2>
                  <Button variant="outline" size="sm">
                    <History className="w-4 h-4 mr-2" />
                    Export History
                  </Button>
                </div>

                <div className="space-y-3">
                  {transactions.map((transaction, index) => (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                    >
                      <Card>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
                                {transaction.type === 'trip' ? (
                                  <ArrowUpRight className="w-5 h-5 text-red-600" />
                                ) : (
                                  <ArrowDownLeft className="w-5 h-5 text-green-600" />
                                )}
                              </div>
                              <div>
                                <h4 className="font-medium">{transaction.description}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {new Date(transaction.date).toLocaleString()}
                                </p>
                                {transaction.busId && (
                                  <Badge variant="outline" className="text-xs mt-1">
                                    {transaction.busId}
                                  </Badge>
                                )}
                                {transaction.method && (
                                  <Badge variant="outline" className="text-xs mt-1">
                                    {transaction.method}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <div className="text-right">
                              <p className={`font-bold text-lg ${
                                transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                              }`}>
                                {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toFixed(2)}
                              </p>
                              <div className="flex items-center gap-1">
                                {(() => {
                                  const StatusIcon = getStatusIcon(transaction.status);
                                  return (
                                    <>
                                      <StatusIcon className="w-3 h-3" />
                                      <Badge 
                                        variant="outline" 
                                        className={`text-xs ${getStatusColor(transaction.status)}`}
                                      >
                                        {transaction.status}
                                      </Badge>
                                    </>
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>

              {/* Payment Methods */}
              <TabsContent value="methods" className="space-y-4">
                <h2 className="text-2xl font-bold mb-6">Available Payment Methods</h2>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {paymentMethods.map((method, index) => (
                    <motion.div
                      key={method.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                    >
                      <Card variant="interactive" className="h-full">
                        <CardContent className="p-6">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center">
                              <method.icon className="w-6 h-6 text-primary-foreground" />
                            </div>
                            <h3 className="text-lg font-semibold">{method.name}</h3>
                          </div>
                          
                          <p className="text-sm text-muted-foreground mb-4">{method.description}</p>
                          
                          <div className="space-y-2">
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Fees:</span>
                              <span className="text-sm font-medium">{method.fees}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-sm text-muted-foreground">Processing Time:</span>
                              <span className="text-sm font-medium">{method.processingTime}</span>
                            </div>
                          </div>
                          
                          <Button variant="outline" className="w-full mt-4">
                            Learn More
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PaymentServices;