import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Navbar from "@/components/layout/Navbar";
import { 
  Bus, 
  Map, 
  Wallet, 
  Route, 
  Shield, 
  Zap, 
  Clock, 
  Users,
  ArrowRight,
  CheckCircle2,
  Star,
  Navigation,
  CreditCard,
  AlertTriangle
} from "lucide-react";
import { motion } from "framer-motion";
import heroBg from "@/assets/transport.jpg";

const stats = [
  { value: "50K+", label: "Daily Riders" },
  { value: "200+", label: "Active Buses" },
  { value: "150+", label: "Routes" },
  { value: "99.9%", label: "Uptime" }
];

const testimonials = [
  {
    name: "Sarah M.",
    role: "Daily Commuter",
    content: "Travella changed how I commute. No more waiting blindly at bus stops!",
    rating: 5
  },
  {
    name: "John K.",
    role: "Business Owner",
    content: "Managing my fleet has never been easier. Real-time insights are game-changing.",
    rating: 5
  },
  {
    name: "Grace N.",
    role: "Student",
    content: "The digital wallet is so convenient. I never carry cash for transport anymore.",
    rating: 5
  }
];

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image with Enhanced Overlay */}
        <div 
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${heroBg})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat"
          }}
        >
          {/* Enhanced gradient overlay for better text readability */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/80 via-slate-800/75 to-blue-900/80" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>
        
        {/* Content */}
        <div className="container mx-auto px-4 pt-20 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="space-y-12"
            >
              {/* Main Heading */}
              <h1 className="text-5xl md:text-7xl lg:text-8xl font-extrabold text-white leading-none tracking-tight">
                Your Journey,{" "}
                <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
                  Simplified
                </span>
              </h1>

              {/* Subtitle */}
              <p className="text-xl md:text-2xl text-gray-200 max-w-3xl mx-auto leading-relaxed font-light mb-20">
                Track buses in real-time, book trips instantly, and manage your travel wallet. 
                Experience the future of public transportation today.
              </p>
            </motion.div>

            {/* Enhanced Stats Section */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="grid grid-cols-2 md:grid-cols-4 gap-8 p-8 rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl mt-16"
            >
              {stats.map((stat, index) => (
                <motion.div 
                  key={index} 
                  className="text-center"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 + index * 0.1 }}
                >
                  <p className="text-3xl md:text-5xl font-bold text-white mb-2 bg-gradient-to-b from-white to-gray-300 bg-clip-text text-transparent">
                    {stat.value}
                  </p>
                  <p className="text-sm md:text-base text-gray-300 font-medium">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Floating Elements for Visual Interest */}
        <div className="absolute top-20 left-10 w-20 h-20 bg-blue-400/20 rounded-full blur-xl animate-pulse hidden lg:block" />
        <div className="absolute top-40 right-20 w-32 h-32 bg-purple-400/20 rounded-full blur-xl animate-pulse hidden lg:block" />
        <div className="absolute bottom-40 left-20 w-16 h-16 bg-cyan-400/20 rounded-full blur-xl animate-pulse hidden lg:block" />
      </section>

      {/* Live Map Section */}
      <section id="map" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4">Live Map</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Track Buses in{" "}
              <span className="text-gradient">Real-Time</span>
            </h2>
            <p className="text-muted-foreground">
              See exactly where your bus is and when it will arrive with our live tracking map.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Map className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Interactive Map</h3>
                  <p className="text-muted-foreground">View all buses moving in real-time on an interactive map with route overlays.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Navigation className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">GPS Tracking</h3>
                  <p className="text-muted-foreground">Accurate GPS positioning updates every few seconds for precise location data.</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-primary/10 to-accent/10 rounded-2xl p-8 text-center">
              <Map className="w-24 h-24 mx-auto mb-4 text-primary" />
              <p className="text-muted-foreground">Interactive map component will be displayed here</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bus Tracking Section */}
      <section id="tracking" className="py-24 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4">Bus Tracking</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Never Miss{" "}
              <span className="text-gradient">Your Bus</span>
            </h2>
            <p className="text-muted-foreground">
              Get precise arrival times and track your specific bus from pickup to destination.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card variant="interactive" className="h-full">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <Bus className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Live ETAs</h3>
                <p className="text-muted-foreground text-sm">Get accurate arrival times updated in real-time based on current traffic and location.</p>
              </CardContent>
            </Card>
            <Card variant="interactive" className="h-full">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <Route className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Route Progress</h3>
                <p className="text-muted-foreground text-sm">See exactly where your bus is on its route and how many stops remain.</p>
              </CardContent>
            </Card>
            <Card variant="interactive" className="h-full">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <Zap className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Instant Notifications</h3>
                <p className="text-muted-foreground text-sm">Get alerts when your bus is approaching or if there are any delays.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Traffic Info Section */}
      <section id="traffic" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4">Traffic Information</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Stay Ahead of{" "}
              <span className="text-gradient">Traffic</span>
            </h2>
            <p className="text-muted-foreground">
              Real-time traffic updates help you plan better routes and avoid delays.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="bg-gradient-to-br from-orange-500/10 to-red-500/10 rounded-2xl p-8 text-center">
              <AlertTriangle className="w-24 h-24 mx-auto mb-4 text-orange-500" />
              <p className="text-muted-foreground">Traffic alerts and road conditions display</p>
            </div>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Real-Time Updates</h3>
                  <p className="text-muted-foreground">Get instant traffic alerts for accidents, road closures, and congestion.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Route className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Alternative Routes</h3>
                  <p className="text-muted-foreground">Smart suggestions for faster routes when traffic conditions change.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Payment Services Section */}
      <section id="payment" className="py-24 bg-secondary/50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4">Payment Services</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Seamless{" "}
              <span className="text-gradient">Digital Payments</span>
            </h2>
            <p className="text-muted-foreground">
              Pay for your trips instantly with our secure digital wallet and multiple payment options.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            <Card variant="interactive" className="h-full">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <Wallet className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Digital Wallet</h3>
                <p className="text-muted-foreground text-sm">Top up your balance and pay for trips instantly without cash.</p>
              </CardContent>
            </Card>
            <Card variant="interactive" className="h-full">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <CreditCard className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Multiple Options</h3>
                <p className="text-muted-foreground text-sm">Pay with Mobile Money, bank cards, or cash at authorized points.</p>
              </CardContent>
            </Card>
            <Card variant="interactive" className="h-full">
              <CardContent className="p-6">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">Secure Transactions</h3>
                <p className="text-muted-foreground text-sm">Bank-level security ensures your money and data are always protected.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Routes Section */}
      <section id="routes" className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4">Routes</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Smart Route{" "}
              <span className="text-gradient">Planning</span>
            </h2>
            <p className="text-muted-foreground">
              Find the best routes with accurate schedules, prices, and travel times.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Route className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Optimized Routes</h3>
                  <p className="text-muted-foreground">AI-powered route suggestions based on traffic, weather, and historical data.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Clock className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Schedule Information</h3>
                  <p className="text-muted-foreground">Complete timetables with first and last bus times for every route.</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Wallet className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">Fare Information</h3>
                  <p className="text-muted-foreground">Transparent pricing with no hidden costs and discounts for regular travelers.</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl p-8 text-center">
              <Route className="w-24 h-24 mx-auto mb-4 text-blue-500" />
              <p className="text-muted-foreground">Route planning interface will be displayed here</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <Badge variant="outline" className="mb-4">Testimonials</Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Loved by{" "}
              <span className="text-gradient">Thousands</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card variant="elevated" className="h-full">
                  <CardContent className="p-6">
                    <div className="flex gap-1 mb-4">
                      {Array.from({ length: testimonial.rating }).map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                      ))}
                    </div>
                    <p className="text-foreground mb-4">"{testimonial.content}"</p>
                    <div>
                      <p className="font-semibold">{testimonial.name}</p>
                      <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 gradient-hero">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
              Ready to Transform Your Commute?
            </h2>
            <p className="text-primary-foreground/80 mb-8">
              Join thousands of smart travelers who have already made the switch. 
              It's free to get started.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button variant="accent" size="xl" asChild>
                <Link to="/signup">
                  Create Free Account
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <Bus className="w-5 h-5 text-primary-foreground" />
                </div>
                <span className="text-xl font-bold">Travella</span>
              </div>
              <p className="text-muted-foreground text-sm">
                Smart transportation for smart cities. Track, book, and travel with ease.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/map" className="hover:text-foreground transition-colors">Live Map</Link></li>
                <li><Link to="/tracking" className="hover:text-foreground transition-colors">Bus Tracking</Link></li>
                <li><Link to="/traffic" className="hover:text-foreground transition-colors">Traffic Info</Link></li>
                <li><Link to="/payment" className="hover:text-foreground transition-colors">Payments</Link></li>
                <li><Link to="/routes" className="hover:text-foreground transition-colors">Routes</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-foreground transition-colors">About</Link></li>
                <li><Link to="#" className="hover:text-foreground transition-colors">Blog</Link></li>
                <li><Link to="#" className="hover:text-foreground transition-colors">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="#" className="hover:text-foreground transition-colors">Help Center</Link></li>
                <li><Link to="#" className="hover:text-foreground transition-colors">Contact</Link></li>
                <li><Link to="#" className="hover:text-foreground transition-colors">Privacy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 text-center text-sm text-muted-foreground">
            <p>&copy; 2024 Travella. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
