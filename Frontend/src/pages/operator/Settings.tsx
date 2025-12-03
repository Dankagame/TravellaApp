import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  User, 
  Bell, 
  Shield, 
  Smartphone, 
  Moon, 
  Globe,
  HelpCircle,
  LogOut,
  ChevronRight,
  Settings as SettingsIcon,
  Lock,
  Mail,
  Building,
  Phone,
  MapPin,
  Calendar,
  Save,
  RefreshCw,
  Edit,
  AlertTriangle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import ApiConfig from "@/ApiConfing/ApiConfig";
import { useOperatorProfile } from "@/hooks/useOperatorProfile";
import OperatorDebugInfo from "@/components/debug/OperatorDebugInfo";

interface OperatorProfile {
  _id: string;
  companyName: string;
  email: string;
  phone: string;
  address?: {
    street: string;
    city: string;
    district: string;
    country: string;
  };
  contactPerson?: {
    name: string;
    title: string;
    phone: string;
    email: string;
  };
  operatingLicense?: {
    licenseNumber: string;
    issuedDate: string;
    expiryDate: string;
  };
  businessRegistration?: string;
  createdAt: string;
  updatedAt: string;
}

const OperatorSettings = () => {
  const { toast } = useToast();
  
  // Use operator profile hook
  const { 
    profile, 
    loading, 
    error, 
    refetch, 
    updateProfile: updateProfileHook 
  } = useOperatorProfile();
  
  // Local state
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState(false);
  
  // Settings states
  const [notifications, setNotifications] = useState({
    push: true,
    email: true,
    sms: true,
    fleetAlerts: true,
    revenueReports: true,
    maintenanceReminders: true,
    trafficAlerts: true,
    emergencyAlerts: true,
  });
  
  const [preferences, setPreferences] = useState({
    darkMode: false,
    language: "english",
    autoRefresh: true,
    emailReports: true,
  });

  // Form state for profile editing
  const [profileForm, setProfileForm] = useState({
    companyName: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      district: '',
      country: 'Rwanda'
    },
    contactPerson: {
      name: '',
      title: '',
      phone: '',
      email: ''
    },
    operatingLicense: {
      licenseNumber: '',
      issuedDate: '',
      expiryDate: ''
    },
    businessRegistration: ''
  });

  // Initialize form when profile data is available
  useEffect(() => {
    if (profile) {
      setProfileForm({
        companyName: profile.companyName || '',
        email: profile.email || '',
        phone: profile.phone || '',
        address: {
          street: profile.address?.street || '',
          city: profile.address?.city || '',
          district: profile.address?.district || '',
          country: profile.address?.country || 'Rwanda'
        },
        contactPerson: {
          name: profile.contactPerson?.name || '',
          title: profile.contactPerson?.title || '',
          phone: profile.contactPerson?.phone || '',
          email: profile.contactPerson?.email || ''
        },
        operatingLicense: {
          licenseNumber: profile.operatingLicense?.licenseNumber || '',
          issuedDate: profile.operatingLicense?.issuedDate || '',
          expiryDate: profile.operatingLicense?.expiryDate || ''
        },
        businessRegistration: profile.businessRegistration || ''
      });
    }
  }, [profile]);

  // Update operator profile
  const updateProfile = async () => {
    try {
      setSaving(true);
      const success = await updateProfileHook(profileForm);
      
      if (success) {
        setEditMode(false);
        toast({
          title: "Profile Updated",
          description: "Your profile information has been successfully updated.",
        });
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    ApiConfig.logout();
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    });
    window.location.href = "/";
  };

  const handleNotificationChange = (key: string, value: boolean) => {
    setNotifications(prev => ({ ...prev, [key]: value }));
    toast({
      title: "Settings Updated",
      description: "Your notification preferences have been saved.",
    });
  };

  const handlePreferenceChange = (key: string, value: boolean) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    toast({
      title: "Settings Updated",
      description: "Your preferences have been saved.",
    });
  };

  const handleInputChange = (section: string, field: string, value: string) => {
    setProfileForm(prev => ({
      ...prev,
      [section]: {
        ...(prev as any)[section],
        [field]: value
      }
    }));
  };

  const handleBasicInputChange = (field: string, value: string) => {
    setProfileForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (loading) {
    return (
      <DashboardLayout userType="operator">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <RefreshCw className="w-12 h-12 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">Loading settings...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout userType="operator">
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
              <SettingsIcon className="w-6 h-6" />
              Settings
            </h1>
            <p className="text-muted-foreground">Manage your operator profile and application preferences</p>
          </div>
          <Button 
            variant="outline" 
            onClick={refetch}
            disabled={loading}
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          </div>
        )}

        {/* Debug Information */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <OperatorDebugInfo />
        </motion.div>

        {/* Company Overview Card */}
        {profile && !editMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                  <Building className="w-6 h-6" />
                  {profile.companyName}
                </CardTitle>
                <CardDescription className="text-lg">
                  Complete company overview and information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Company Details */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Building className="w-5 h-5 text-primary" />
                      <h4 className="font-semibold text-base">Company Details</h4>
                    </div>
                    <div className="space-y-3">
                      <div className="flex items-start gap-2">
                        <span className="text-sm font-medium text-muted-foreground min-w-[80px]">Name:</span>
                        <span className="text-sm font-medium">{profile.companyName}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Mail className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{profile.email}</span>
                      </div>
                      <div className="flex items-start gap-2">
                        <Phone className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{profile.phone}</span>
                      </div>
                      {profile.businessRegistration && (
                        <div className="flex items-start gap-2">
                          <span className="text-sm font-medium text-muted-foreground min-w-[80px]">Registration:</span>
                          <span className="text-sm font-mono bg-muted px-2 py-1 rounded">
                            {profile.businessRegistration}
                          </span>
                        </div>
                      )}
                      <div className="flex items-start gap-2">
                        <Calendar className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <span className="text-sm">Member since {new Date(profile.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Address Information */}
                  {profile.address && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 mb-3">
                        <MapPin className="w-5 h-5 text-primary" />
                        <h4 className="font-semibold text-base">Address</h4>
                      </div>
                      <div className="space-y-2">
                        <p className="text-sm leading-relaxed">
                          {profile.address.street}
                          <br />
                          {profile.address.city}, {profile.address.district}
                          <br />
                          {profile.address.country}
                        </p>
                        <div className="inline-flex items-center gap-1 bg-primary/10 text-primary px-2 py-1 rounded-md text-xs">
                          {profile.address.city}, {profile.address.district}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Contact & License */}
                  <div className="space-y-6">
                    {/* Contact Person */}
                    {profile.contactPerson && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-3">
                          <User className="w-5 h-5 text-primary" />
                          <h4 className="font-semibold text-base">Contact Person</h4>
                        </div>
                        <div className="space-y-2">
                          <p className="font-medium text-sm">{profile.contactPerson.name}</p>
                          {profile.contactPerson.title && (
                            <p className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded inline-block">
                              {profile.contactPerson.title}
                            </p>
                          )}
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center gap-2">
                              <Phone className="w-3 h-3 text-muted-foreground" />
                              {profile.contactPerson.phone}
                            </div>
                            <div className="flex items-center gap-2">
                              <Mail className="w-3 h-3 text-muted-foreground" />
                              {profile.contactPerson.email}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Operating License */}
                    {profile.operatingLicense && (
                      <div className="space-y-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Lock className="w-5 h-5 text-primary" />
                          <h4 className="font-semibold text-base">Operating License</h4>
                        </div>
                        <div className="space-y-3">
                          <div className="bg-muted/50 p-3 rounded-lg">
                            <div className="text-xs text-muted-foreground">License Number</div>
                            <div className="font-mono font-medium text-sm">
                              {profile.operatingLicense.licenseNumber}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <span className="text-muted-foreground">Issued:</span>
                              <br />
                              <span className="font-medium">
                                {new Date(profile.operatingLicense.issuedDate).toLocaleDateString()}
                              </span>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Expires:</span>
                              <br />
                              <span className="font-medium">
                                {new Date(profile.operatingLicense.expiryDate).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Button */}
                <div className="mt-6 pt-6 border-t">
                  <Button 
                    onClick={() => setEditMode(true)}
                    className="w-full md:w-auto"
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Company Information
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Profile Management Form (Edit Mode Only) */}
        {editMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="border-orange-200 bg-orange-50/50">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-orange-700">
                    <Edit className="w-5 h-5" />
                    Edit Company Profile
                  </CardTitle>
                  <CardDescription>
                    Update your operator company information and contact details
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setEditMode(false)}
                    disabled={saving}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={updateProfile}
                    disabled={saving}
                  >
                    {saving ? (
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4 mr-2" />
                    )}
                    {saving ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      value={profileForm.companyName}
                      onChange={(e) => handleBasicInputChange('companyName', e.target.value)}
                      disabled={!editMode}
                      placeholder="Enter company name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => handleBasicInputChange('email', e.target.value)}
                      disabled={!editMode}
                      placeholder="Enter email address"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => handleBasicInputChange('phone', e.target.value)}
                      disabled={!editMode}
                      placeholder="+250 xxx xxx xxx"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="businessRegistration">Business Registration</Label>
                    <Input
                      id="businessRegistration"
                      value={profileForm.businessRegistration}
                      onChange={(e) => handleBasicInputChange('businessRegistration', e.target.value)}
                      disabled={!editMode}
                      placeholder="Business registration number"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Address Information */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Company Address</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="street">Street Address</Label>
                    <Input
                      id="street"
                      value={profileForm.address.street}
                      onChange={(e) => handleInputChange('address', 'street', e.target.value)}
                      disabled={!editMode}
                      placeholder="Enter street address"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={profileForm.address.city}
                      onChange={(e) => handleInputChange('address', 'city', e.target.value)}
                      disabled={!editMode}
                      placeholder="Enter city"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="district">District</Label>
                    <Input
                      id="district"
                      value={profileForm.address.district}
                      onChange={(e) => handleInputChange('address', 'district', e.target.value)}
                      disabled={!editMode}
                      placeholder="Enter district"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Contact Person */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Contact Person</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="contactName">Name</Label>
                    <Input
                      id="contactName"
                      value={profileForm.contactPerson.name}
                      onChange={(e) => handleInputChange('contactPerson', 'name', e.target.value)}
                      disabled={!editMode}
                      placeholder="Contact person name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactTitle">Title</Label>
                    <Input
                      id="contactTitle"
                      value={profileForm.contactPerson.title}
                      onChange={(e) => handleInputChange('contactPerson', 'title', e.target.value)}
                      disabled={!editMode}
                      placeholder="Job title"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactPhone">Phone</Label>
                    <Input
                      id="contactPhone"
                      type="tel"
                      value={profileForm.contactPerson.phone}
                      onChange={(e) => handleInputChange('contactPerson', 'phone', e.target.value)}
                      disabled={!editMode}
                      placeholder="+250 xxx xxx xxx"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Email</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={profileForm.contactPerson.email}
                      onChange={(e) => handleInputChange('contactPerson', 'email', e.target.value)}
                      disabled={!editMode}
                      placeholder="Contact email"
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Operating License */}
              <div className="space-y-4">
                <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">Operating License</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="licenseNumber">License Number</Label>
                    <Input
                      id="licenseNumber"
                      value={profileForm.operatingLicense.licenseNumber}
                      onChange={(e) => handleInputChange('operatingLicense', 'licenseNumber', e.target.value)}
                      disabled={!editMode}
                      placeholder="License number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="issuedDate">Issued Date</Label>
                    <Input
                      id="issuedDate"
                      type="date"
                      value={profileForm.operatingLicense.issuedDate}
                      onChange={(e) => handleInputChange('operatingLicense', 'issuedDate', e.target.value)}
                      disabled={!editMode}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiryDate">Expiry Date</Label>
                    <Input
                      id="expiryDate"
                      type="date"
                      value={profileForm.operatingLicense.expiryDate}
                      onChange={(e) => handleInputChange('operatingLicense', 'expiryDate', e.target.value)}
                      disabled={!editMode}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        )}

        {/* Notification Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription>
                Configure how you receive alerts and notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Push Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Get instant notifications on your device
                    </p>
                  </div>
                  <Switch
                    checked={notifications.push}
                    onCheckedChange={(checked) => handleNotificationChange('push', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">
                      Receive updates via email
                    </p>
                  </div>
                  <Switch
                    checked={notifications.email}
                    onCheckedChange={(checked) => handleNotificationChange('email', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Fleet Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Notifications about your bus fleet status
                    </p>
                  </div>
                  <Switch
                    checked={notifications.fleetAlerts}
                    onCheckedChange={(checked) => handleNotificationChange('fleetAlerts', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Revenue Reports</p>
                    <p className="text-sm text-muted-foreground">
                      Daily and weekly revenue summaries
                    </p>
                  </div>
                  <Switch
                    checked={notifications.revenueReports}
                    onCheckedChange={(checked) => handleNotificationChange('revenueReports', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Maintenance Reminders</p>
                    <p className="text-sm text-muted-foreground">
                      Bus maintenance schedule alerts
                    </p>
                  </div>
                  <Switch
                    checked={notifications.maintenanceReminders}
                    onCheckedChange={(checked) => handleNotificationChange('maintenanceReminders', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Traffic Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Route traffic and congestion updates
                    </p>
                  </div>
                  <Switch
                    checked={notifications.trafficAlerts}
                    onCheckedChange={(checked) => handleNotificationChange('trafficAlerts', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">Emergency Alerts</p>
                    <p className="text-sm text-muted-foreground">
                      Critical system and security alerts
                    </p>
                  </div>
                  <Switch
                    checked={notifications.emergencyAlerts}
                    onCheckedChange={(checked) => handleNotificationChange('emergencyAlerts', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* App Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5" />
                Dashboard Preferences
              </CardTitle>
              <CardDescription>
                Customize your dashboard experience
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium flex items-center gap-2">
                      <Moon className="w-4 h-4" />
                      Dark Mode
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Switch to dark theme
                    </p>
                  </div>
                  <Switch
                    checked={preferences.darkMode}
                    onCheckedChange={(checked) => handlePreferenceChange('darkMode', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium flex items-center gap-2">
                      <RefreshCw className="w-4 h-4" />
                      Auto Refresh
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Automatically refresh dashboard data
                    </p>
                  </div>
                  <Switch
                    checked={preferences.autoRefresh}
                    onCheckedChange={(checked) => handlePreferenceChange('autoRefresh', checked)}
                  />
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="font-medium flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Email Reports
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Receive weekly summary reports via email
                    </p>
                  </div>
                  <Switch
                    checked={preferences.emailReports}
                    onCheckedChange={(checked) => handlePreferenceChange('emailReports', checked)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Additional Options */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Card>
            <CardHeader>
              <CardTitle>Additional Options</CardTitle>
              <CardDescription>
                More settings and support options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <Lock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">Security & Privacy</p>
                    <p className="text-sm text-muted-foreground">
                      Change password and manage security settings
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg border hover:bg-muted/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                    <HelpCircle className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium">Help & Support</p>
                    <p className="text-sm text-muted-foreground">
                      Get help and contact support
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Account Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">Account Actions</CardTitle>
              <CardDescription>
                Manage your account status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                variant="destructive"
                onClick={handleLogout}
                className="w-full"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {profile && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <Card>
              <CardContent className="pt-6">
                <div className="text-center text-sm text-muted-foreground">
                  <p>Account created: {new Date(profile.createdAt).toLocaleDateString()}</p>
                  <p>Last updated: {new Date(profile.updatedAt).toLocaleDateString()}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default OperatorSettings;