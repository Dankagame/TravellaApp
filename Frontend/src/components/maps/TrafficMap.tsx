import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker } from "react-leaflet";
import { LatLngExpression, divIcon } from "leaflet";
import "leaflet/dist/leaflet.css";
import { AlertTriangle, Construction, Car, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { renderToString } from "react-dom/server";

interface TrafficIncident {
  id: string;
  type: "accident" | "construction" | "congestion" | "road_closure";
  severity: "high" | "medium" | "low";
  title: string;
  location: string;
  position: LatLngExpression;
  description: string;
  impact: string;
  affectedRoutes: string[];
  affectedBuses: string[];
  reportedAt: string;
  estimatedClearance: string;
}

interface TrafficMapProps {
  incidents: TrafficIncident[];
  onIncidentSelect?: (incident: TrafficIncident) => void;
  selectedIncidentId?: string;
}

// Rwanda coordinates - centered on Kigali
const center: LatLngExpression = [-1.9403, 29.8739]; // Kigali city center
const rwandaBounds: [[number, number], [number, number]] = [
  [-2.8, 28.8], // Southwest corner
  [-1.0, 31.0]  // Northeast corner
];

const createTrafficIcon = (type: string, severity: string) => {
  const colors = {
    accident: severity === "high" ? "#EF4444" : severity === "medium" ? "#F59E0B" : "#FCD34D",
    construction: "#F59E0B",
    congestion: severity === "high" ? "#EF4444" : "#F59E0B",
    road_closure: "#DC2626"
  };
  
  const icons = {
    accident: AlertTriangle,
    construction: Construction,
    congestion: Car,
    road_closure: AlertTriangle
  };
  
  const IconComponent = icons[type as keyof typeof icons] || AlertTriangle;
  const color = colors[type as keyof typeof colors] || "#EF4444";
  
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
        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
        border: "3px solid white"
      }}>
        <IconComponent style={{ width: "20px", height: "20px", color: "white" }} />
      </div>
    ),
    className: "custom-traffic-icon",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

const TrafficMap = ({ incidents, onIncidentSelect, selectedIncidentId }: TrafficMapProps) => {
  const MapController = ({ center }: { center: LatLngExpression }) => {
    const map = useMap();
    useEffect(() => {
      map.setView(center, 13);
      map.setMaxBounds(rwandaBounds);
    }, [center, map]);
    return null;
  };

  const getSeverityColor = (severity: string) => {
    switch(severity) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-orange-500';
      case 'low': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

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
        
        {/* Render Traffic Incidents */}
        {incidents.map((incident) => (
          <Marker
            key={incident.id}
            position={incident.position}
            icon={createTrafficIcon(incident.type, incident.severity)}
            eventHandlers={{
              click: () => onIncidentSelect?.(incident)
            }}
          >
            <Popup>
              <div className="p-3 min-w-[280px]">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-foreground">{incident.title}</h3>
                    <p className="text-sm text-muted-foreground">{incident.location}</p>
                  </div>
                  <Badge variant={
                    incident.severity === "high" ? "destructive" : 
                    incident.severity === "medium" ? "secondary" : 
                    "outline"
                  }>
                    {incident.severity}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">{incident.description}</p>
                  
                  <div className="flex items-center justify-between text-sm pt-2 border-t">
                    <span className="text-muted-foreground">Impact:</span>
                    <span className="font-medium text-red-600">{incident.impact}</span>
                  </div>
                  
                  {incident.affectedBuses && incident.affectedBuses.length > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-xs text-muted-foreground mb-1">Affected Buses:</p>
                      <div className="flex flex-wrap gap-1">
                        {incident.affectedBuses.slice(0, 3).map((bus) => (
                          <Badge key={bus} variant="outline" className="text-xs">
                            {bus}
                          </Badge>
                        ))}
                        {incident.affectedBuses.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{incident.affectedBuses.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
                    <span>Reported: {incident.reportedAt}</span>
                    <span>Clear: {incident.estimatedClearance}</span>
                  </div>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur-sm rounded-lg p-3 border border-border shadow-lg z-[1000] max-w-[200px]">
        <p className="text-xs font-medium mb-2">Traffic Incidents</p>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <span>High Severity</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Medium Severity</span>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full bg-yellow-500" />
            <span>Low Severity</span>
          </div>
        </div>
        
        <div className="mt-3 pt-2 border-t border-border/50">
          <p className="text-xs font-medium mb-2">Types</p>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs">
              <AlertTriangle className="w-3 h-3 text-red-500" />
              <span>Accident</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Construction className="w-3 h-3 text-orange-500" />
              <span>Construction</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <Car className="w-3 h-3 text-yellow-500" />
              <span>Congestion</span>
            </div>
          </div>
        </div>
        
        <div className="mt-3 pt-2 border-t border-border/50">
          <p className="text-xs text-muted-foreground">
            {incidents.length} active incidents
          </p>
          <p className="text-xs text-muted-foreground">
            Kigali • Live Traffic
          </p>
        </div>
      </div>
    </div>
  );
};

export default TrafficMap;


