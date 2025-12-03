import { ReactNode, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { 
  Bus, 
  Map, 
  Route, 
  Wallet, 
  BarChart3, 
  Settings,
  AlertTriangle, 
  LogOut, 
  Menu, 
  X,
  LayoutDashboard,
  Receipt,
  ChevronLeft,
  User
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useUserProfile } from "@/hooks/useUserProfile";

interface DashboardLayoutProps {
  children: ReactNode;
  userType?: "passenger" | "operator";
}

const passengerMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/passenger" },
  { icon: Map, label: "Live Tracking", path: "/passenger/tracking" },
  { icon: Route, label: "Routes", path: "/passenger/routes" },
  { icon: AlertTriangle, label: "Traffic Info", path: "/passenger/traffic" },
  { icon: Bus, label: "Book a Trip", path: "/passenger/booking" },
  { icon: Wallet, label: "Wallet", path: "/passenger/wallet" },
  { icon: BarChart3, label: "Analytics", path: "/passenger/analytics" },
  { icon: User, label: "Profile", path: "/passenger/profile" },
];

const operatorMenuItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/operator" },
  { icon: Bus, label: "Manage Buses", path: "/operator/buses" },
  { icon: Route, label: "Manage Routes", path: "/operator/routes" },
  { icon: AlertTriangle, label: "Traffic Alerts", path: "/operator/traffic" },
  { icon: Receipt, label: "Transactions", path: "/operator/transactions" },
];

const DashboardLayout = ({ children, userType }: DashboardLayoutProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { profile } = useUserProfile();
  
  // Auto-detect user type from route if not provided
  const detectedUserType = userType || (location.pathname.includes('/operator') ? 'operator' : 'passenger');
  
  const menuItems = detectedUserType === "passenger" ? passengerMenuItems : operatorMenuItems;

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border z-50 flex items-center justify-between px-4">
        <button onClick={() => setMobileOpen(true)} className="p-2">
          <Menu className="w-6 h-6" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Bus className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-bold">Travella</span>
        </div>
        <div className="w-10"></div> {/* Spacer for layout balance */}
      </header>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 bg-foreground/20 backdrop-blur-sm z-50"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="lg:hidden fixed top-0 left-0 bottom-0 w-72 bg-card border-r border-border z-50 p-4"
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <Bus className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <span className="text-xl font-bold">Travella</span>
                </div>
                <button onClick={() => setMobileOpen(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="space-y-1">
                {menuItems.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all",
                      location.pathname === item.path
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <item.icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                ))}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col fixed top-0 left-0 bottom-0 bg-card border-r border-border transition-all duration-300 z-40",
          collapsed ? "w-20" : "w-64"
        )}
      >
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0">
                <Bus className="w-5 h-5 text-primary-foreground" />
              </div>
              {!collapsed && <span className="text-xl font-bold">Travella</span>}
            </div>
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg hover:bg-secondary transition-colors"
            >
              <ChevronLeft className={cn("w-5 h-5 transition-transform", collapsed && "rotate-180")} />
            </button>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group",
                location.pathname === item.path
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && <span className="font-medium">{item.label}</span>}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          <Link
            to={detectedUserType === "operator" ? "/operator/settings" : "/passenger/settings"}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
          >
            <Settings className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="font-medium">Settings</span>}
          </Link>
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-all"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="font-medium">Log out</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "min-h-screen transition-all duration-300 pt-16 lg:pt-0",
        collapsed ? "lg:ml-20" : "lg:ml-64"
      )}>
        {/* Desktop Header */}
        <header className="hidden lg:flex h-16 bg-card border-b border-border items-center justify-between px-6">
          <div>
            <h1 className="text-lg font-semibold capitalize">
              {location.pathname.split("/").pop()?.replace("-", " ") || "Dashboard"}
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 pl-4 border-l border-border">
              <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div className="text-sm">
                <p className="font-medium">
                  {profile?.fullName || profile?.operatorDetails?.companyName || 'User'}
                </p>
                <p className="text-muted-foreground text-xs capitalize">{detectedUserType}</p>
              </div>
            </div>
          </div>
        </header>
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
