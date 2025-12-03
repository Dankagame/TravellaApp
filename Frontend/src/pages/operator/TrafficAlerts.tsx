import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import ApiConfig from "@/ApiConfing/ApiConfig";
import TrafficManagement from "./TrafficManagement";

const TrafficAlerts = () => {
  return <TrafficManagement />;
};

export default TrafficAlerts;
