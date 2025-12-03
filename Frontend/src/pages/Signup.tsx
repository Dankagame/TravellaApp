import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Bus, Eye, EyeOff, ArrowLeft, CheckCircle2, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import ApiConfig from "@/ApiConfing/ApiConfig";

const Signup = () => {
  const [formData, setFormData] = useState({
    // Passenger fields
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    
    // Operator specific fields (matching backend schema)
    companyName: "",
    licenseNumber: "",
    businessRegistration: "",
    
    // Address fields (nested in backend)
    street: "",
    city: "",
    district: "",
    country: "Rwanda",
    
    // Contact person fields (nested in backend)
    contactPersonName: "",
    contactPersonTitle: "",
    contactPersonPhone: "",
    contactPersonEmail: "",
    
    // Operating license fields (nested in backend)
    operatingLicenseNumber: "",
    licenseIssuedDate: "",
    licenseExpiryDate: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState("passenger");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const validateForm = () => {
    // Basic validation
    if (userType === "passenger") {
      if (!formData.name.trim()) return "Full name is required";
      if (!formData.email.trim()) return "Email is required";
      if (!formData.phone.trim()) return "Phone number is required";
    } else {
      // Operator validation - required fields
      if (!formData.companyName.trim()) return "Company name is required";
      if (!formData.email.trim()) return "Email is required";
      if (!formData.phone.trim()) return "Phone number is required";
      if (!formData.street.trim()) return "Street address is required";
      if (!formData.city.trim()) return "City is required";
      if (!formData.district.trim()) return "District is required";
      
      // Validate Rwanda phone format for operators
      const phoneRegex = /^(\+250|0)?[7][0-9]{8}$/;
      if (!phoneRegex.test(formData.phone.replace(/\s/g, ''))) {
        return "Please enter a valid Rwanda phone number (e.g., +250 788 123 456)";
      }
    }

    if (!formData.password) return "Password is required";
    if (formData.password.length < 6) return "Password must be at least 6 characters";
    if (formData.password !== formData.confirmPassword) return "Passwords don't match";
    if (!acceptTerms) return "You must accept the terms and conditions";

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) return "Please enter a valid email address";

    return null;
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      let response;

      if (userType === "passenger") {
        // Register passenger
        response = await ApiConfig.registerUser({
          fullName: formData.name,
          email: formData.email.toLowerCase(),
          password: formData.password,
          phone: formData.phone,
        });
      } else {
        // Register operator - structure data according to backend schema
        const operatorData = {
          companyName: formData.companyName,
          email: formData.email.toLowerCase(),
          password: formData.password,
          phone: formData.phone,
          licenseNumber: formData.licenseNumber || undefined,
          businessRegistration: formData.businessRegistration || undefined,
          address: {
            street: formData.street,
            city: formData.city,
            district: formData.district,
            country: formData.country
          },
          contactPerson: formData.contactPersonName ? {
            name: formData.contactPersonName,
            title: formData.contactPersonTitle || undefined,
            phone: formData.contactPersonPhone || undefined,
            email: formData.contactPersonEmail || undefined
          } : undefined,
          operatingLicense: formData.operatingLicenseNumber ? {
            licenseNumber: formData.operatingLicenseNumber,
            issuedDate: formData.licenseIssuedDate || undefined,
            expiryDate: formData.licenseExpiryDate || undefined
          } : undefined
        };

        response = await ApiConfig.registerOperator(operatorData);
      }

      if (response.success) {
        toast({
          title: "Account Created Successfully! 🎉",
          description: `Welcome to Travella! You can now sign in to your ${userType} account.`,
        });

        // Navigate to login page
        navigate("/login", {
          state: {
            message: "Account created successfully! Please sign in to continue.",
            email: formData.email,
          },
        });
      } else {
        throw new Error(response.message || 'Registration failed');
      }
    } catch (error: any) {
      console.error('Signup error:', error);
      setError(error.message || 'An error occurred during registration');
      toast({
        title: "Registration Failed",
        description: error.message || 'Please check your information and try again.',
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const benefits = [
    "Track buses in real-time",
    "Instant digital payments",
    "View trip history & analytics",
    "Receive traffic alerts"
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left side - Benefits */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-500 to-teal-600 p-12 flex-col justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-20 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-20 right-20 w-80 h-80 rounded-full bg-teal-400 blur-3xl" />
        </div>
        
        <div className="relative z-10 max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center">
              <Bus className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-white">Travella</span>
          </div>
          
          <h1 className="text-4xl font-bold text-white mb-4">
            Start Your Smart Travel Journey
          </h1>
          <p className="text-white/70 mb-8">
            Join thousands of users enjoying seamless public transportation.
          </p>

          <div className="space-y-4">
            {benefits.map((benefit, index) => (
              <div
                key={index}
                className="flex items-center gap-3 animate-in fade-in slide-in-from-left"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CheckCircle2 className="w-5 h-5 text-teal-300" />
                <span className="text-white/90">{benefit}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 lg:p-12">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-8 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to home
          </Link>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Create your account</CardTitle>
              <CardDescription>Get started with Travella today</CardDescription>
            </CardHeader>
            <CardContent>
              {/* User Type Toggle */}
              <div className="flex rounded-lg bg-gray-100 p-1 mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setUserType("passenger");
                    setError(null);
                  }}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                    userType === "passenger" 
                      ? "bg-white text-gray-900 shadow-sm" 
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  disabled={isLoading}
                >
                  Passenger
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserType("operator");
                    setError(null);
                  }}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
                    userType === "operator" 
                      ? "bg-white text-gray-900 shadow-sm" 
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                  disabled={isLoading}
                >
                  Operator
                </button>
              </div>

              <form onSubmit={handleSignup} className="space-y-4">
                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {userType === "operator" ? (
                  // Operator Form Fields - Matching Backend Schema
                  <>
                    {/* Required Company Information */}
                    <div className="space-y-2">
                      <Label htmlFor="companyName">Company Name *</Label>
                      <Input
                        id="companyName"
                        placeholder="Kigali City Transport"
                        value={formData.companyName}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Company Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="info@kigalitransport.rw"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Company Phone *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+250 788 123 456"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>

                    {/* Address Information */}
                    <div className="space-y-2">
                      <Label htmlFor="street">Street Address *</Label>
                      <Input
                        id="street"
                        placeholder="KG 123 St"
                        value={formData.street}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          placeholder="Kigali"
                          value={formData.city}
                          onChange={handleChange}
                          required
                          disabled={isLoading}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="district">District *</Label>
                        <Input
                          id="district"
                          placeholder="Gasabo"
                          value={formData.district}
                          onChange={handleChange}
                          required
                          disabled={isLoading}
                        />
                      </div>
                    </div>

                    {/* Optional License Information */}
                    <div className="space-y-2">
                      <Label htmlFor="licenseNumber">Business License Number</Label>
                      <Input
                        id="licenseNumber"
                        placeholder="BL2024001"
                        value={formData.licenseNumber}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="businessRegistration">Business Registration Number</Label>
                      <Input
                        id="businessRegistration"
                        placeholder="BRN2024001"
                        value={formData.businessRegistration}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>

                    {/* Contact Person (Optional) */}
                    <div className="space-y-2">
                      <Label htmlFor="contactPersonName">Contact Person Name</Label>
                      <Input
                        id="contactPersonName"
                        placeholder="John Doe"
                        value={formData.contactPersonName}
                        onChange={handleChange}
                        disabled={isLoading}
                      />
                    </div>

                    {/* Password Section */}
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          disabled={isLoading}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          disabled={isLoading}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password *</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </>
                ) : (
                  // Passenger Form Fields
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+250 7XX XXX XXX"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          value={formData.password}
                          onChange={handleChange}
                          required
                          disabled={isLoading}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                          disabled={isLoading}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password</Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                        disabled={isLoading}
                      />
                    </div>
                  </>
                )}
                
                <div className="flex items-start gap-2">
                  <Checkbox 
                    id="terms" 
                    checked={acceptTerms}
                    onCheckedChange={(checked) => setAcceptTerms(checked === true)}
                    disabled={isLoading}
                  />
                  <label htmlFor="terms" className="text-sm text-gray-600 leading-tight">
                    I agree to the{" "}
                    <a href="/terms" className="text-teal-600 hover:underline">Terms of Service</a>
                    {" "}and{" "}
                    <a href="/privacy" className="text-teal-600 hover:underline">Privacy Policy</a>
                  </label>
                </div>

                <Button 
                  type="submit"
                  className="w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white font-semibold" 
                  disabled={isLoading}
                >
                  {isLoading ? "Creating account..." : "Create account"}
                </Button>
              </form>

              <div className="mt-6 text-center text-sm text-gray-600">
                Already have an account?{" "}
                <Link to="/login" className="text-teal-600 font-medium hover:underline">
                  Sign in
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Signup;