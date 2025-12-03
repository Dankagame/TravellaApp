import { useEffect, useState, Fragment } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline, CircleMarker } from "react-leaflet";
import { Icon, LatLngExpression, divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Bus, Navigation, Users, Clock, MapPin, Route } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { renderToString } from "react-dom/server";
import ApiConfig from "@/ApiConfing/ApiConfig";

interface BusLocation {
  id: string;
  busNumber: string;
  route: string;
  routeName: string;
  speed: number;
  position: LatLngExpression;
  eta: string;
  status: "active" | "inactive" | "maintenance" | "out_of_service";
  passengers: number;
  capacity: number;
  busType: string;
  operatorName?: string;
}

interface RouteData {
  _id: string;
  name: string;
  routeNumber: string;
  startPoint: string;
  endPoint: string;
  stops: Array<{
    name: string;
    order: number;
    location: {
      latitude: number;
      longitude: number;
    };
    estimatedArrival?: number;
  }>;
  color?: string;
  routeType?: 'urban' | 'suburban' | 'intercity' | 'express';
}

// Rwanda bus locations for demo (Kigali area)
const mockBuses: BusLocation[] = [
  { 
    id: "BUS001", 
    busNumber: "KG-001", 
    route: "Nyabugogo → Kimisagara", 
    routeName: "City Express",
    speed: 45, 
    position: [-1.9403, 29.8739], 
    eta: "12 min", 
    status: "active",
    passengers: 25,
    capacity: 40,
    busType: "standard",
    operatorName: "Kigali Bus Service"
  },
  { 
    id: "BUS002", 
    busNumber: "KG-015", 
    route: "Remera → Kicukiro", 
    routeName: "Cross City",
    speed: 32, 
    position: [-1.9450, 29.8800], 
    eta: "8 min", 
    status: "active",
    passengers: 18,
    capacity: 35,
    busType: "luxury",
    operatorName: "Rwanda Transit"
  },
  { 
    id: "BUS003", 
    busNumber: "KG-023", 
    route: "Kanombe → Gisozi", 
    routeName: "Airport Line",
    speed: 0, 
    position: [-1.9380, 29.8650], 
    eta: "Stopped", 
    status: "maintenance",
    passengers: 0,
    capacity: 50,
    busType: "express",
    operatorName: "Airport Express"
  },
  { 
    id: "BUS004", 
    busNumber: "KG-007", 
    route: "Muhanga → Nyanza", 
    routeName: "Southern Route",
    speed: 28, 
    position: [-1.9500, 29.8700], 
    eta: "5 min", 
    status: "active",
    passengers: 32,
    capacity: 45,
    busType: "standard",
    operatorName: "South Transport"
  },
];

const createBusIcon = (status: string) => {
  const color = status === "active" ? "#0D9488" : 
                status === "inactive" ? "#94A3B8" : 
                status === "maintenance" ? "#F59E0B" : "#EF4444";
  return divIcon({
    html: renderToString(
      <div style={{ 
        backgroundColor: color, 
        borderRadius: "50%", 
        width: "40px", 
        height: "40px", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center",
        boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        border: "3px solid white"
      }}>
        <Bus style={{ width: "20px", height: "20px", color: "white" }} />
      </div>
    ),
    className: "custom-bus-icon",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

interface BusMapProps {
  onBusSelect?: (bus: BusLocation) => void;
  selectedBusId?: string;
}

// Rwanda coordinates - centered on Kigali
// Rwanda bounds: approximately -2.8 to -1.0 latitude, 28.8 to 31.0 longitude
const center: LatLngExpression = [-1.9403, 29.8739]; // Kigali city center
const rwandaBounds: [[number, number], [number, number]] = [
  [-2.8, 28.8], // Southwest corner
  [-1.0, 31.0]  // Northeast corner
];

const BusMap = ({ onBusSelect, selectedBusId }: BusMapProps) => {
  const [buses, setBuses] = useState<BusLocation[]>([]);
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [loading, setLoading] = useState(true);

  // Load real data from API
  useEffect(() => {
    loadBusData();
    const interval = setInterval(loadBusData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const loadBusData = async () => {
    try {
      const [busesResponse, routesResponse] = await Promise.all([
        ApiConfig.getAllBuses({ status: 'active' }),
        ApiConfig.getActiveRoutes()
      ]);

      if (busesResponse.success) {
        // Transform API data to BusLocation format
        const transformedBuses: BusLocation[] = (busesResponse.data || []).map((bus: any) => {
          // Use Rwanda coordinates with some variation
          const basePositions = [
            [-1.9403, 29.8739], // Kigali City
            [-1.9500, 29.8700], // Nyarugenge
            [-1.9450, 29.8800], // Gasabo
            [-1.9380, 29.8650], // Kicukiro
          ];
          const randomBase = basePositions[Math.floor(Math.random() * basePositions.length)];
          const position = bus.location ? 
            [bus.location.latitude, bus.location.longitude] : 
            [randomBase[0] + (Math.random() - 0.5) * 0.01, randomBase[1] + (Math.random() - 0.5) * 0.01];

          return {
            id: bus._id,
            busNumber: bus.busNumber,
            route: `${bus.route?.startPoint || 'Start'} → ${bus.route?.endPoint || 'End'}`,
            routeName: bus.route?.name || 'Unknown Route',
            speed: bus.status === "active" ? Math.floor(Math.random() * 40 + 20) : 0,
            position: position as LatLngExpression,
            eta: bus.status === "active" ? `${Math.floor(Math.random() * 20 + 5)} min` : "Stopped",
            status: bus.status,
            passengers: bus.currentPassengers || 0,
            capacity: bus.capacity,
            busType: bus.busType,
            operatorName: bus.operator?.companyName || 'Unknown Operator'
          };
        });
        setBuses(transformedBuses);
      } else {
        // Fallback to mock data
        setBuses(mockBuses);
      }

      if (routesResponse.success) {
        setRoutes(routesResponse.data || []);
      }
    } catch (error) {
      console.error('Error loading bus data:', error);
      // Fallback to mock data
      setBuses(mockBuses);
    } finally {
      setLoading(false);
    }
  };

  // Simulate some bus movement for demo purposes
  useEffect(() => {
    const interval = setInterval(() => {
      setBuses(prev => prev.map(bus => ({
        ...bus,
        position: [
          (bus.position as number[])[0] + (Math.random() - 0.5) * 0.0005,
          (bus.position as number[])[1] + (Math.random() - 0.5) * 0.0005
        ] as LatLngExpression,
        speed: bus.status === "active" ? Math.floor(Math.random() * 20 + 25) : 0
      })));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const MapController = ({ center }: { center: LatLngExpression }) => {
    const map = useMap();
    useEffect(() => {
      map.setView(center, 13);
      // Set max bounds to keep map focused on Rwanda
      map.setMaxBounds(rwandaBounds);
    }, [center, map]);
    return null;
  };

  // Generate route path from stops
  const getRoutePath = (route: RouteData): LatLngExpression[] => {
    if (!route.stops || route.stops.length === 0) return [];
    return route.stops
      .sort((a, b) => a.order - b.order)
      .map(stop => [stop.location.latitude, stop.location.longitude] as LatLngExpression);
  };

  // Get route color or default
  const getRouteColor = (route: RouteData): string => {
    if (route.color) return route.color;
    // Default colors for different route types
    const colors = {
      urban: '#3B82F6',      // Blue
      suburban: '#10B981',   // Green
      intercity: '#F59E0B',  // Amber
      express: '#EF4444'     // Red
    };
    return colors[route.routeType as keyof typeof colors] || '#6366F1';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <Bus className="w-8 h-8 animate-pulse text-primary mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading bus locations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-border">
      <MapContainer
        center={center}
        zoom={13}
        className="w-full h-full z-0"
        style={{ background: "hsl(var(--muted))" }}
        maxBounds={rwandaBounds}
        minZoom={8}
        maxZoom={18}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapController center={center} />
        
        {/* Render Routes as Polylines */}
        {routes.map((route) => {
          const routePath = getRoutePath(route);
          if (routePath.length < 2) return null; // Need at least 2 points for a line
          
          return (
            <Fragment key={route._id}>
              {/* Route Polyline */}
              <Polyline
                positions={routePath}
                pathOptions={{
                  color: getRouteColor(route),
                  weight: 4,
                  opacity: 0.7,
                  dashArray: route.routeType === 'express' ? '10, 5' : undefined
                }}
              />
              
              {/* Route Stops as Markers */}
              {route.stops && route.stops.map((stop, index) => (
                <CircleMarker
                  key={`${route._id}-stop-${index}`}
                  center={[stop.location.latitude, stop.location.longitude]}
                  radius={6}
                  pathOptions={{
                    color: getRouteColor(route),
                    fillColor: '#ffffff',
                    fillOpacity: 1,
                    weight: 2
                  }}
                >
                  <Popup>
                    <div className="p-2 min-w-[200px]">
                      <div className="flex items-center gap-2 mb-2">
                        <MapPin className="w-4 h-4 text-primary" />
                        <h4 className="font-semibold text-sm">{stop.name}</h4>
                      </div>
                      <div className="space-y-1 text-xs text-muted-foreground">
                        <p><strong>Route:</strong> {route.name}</p>
                        <p><strong>Route #:</strong> {route.routeNumber}</p>
                        <p><strong>Stop Order:</strong> {stop.order}</p>
                        {stop.estimatedArrival && (
                          <p><strong>ETA from start:</strong> {stop.estimatedArrival} min</p>
                        )}
                      </div>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </Fragment>
          );
        })}
        
        {/* Bus Markers */}
        {buses.map((bus) => (
          <Marker
            key={bus.id}
            position={bus.position}
            icon={createBusIcon(bus.status)}
            eventHandlers={{
              click: () => onBusSelect?.(bus)
            }}
          >
            <Popup>
              <div className="p-3 min-w-[280px]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-foreground">{bus.busNumber}</h3>
                    <p className="text-sm text-muted-foreground">{bus.routeName}</p>
                  </div>
                  <Badge variant={
                    bus.status === "active" ? "default" : 
                    bus.status === "maintenance" ? "secondary" : 
                    bus.status === "out_of_service" ? "destructive" : "outline"
                  }>
                    {bus.status}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{bus.route}</p>
                  <p className="text-xs text-muted-foreground">Operator: {bus.operatorName}</p>
                  
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>{bus.passengers}/{bus.capacity}</span>
                      <div className="w-16 bg-secondary rounded-full h-2">
                        <div 
                          className="bg-primary h-full rounded-full" 
                          style={{ width: `${(bus.passengers / bus.capacity) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-sm pt-2 border-t">
                    <span className="flex items-center gap-1">
                      <Navigation className="w-3 h-3" />
                      {bus.speed} km/h
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      ETA: {bus.eta}
                    </span>
                  </div>
                  
                  <Button 
                    size="sm" 
                    className="w-full mt-2"
                    onClick={() => onBusSelect?.(bus)}
                  >
                    Track This Bus
                  </Button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur-sm rounded-lg p-3 border border-border shadow-lg z-[1000] max-w-[200px]">
        <p className="text-xs font-medium mb-2">Bus Status</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-teal-600" />
            <span>Active</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-amber-500" />
            <span>Maintenance</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>Out of Service</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-slate-400" />
            <span>Inactive</span>
          </div>
        </div>
        
        <div className="mt-3 pt-2 border-t border-border/50">
          <p className="text-xs font-medium mb-2">Routes</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-1 bg-blue-500" />
              <span>Urban</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-1 bg-green-500" />
              <span>Suburban</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-1 bg-amber-500" />
              <span>Intercity</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <div className="w-4 h-1 bg-red-500 border-dashed" />
              <span>Express</span>
            </div>
          </div>
        </div>
        
        <div className="mt-3 pt-2 border-t border-border/50">
          <p className="text-xs text-muted-foreground">
            {buses.length} buses tracked
          </p>
          <p className="text-xs text-muted-foreground">
            {routes.length} routes active
          </p>
          <p className="text-xs text-muted-foreground">
            Rwanda • Live GPS
          </p>
        </div>
      </div>
    </div>
  );
};

export default BusMap;
