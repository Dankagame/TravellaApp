import { useState, useEffect } from 'react';
import ApiConfig from '@/ApiConfing/ApiConfig';

interface UserProfile {
  id: string;
  fullName?: string;
  email: string;
  role: string;
  createdAt: string;
  operatorDetails?: {
    companyName: string;
    phoneNumber: string;
    operatorId: string;
  };
}

interface UseUserProfileReturn {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateProfile: (data: any) => Promise<boolean>;
}

export const useUserProfile = (): UseUserProfileReturn => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await ApiConfig.getCurrentProfile();

      if (response.success && response.data) {
        setProfile(response.data.user);
        
        // Update stored user data if needed
        const currentUser = ApiConfig.getCurrentUser();
        if (currentUser) {
          const updatedUser = { ...currentUser, ...response.data.user };
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      } else {
        throw new Error(response.message || 'Failed to fetch profile');
      }
    } catch (err: any) {
      console.error('Error fetching profile:', err);
      setError(err.message || 'Failed to fetch profile');
      
      // If token is invalid, clear auth data
      if (err.message?.includes('token') || err.message?.includes('unauthorized')) {
        ApiConfig.logout();
      }
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData: any): Promise<boolean> => {
    try {
      setError(null);
      
      const userType = ApiConfig.getUserType();
      let response;

      if (userType === 'user') {
        response = await ApiConfig.updateUserProfile(profileData);
      } else if (userType === 'operator') {
        response = await ApiConfig.updateOperatorProfile(profileData);
      } else {
        throw new Error('Invalid user type');
      }

      if (response.success) {
        // Refresh profile after update
        await fetchProfile();
        return true;
      } else {
        throw new Error(response.message || 'Failed to update profile');
      }
    } catch (err: any) {
      console.error('Error updating profile:', err);
      setError(err.message || 'Failed to update profile');
      return false;
    }
  };

  const refetch = async () => {
    await fetchProfile();
  };

  useEffect(() => {
    // Only fetch profile if user is authenticated
    if (ApiConfig.isAuthenticated()) {
      fetchProfile();
    } else {
      setIsLoading(false);
    }
  }, []);

  return {
    profile,
    isLoading,
    error,
    refetch,
    updateProfile,
  };
};

export default useUserProfile;