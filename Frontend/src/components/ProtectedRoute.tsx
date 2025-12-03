import { Navigate, useLocation } from "react-router-dom";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { ReactNode } from "react";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: "operator" | "passenger" | "admin";
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const location = useLocation();
  const isAuthenticated = ApiConfig.isAuthenticated();
  const userRole = ApiConfig.getUserRole();

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{ 
          redirectTo: location.pathname,
          message: "Please login to access this page"
        }}
        replace
      />
    );
  }

  // If role is required, check if user has the correct role
  if (requiredRole) {
    const roleMap: Record<string, string> = {
      operator: "Operator",
      passenger: "Passenger",
      admin: "admin"
    };

    const expectedRole = roleMap[requiredRole];
    
    if (userRole !== expectedRole) {
      // Redirect to appropriate dashboard or home
      if (userRole === "Passenger") {
        return <Navigate to="/passenger" replace />;
      } else if (userRole === "Operator") {
        return <Navigate to="/operator" replace />;
      } else {
        return <Navigate to="/" replace />;
      }
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;


