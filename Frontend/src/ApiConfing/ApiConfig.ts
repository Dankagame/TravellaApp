const BASE_URL = 'https://travellabackend.vercel.app/api'; // Update with your actual backend URL

interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    current: number;
    pages: number;
    total: number;
    limit: number;
  };
  error?: string;
  errors?: string[];
}

interface Bus {
  _id: string;
  busNumber: string;
  operatorId: string;
  routeId?: string;
  capacity: number;
  currentPassengers: number;
  status: 'active' | 'inactive' | 'maintenance' | 'out_of_service';
  location?: {
    latitude: number;
    longitude: number;
  };
  busType: 'standard' | 'luxury' | 'express';
  plateNumber: string;
  manufactureYear: number;
  lastMaintenance: string;
  nextMaintenance: string;
  fuelType: 'diesel' | 'petrol' | 'electric' | 'hybrid';
  isActive: boolean;
  operator?: any;
  route?: any;
  createdAt: string;
  updatedAt: string;
}

interface Route {
  _id: string;
  name: string;
  routeNumber: string;
  startPoint: string;
  endPoint: string;
  distance: number;
  estimatedDuration: number;
  fare: number;
  stops: Array<{
    name: string;
    order: number;
    location: {
      latitude: number;
      longitude: number;
    };
    estimatedArrival?: number;
  }>;
  operatingHours: {
    start: string;
    end: string;
  };
  frequency: number;
  status: 'active' | 'inactive' | 'maintenance' | 'suspended';
  routeType: 'urban' | 'suburban' | 'intercity' | 'express';
  color?: string;
  isActive: boolean;
  buses?: Bus[];
  createdAt: string;
  updatedAt: string;
}

// Helper function to get auth token
const getAuthToken = (): string | null => {
  return localStorage.getItem('token') || sessionStorage.getItem('token');
};

// Helper function to create headers
const createHeaders = (includeAuth: boolean = false): HeadersInit => {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (includeAuth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
      console.log('Sending request with token:', token.substring(0, 20) + '...');
    } else {
      console.warn('No authentication token found');
    }
  }

  return headers;
};

// Helper function to handle API responses
const handleResponse = async <T>(response: Response): Promise<T> => {
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Network error' }));
    
    // Handle authentication errors - only logout for specific auth failures
    if (response.status === 401) {
      // Only clear tokens and redirect for specific authentication failures
      if (errorData.message?.includes('Token is not valid') || 
          errorData.message?.includes('No token provided') ||
          errorData.message?.includes('User not found') ||
          errorData.message?.includes('Invalid token') ||
          errorData.message?.includes('jwt malformed')) {
        // Clear tokens and redirect to login
        localStorage.removeItem('token');
        sessionStorage.removeItem('token');
        
        // Show a user-friendly message before redirecting
        console.warn('Authentication expired, redirecting to login...');
        
        // Don't immediately redirect - let the component handle it
        setTimeout(() => {
          if (window.location.pathname !== '/login' && window.location.pathname !== '/signup') {
            window.location.href = '/login';
          }
        }, 1500);
      }
    }
    
    // For 403 errors, don't automatically logout - just throw the error
    if (response.status === 403) {
      console.warn('Access denied:', errorData.message);
    }
    
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }
  return response.json();
};

class ApiConfig {
  // ============ ROUTES API (Public endpoints) ============

  // Get all routes (public)
  static async getAllRoutes(params?: {
    status?: string;
    routeType?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Route[]>> {
    const queryParams = new URLSearchParams();
    if (params?.status) queryParams.append('status', params.status);
    if (params?.routeType) queryParams.append('routeType', params.routeType);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `${BASE_URL}/routes${queryParams.toString() ? `?${queryParams}` : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: createHeaders(false),
    });

    return handleResponse<ApiResponse<Route[]>>(response);
  }

  // Get route by ID (public)
  static async getRouteById(id: string): Promise<ApiResponse<Route>> {
    const response = await fetch(`${BASE_URL}/routes/${id}`, {
      method: 'GET',
      headers: createHeaders(false),
    });

    return handleResponse<ApiResponse<Route>>(response);
  }

  // Get route stops (public)
  static async getRouteStops(id: string): Promise<ApiResponse<Route['stops']>> {
    const response = await fetch(`${BASE_URL}/routes/${id}/stops`, {
      method: 'GET',
      headers: createHeaders(false),
    });

    return handleResponse<ApiResponse<Route['stops']>>(response);
  }

  // Get active routes (public)
  static async getActiveRoutes(): Promise<ApiResponse<Route[]>> {
    const response = await fetch(`${BASE_URL}/routes/active`, {
      method: 'GET',
      headers: createHeaders(false),
    });

    return handleResponse<ApiResponse<Route[]>>(response);
  }

  // ============ ROUTES API (Protected endpoints - Admin only) ============

  // Create route (admin only)
  static async createRoute(routeData: Partial<Route>): Promise<ApiResponse<Route>> {
    const response = await fetch(`${BASE_URL}/routes`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify(routeData),
    });

    return handleResponse<ApiResponse<Route>>(response);
  }

  // Update route (admin only)
  static async updateRoute(id: string, routeData: Partial<Route>): Promise<ApiResponse<Route>> {
    const response = await fetch(`${BASE_URL}/routes/${id}`, {
      method: 'PUT',
      headers: createHeaders(true),
      body: JSON.stringify(routeData),
    });

    return handleResponse<ApiResponse<Route>>(response);
  }

  // Delete route (admin only)
  static async deleteRoute(id: string): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/routes/${id}`, {
      method: 'DELETE',
      headers: createHeaders(true),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // ============ BUSES API (Public endpoints) ============

  // Get all buses (public)
  static async getAllBuses(params?: {
    operatorId?: string;
    routeId?: string;
    status?: string;
    busType?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<Bus[]>> {
    const queryParams = new URLSearchParams();
    if (params?.operatorId) queryParams.append('operatorId', params.operatorId);
    if (params?.routeId) queryParams.append('routeId', params.routeId);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.busType) queryParams.append('busType', params.busType);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const url = `${BASE_URL}/buses${queryParams.toString() ? `?${queryParams}` : ''}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: createHeaders(false),
    });

    return handleResponse<ApiResponse<Bus[]>>(response);
  }

  // Get bus by ID (public)
  static async getBusById(id: string): Promise<ApiResponse<Bus>> {
    const response = await fetch(`${BASE_URL}/buses/${id}`, {
      method: 'GET',
      headers: createHeaders(false),
    });

    return handleResponse<ApiResponse<Bus>>(response);
  }

  // ============ BUSES API (Protected endpoints - Operators only) ============

  // Create bus (operator only)
  static async createBus(busData: Partial<Bus>): Promise<ApiResponse<Bus>> {
    const response = await fetch(`${BASE_URL}/buses`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify(busData),
    });

    return handleResponse<ApiResponse<Bus>>(response);
  }

  // Update bus (operator only)
  static async updateBus(id: string, busData: Partial<Bus>): Promise<ApiResponse<Bus>> {
    const response = await fetch(`${BASE_URL}/buses/${id}`, {
      method: 'PUT',
      headers: createHeaders(true),
      body: JSON.stringify(busData),
    });

    return handleResponse<ApiResponse<Bus>>(response);
  }

  // Update bus status (operator only)
  static async updateBusStatus(id: string, status: Bus['status']): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/buses/${id}/status`, {
      method: 'PATCH',
      headers: createHeaders(true),
      body: JSON.stringify({ status }),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // Update bus location (operator only)
  static async updateBusLocation(
    id: string, 
    location: { latitude: number; longitude: number }
  ): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/buses/${id}/location`, {
      method: 'PATCH',
      headers: createHeaders(true),
      body: JSON.stringify(location),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // Get operator's buses (operator only)
  static async getMyBuses(): Promise<ApiResponse<Bus[]>> {
    const response = await fetch(`${BASE_URL}/buses/operator/my-buses`, {
      method: 'GET',
      headers: createHeaders(true),
    });

    return handleResponse<ApiResponse<Bus[]>>(response);
  }

  // Delete bus (operator only)
  static async deleteBus(id: string): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/buses/${id}`, {
      method: 'DELETE',
      headers: createHeaders(true),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // ============ UTILITY METHODS ============

  // Check if user is authenticated
  static isAuthenticated(): boolean {
    return !!getAuthToken();
  }

  // Get user role from token (you might need to decode JWT)
  static getUserRole(): string | null {
    const token = getAuthToken();
    if (!token) return null;
    
    try {
      // If using JWT, decode it to get role
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.role || null;
    } catch {
      return null;
    }
  }

  // Get user type from token
  static getUserType(): string | null {
    const token = getAuthToken();
    if (!token) return null;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.userType || null;
    } catch {
      return null;
    }
  }

  // Get user info from token
  static getUserInfo(): any | null {
    const token = getAuthToken();
    if (!token) return null;
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch {
      return null;
    }
  }

  // Check if user can access admin routes
  static canAccessAdminRoutes(): boolean {
    return this.getUserRole() === 'admin';
  }

  // Check if user can access operator routes
  static canAccessOperatorRoutes(): boolean {
    return this.getUserType() === 'operator';
  }

  // Check if user can access passenger routes
  static canAccessPassengerRoutes(): boolean {
    return this.getUserType() === 'user';
  }

  // ============ AUTHENTICATION METHODS ============

  // Login user or operator
  static async login(email: string, password: string): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/auth/login`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify({ email, password }),
    });

    const result = await handleResponse<ApiResponse<any>>(response);
    
    // Store token if login is successful
    if (result.success && result.data?.token) {
      localStorage.setItem('token', result.data.token);
      localStorage.setItem('user', JSON.stringify(result.data.user));
    }

    return result;
  }

  // Logout user
  static logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
  }

  // Get current user from localStorage
  static getCurrentUser(): any | null {
    try {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    } catch {
      return null;
    }
  }

  // Register regular user
  static async registerUser(userData: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/auth/register/user`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify(userData),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // Register operator
  static async registerOperator(operatorData: {
    companyName: string;
    email: string;
    password: string;
    phone: string;
    licenseNumber?: string;
    businessRegistration?: string;
    address?: {
      street: string;
      city: string;
      district: string;
      country: string;
    };
    contactPerson?: {
      name?: string;
      title?: string;
      phone?: string;
      email?: string;
    };
    operatingLicense?: {
      licenseNumber?: string;
      issuedDate?: string;
      expiryDate?: string;
    };
  }): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/auth/register/operator`, {
      method: 'POST',
      headers: createHeaders(false),
      body: JSON.stringify(operatorData),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // Get user profile (passengers)
  static async getUserProfile(): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/auth/profile/user`, {
      method: 'GET',
      headers: createHeaders(true),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // Get operator profile
  static async getOperatorProfile(): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/auth/profile/operator`, {
      method: 'GET',
      headers: createHeaders(true),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // Get current user profile (auto-detects user type)
  static async getCurrentProfile(): Promise<ApiResponse<any>> {
    try {
      const userType = this.getUserType();
      
      if (userType === 'user') {
        return await this.getUserProfile();
      } else if (userType === 'operator') {
        return await this.getOperatorProfile();
      } else {
        throw new Error('Invalid user type or token');
      }
    } catch (error: any) {
      return {
        success: false,
        message: error.message || 'Failed to get profile',
        data: null
      };
    }
  }

  // Update user profile (passengers)
  static async updateUserProfile(profileData: {
    fullName?: string;
    email?: string;
    phone?: string;
  }): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/auth/profile/user`, {
      method: 'PUT',
      headers: createHeaders(true),
      body: JSON.stringify(profileData),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // Update operator profile
  static async updateOperatorProfile(profileData: {
    companyName?: string;
    email?: string;
    phone?: string;
    address?: {
      street?: string;
      city?: string;
      district?: string;
      country?: string;
    };
    contactPerson?: {
      name?: string;
      title?: string;
      phone?: string;
      email?: string;
    };
    operatingLicense?: {
      licenseNumber?: string;
      issuedDate?: string;
      expiryDate?: string;
    };
    businessRegistration?: string;
  }): Promise<ApiResponse<any>> {
    const response = await fetch(`${BASE_URL}/auth/profile/operator`, {
      method: 'PUT',
      headers: createHeaders(true),
      body: JSON.stringify(profileData),
    });

    return handleResponse<ApiResponse<any>>(response);
  }

  // ============ LIVE TRACKING METHODS ============

  // Get buses by route for tracking
  static async getBusesByRoute(routeId: string): Promise<ApiResponse<Bus[]>> {
    return this.getAllBuses({ routeId, status: 'active' });
  }

  // Get nearby buses (you might implement this based on user location)
  static async getNearbyBuses(
    latitude: number, 
    longitude: number, 
    radius: number = 5
  ): Promise<ApiResponse<Bus[]>> {
    // This would require a backend endpoint that filters by location
    // For now, get all active buses and filter client-side
    const response = await this.getAllBuses({ status: 'active' });
    
    if (response.success && response.data) {
      // Filter buses within radius (simple distance calculation)
      const nearbyBuses = response.data.filter(bus => {
        if (!bus.location) return false;
        
        const distance = this.calculateDistance(
          latitude, 
          longitude, 
          bus.location.latitude, 
          bus.location.longitude
        );
        
        return distance <= radius;
      });
      
      return { ...response, data: nearbyBuses };
    }
    
    return response;
  }

  // Calculate distance between two points (Haversine formula)
  private static calculateDistance(
    lat1: number, 
    lon1: number, 
    lat2: number, 
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const d = R * c; // Distance in km
    return d;
  }

  private static deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  // ============ CARD API METHODS ============

  // Create card for user
  static async createCard(cardType: string = 'standard'): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/cards/create`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify({ cardType }),
    });
    
    return await handleResponse(response);
  }

  // Get user card details
  static async getCard(): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/cards/details`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    
    return await handleResponse(response);
  }

  // Check card balance
  static async checkCardBalance(): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/cards/balance`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    
    return await handleResponse(response);
  }

  // Top up card balance
  static async topUpCard(amount: number, paymentMethod: string = 'mobile_money'): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/cards/topup`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify({ amount, paymentMethod }),
    });
    
    return await handleResponse(response);
  }

  // Process payment for trip
  static async processPayment(paymentData: {
    routeId: string;
    busId: string;
    amount: number;
    paymentType: 'route' | 'bus';
  }): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/cards/payment`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify(paymentData),
    });
    
    return await handleResponse(response);
  }

  // Get transaction history
  static async getTransactionHistory(params?: {
    page?: number;
    limit?: number;
    type?: 'credit' | 'debit';
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const response = await fetch(`${BASE_URL}/cards/transactions?${queryParams.toString()}`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    
    return await handleResponse(response);
  }

  // Get user analytics
  static async getUserAnalytics(): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/cards/analytics`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    
    return await handleResponse(response);
  }

  // Update card status
  static async updateCardStatus(status: 'active' | 'blocked'): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/cards/status`, {
      method: 'PATCH',
      headers: createHeaders(true),
      body: JSON.stringify({ status }),
    });
    
    return await handleResponse(response);
  }

  // ============ TRAFFIC API METHODS ============

  // Get all traffic reports (public endpoint - no auth required)
  static async getAllTraffic(params?: {
    routeId?: string;
    status?: string;
    isResolved?: boolean;
    severity?: string;
    priority?: string;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    // Use basic headers without authentication for this public endpoint
    const response = await fetch(`${BASE_URL}/traffic?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
    });
    
    return await handleResponse(response);
  }

  // Get active traffic reports (public endpoint - no auth required)
  static async getActiveTraffic(): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/traffic/active`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
    });
    
    return await handleResponse(response);
  }

  // Get traffic by route (public endpoint - no auth required)
  static async getTrafficByRoute(routeId: string): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/traffic/route/${routeId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
    });
    
    return await handleResponse(response);
  }

  // Get traffic by ID (public endpoint - no auth required)
  static async getTrafficById(trafficId: string): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/traffic/${trafficId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
    });
    
    return await handleResponse(response);
  }

  // Create traffic report (requires authentication)
  static async createTrafficReport(trafficData: {
    routeId: string;
    location: string;
    coordinates: {
      latitude: number;
      longitude: number;
    };
    status: 'clear' | 'light' | 'moderate' | 'heavy' | 'blocked';
    severity: number;
    estimatedDelay: number;
    description: string;
    cause: 'accident' | 'construction' | 'weather' | 'event' | 'breakdown' | 'rush_hour' | 'other';
  }): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/traffic`, {
      method: 'POST',
      headers: createHeaders(true),
      body: JSON.stringify(trafficData),
    });
    
    return await handleResponse(response);
  }

  // Update traffic report
  static async updateTrafficReport(trafficId: string, updateData: any): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/traffic/${trafficId}`, {
      method: 'PUT',
      headers: createHeaders(true),
      body: JSON.stringify(updateData),
    });
    
    return await handleResponse(response);
  }

  // Resolve traffic report
  static async resolveTrafficReport(trafficId: string, resolution?: string): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/traffic/${trafficId}/resolve`, {
      method: 'PATCH',
      headers: createHeaders(true),
      body: JSON.stringify({ resolution }),
    });
    
    return await handleResponse(response);
  }

  // Get traffic analytics (public endpoint - no auth required)
  static async getTrafficAnalytics(params?: {
    period?: 'day' | 'week' | 'month' | 'year';
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const response = await fetch(`${BASE_URL}/traffic/analytics?${queryParams.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    return await handleResponse(response);
  }

  // ============ OPERATOR TRANSACTION API METHODS ============

  // Get all transactions for operator (requires operator authentication)
  static async getAllTransactionsForOperator(params?: {
    page?: number;
    limit?: number;
    type?: 'topup' | 'payment' | 'refund' | 'transfer';
    status?: 'pending' | 'completed' | 'failed' | 'cancelled';
    startDate?: string;
    endDate?: string;
    busId?: string;
    routeId?: string;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const response = await fetch(`${BASE_URL}/operator/transactions?${queryParams.toString()}`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    
    return await handleResponse(response);
  }

  // Get transaction analytics for operator
  static async getOperatorTransactionAnalytics(params?: {
    period?: 'day' | 'week' | 'month' | 'year';
    startDate?: string;
    endDate?: string;
  }): Promise<ApiResponse> {
    const queryParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          queryParams.append(key, value.toString());
        }
      });
    }

    const response = await fetch(`${BASE_URL}/operator/transactions/analytics?${queryParams.toString()}`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    
    return await handleResponse(response);
  }

  // Get revenue summary for operator
  static async getOperatorRevenueSummary(): Promise<ApiResponse> {
    const response = await fetch(`${BASE_URL}/operator/revenue/summary`, {
      method: 'GET',
      headers: createHeaders(true),
    });
    
    return await handleResponse(response);
  }
}

export default ApiConfig;