import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Bus, 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Power,
  MoreVertical,
  MapPin,
  Loader2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import ApiConfig from "@/ApiConfing/ApiConfig";

const ManageBuses = () => {
  const [buses, setBuses] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingBus, setEditingBus] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [newBus, setNewBus] = useState({ 
    busNumber: "", 
    plateNumber: "", 
    capacity: "", 
    busType: "standard",
    fuelType: "diesel",
    manufactureYear: new Date().getFullYear().toString(),
    routeId: "none" 
  });
  const { toast } = useToast();

  // Fetch operator's buses
  const fetchBuses = async () => {
    try {
      setIsLoading(true);
      const response = await ApiConfig.getMyBuses();
      if (response.success) {
        setBuses(response.data || []);
      } else {
        throw new Error(response.message || 'Failed to fetch buses');
      }
    } catch (error) {
      console.error('Error fetching buses:', error);
      toast({
        title: "Error",
        description: "Failed to load buses. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch available routes
  const fetchRoutes = async () => {
    try {
      const response = await ApiConfig.getAllRoutes({ status: 'active' });
      if (response.success) {
        setRoutes(response.data || []);
      }
    } catch (error) {
      console.error('Error fetching routes:', error);
    }
  };

  useEffect(() => {
    fetchBuses();
    fetchRoutes();
  }, []);

  const filteredBuses = buses.filter(bus =>
    bus.busNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bus.plateNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    bus.route?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddBus = async () => {
    if (!newBus.busNumber || !newBus.plateNumber || !newBus.capacity) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const busData = {
      busNumber: newBus.busNumber.trim(),
      plateNumber: newBus.plateNumber.trim().toUpperCase(),
      capacity: parseInt(newBus.capacity),
      busType: newBus.busType,
      fuelType: newBus.fuelType,
      manufactureYear: parseInt(newBus.manufactureYear),
      routeId: newBus.routeId === "none" ? null : newBus.routeId
    };

    try {
      setIsCreating(true);
      console.log('Sending bus data:', busData);

      const response = await ApiConfig.createBus(busData);
      
      if (response.success) {
        setBuses(prevBuses => [...prevBuses, response.data]);
        setNewBus({ 
          busNumber: "", 
          plateNumber: "", 
          capacity: "", 
          busType: "standard",
          fuelType: "diesel",
          manufactureYear: new Date().getFullYear().toString(),
          routeId: "none" 
        });
        setIsAddDialogOpen(false);
        toast({
          title: "Bus Added Successfully! 🚌",
          description: `${response.data.busNumber} has been added to your fleet`,
        });
      } else {
        throw new Error(response.message || 'Failed to create bus');
      }
    } catch (error) {
      console.error('Error creating bus:', error);
      console.error('Bus data that failed:', busData);
      toast({
        title: "Error Creating Bus",
        description: error.message || "Failed to create bus. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleEditBus = async () => {
    if (!editingBus) return;

    try {
      const response = await ApiConfig.updateBus(editingBus._id, {
        capacity: parseInt(editingBus.capacity),
        busType: editingBus.busType,
        fuelType: editingBus.fuelType,
        manufactureYear: parseInt(editingBus.manufactureYear),
        routeId: editingBus.routeId || null
      });
      
      if (response.success) {
        setBuses(prevBuses => 
          prevBuses.map(bus => 
            bus._id === editingBus._id ? response.data : bus
          )
        );
        setIsEditDialogOpen(false);
        setEditingBus(null);
        toast({
          title: "Bus Updated Successfully! ✅",
          description: `${response.data.busNumber} has been updated`,
        });
      } else {
        throw new Error(response.message || 'Failed to update bus');
      }
    } catch (error) {
      console.error('Error updating bus:', error);
      toast({
        title: "Error Updating Bus",
        description: error.message || "Failed to update bus. Please try again.",
        variant: "destructive",
      });
    }
  };

  const toggleBusStatus = async (busId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === "active" ? "inactive" : "active";
      const response = await ApiConfig.updateBusStatus(busId, newStatus);
      
      if (response.success) {
        setBuses(prevBuses => 
          prevBuses.map(bus => 
            bus._id === busId ? { ...bus, status: newStatus } : bus
          )
        );
        const bus = buses.find(b => b._id === busId);
        toast({
          title: `Bus ${newStatus === "active" ? "Activated" : "Deactivated"}`,
          description: `${bus?.busNumber} is now ${newStatus}`,
        });
      } else {
        throw new Error(response.message || 'Failed to update bus status');
      }
    } catch (error) {
      console.error('Error updating bus status:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update bus status",
        variant: "destructive",
      });
    }
  };

  const deleteBus = async (busId: string) => {
    try {
      const response = await ApiConfig.deleteBus(busId);
      
      if (response.success) {
        setBuses(prevBuses => prevBuses.filter(bus => bus._id !== busId));
        const bus = buses.find(b => b._id === busId);
        toast({
          title: "Bus Removed",
          description: `${bus?.busNumber} has been removed from your fleet`,
        });
      } else {
        throw new Error(response.message || 'Failed to delete bus');
      }
    } catch (error) {
      console.error('Error deleting bus:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete bus",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout userType="operator">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="operator">
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">Manage Buses</h1>
            <p className="text-muted-foreground">Add, edit, and manage your fleet</p>
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1 md:w-80">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search buses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  variant="hero"
                  onClick={() => {
                    console.log('Add Bus button clicked, opening dialog');
                    setIsAddDialogOpen(true);
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Bus
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Bus</DialogTitle>
                  <DialogDescription>Add a new bus to your fleet</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="busNumber">Bus Number *</Label>
                    <Input
                      id="busNumber"
                      placeholder="e.g., KGL001"
                      value={newBus.busNumber}
                      onChange={(e) => setNewBus({ ...newBus, busNumber: e.target.value })}
                      disabled={isCreating}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="plateNumber">License Plate *</Label>
                    <Input
                      id="plateNumber"
                      placeholder="e.g., RAD 123A"
                      value={newBus.plateNumber}
                      onChange={(e) => setNewBus({ ...newBus, plateNumber: e.target.value })}
                      disabled={isCreating}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="capacity">Capacity *</Label>
                      <Input
                        id="capacity"
                        type="number"
                        placeholder="e.g., 45"
                        value={newBus.capacity}
                        onChange={(e) => setNewBus({ ...newBus, capacity: e.target.value })}
                        disabled={isCreating}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="manufactureYear">Year</Label>
                      <Input
                        id="manufactureYear"
                        type="number"
                        placeholder="2024"
                        value={newBus.manufactureYear}
                        onChange={(e) => setNewBus({ ...newBus, manufactureYear: e.target.value })}
                        disabled={isCreating}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="busType">Bus Type</Label>
                      <Select value={newBus.busType} onValueChange={(value) => setNewBus({ ...newBus, busType: value })} disabled={isCreating}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="standard">Standard</SelectItem>
                          <SelectItem value="luxury">Luxury</SelectItem>
                          <SelectItem value="express">Express</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="fuelType">Fuel Type</Label>
                      <Select value={newBus.fuelType} onValueChange={(value) => setNewBus({ ...newBus, fuelType: value })} disabled={isCreating}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select fuel" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="diesel">Diesel</SelectItem>
                          <SelectItem value="petrol">Petrol</SelectItem>
                          <SelectItem value="electric">Electric</SelectItem>
                          <SelectItem value="hybrid">Hybrid</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="routeId">Assigned Route (Optional)</Label>
                    <Select value={newBus.routeId} onValueChange={(value) => setNewBus({ ...newBus, routeId: value === "none" ? "" : value })} disabled={isCreating}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select route" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Route Assigned</SelectItem>
                        {routes.map((route) => (
                          <SelectItem key={route._id} value={route._id}>
                            {route.name} ({route.startPoint} → {route.endPoint})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isCreating}>
                    Cancel
                  </Button>
                  <Button variant="hero" onClick={handleAddBus} disabled={isCreating}>
                    {isCreating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Add Bus
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Edit Bus Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Bus</DialogTitle>
              <DialogDescription>Update bus information</DialogDescription>
            </DialogHeader>
            {editingBus && (
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bus Number</Label>
                    <Input value={editingBus.busNumber} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>License Plate</Label>
                    <Input value={editingBus.plateNumber} disabled />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="editCapacity">Capacity</Label>
                    <Input
                      id="editCapacity"
                      type="number"
                      value={editingBus.capacity}
                      onChange={(e) => setEditingBus({ ...editingBus, capacity: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="editYear">Year</Label>
                    <Input
                      id="editYear"
                      type="number"
                      value={editingBus.manufactureYear}
                      onChange={(e) => setEditingBus({ ...editingBus, manufactureYear: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bus Type</Label>
                    <Select value={editingBus.busType} onValueChange={(value) => setEditingBus({ ...editingBus, busType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="luxury">Luxury</SelectItem>
                        <SelectItem value="express">Express</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Fuel Type</Label>
                    <Select value={editingBus.fuelType} onValueChange={(value) => setEditingBus({ ...editingBus, fuelType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="diesel">Diesel</SelectItem>
                        <SelectItem value="petrol">Petrol</SelectItem>
                        <SelectItem value="electric">Electric</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Assigned Route</Label>
                  <Select value={editingBus.routeId || "none"} onValueChange={(value) => setEditingBus({ ...editingBus, routeId: value === "none" ? "" : value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select route" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No Route Assigned</SelectItem>
                      {routes.map((route) => (
                        <SelectItem key={route._id} value={route._id}>
                          {route.name} ({route.startPoint} → {route.endPoint})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancel
              </Button>
              <Button variant="hero" onClick={handleEditBus}>
                Update Bus
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <Bus className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{buses.filter(b => b.status === "active").length}</p>
                  <p className="text-sm text-muted-foreground">Active Buses</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Bus className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{buses.filter(b => b.status === "maintenance").length}</p>
                  <p className="text-sm text-muted-foreground">In Maintenance</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <Bus className="w-5 h-5 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{buses.filter(b => b.status === "inactive").length}</p>
                  <p className="text-sm text-muted-foreground">Inactive</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bus List */}
        <Card>
          <CardHeader>
            <CardTitle>Fleet Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Bus</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Plate</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Capacity</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Route</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBuses.map((bus) => (
                    <tr key={bus._id} className="border-b border-border hover:bg-secondary/50 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Bus className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="font-medium">{bus.busNumber}</p>
                            <p className="text-sm text-muted-foreground capitalize">{bus.busType} Bus</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono">{bus.plateNumber}</td>
                      <td className="py-3 px-4">{bus.capacity} seats</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          <span className="text-sm">
                            {bus.route ? `${bus.route.name}` : "Unassigned"}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={
                          bus.status === "active" ? "success" : 
                          bus.status === "maintenance" ? "warning" : "muted"
                        }>
                          {bus.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => {
                              setEditingBus(bus);
                              setIsEditDialogOpen(true);
                            }}>
                              <Edit className="w-4 h-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleBusStatus(bus._id, bus.status)}>
                              <Power className="w-4 h-4 mr-2" />
                              {bus.status === "active" ? "Deactivate" : "Activate"}
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-destructive"
                              onClick={() => deleteBus(bus._id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ManageBuses;
