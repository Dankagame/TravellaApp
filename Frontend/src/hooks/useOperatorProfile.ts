import { useState, useEffect } from 'react';
import ApiConfig from '@/ApiConfing/ApiConfig';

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

interface UseOperatorProfileReturn {
  profile: OperatorProfile | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateProfile: (data: Partial<OperatorProfile>) => Promise<boolean>;
}

export const useOperatorProfile = (): UseOperatorProfileReturn => {
  const [profile, setProfile] = useState<OperatorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      // First try to get operator info from token/localStorage
      const currentUser = ApiConfig.getCurrentUser();
      const userInfo = ApiConfig.getUserInfo();
      
      console.log('Current user from localStorage:', currentUser);
      console.log('User info from token:', userInfo);

      // Try to fetch fresh profile data from API
      const response = await ApiConfig.getOperatorProfile();
      
      if (response.success && response.data) {
        setProfile(response.data);
      } else {
        // Fallback to stored user data if API fails
        if (currentUser && currentUser.userType === 'operator') {
          setProfile(currentUser);
        } else if (userInfo && userInfo.userType === 'operator') {
          setProfile(userInfo);
        } else {
          throw new Error(response.message || 'Failed to load operator profile');
        }
      }
    } catch (err: any) {
      console.error('Error fetching operator profile:', err);
      setError(err.message || 'Failed to load operator profile');
      
      // Try fallback to stored data
      const currentUser = ApiConfig.getCurrentUser();
      const userInfo = ApiConfig.getUserInfo();
      
      if (currentUser && currentUser.userType === 'operator') {
        setProfile(currentUser);
        setError(null); // Clear error if we have fallback data
      } else if (userInfo && userInfo.userType === 'operator') {
        setProfile(userInfo);
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updateData: Partial<OperatorProfile>): Promise<boolean> => {
    try {
      const response = await ApiConfig.updateOperatorProfile(updateData);
      
      if (response.success && response.data) {
        setProfile(response.data);
        
        // Update localStorage as well
        localStorage.setItem('user', JSON.stringify(response.data));
        
        return true;
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }
    } catch (err: any) {
      console.error('Error updating operator profile:', err);
      setError(err.message || 'Failed to update profile');
      return false;
    }
  };

  const refetch = async () => {
    await fetchProfile();
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return {
    profile,
    loading,
    error,
    refetch,
    updateProfile
  };
};

export default useOperatorProfile;