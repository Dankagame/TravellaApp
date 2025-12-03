import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ApiConfig from '@/ApiConfing/ApiConfig';
import { User, Database, Key, RefreshCw } from 'lucide-react';

const OperatorDebugInfo = () => {
  const [tokenInfo, setTokenInfo] = useState<any>(null);
  const [userInfo, setUserInfo] = useState<any>(null);
  const [profileInfo, setProfileInfo] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchDebugInfo = () => {
    setLoading(true);
    
    // Get token info
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    const tokenData = ApiConfig.getUserInfo();
    const currentUser = ApiConfig.getCurrentUser();
    
    setTokenInfo({
      hasToken: !!token,
      tokenLength: token?.length || 0,
      tokenPreview: token ? `${token.substring(0, 20)}...` : 'No token',
      decodedToken: tokenData
    });
    
    setUserInfo(currentUser);
    
    // Try to fetch profile
    ApiConfig.getOperatorProfile()
      .then(response => {
        setProfileInfo(response);
      })
      .catch(error => {
        setProfileInfo({ error: error.message });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchDebugInfo();
  }, []);

  return (
    <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Operator Authentication Debug</h3>
        <Button onClick={fetchDebugInfo} disabled={loading} size="sm">
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Token Info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Key className="w-4 h-4" />
              Token Info
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium">Has Token:</span>
              <Badge variant={tokenInfo?.hasToken ? "default" : "destructive"}>
                {tokenInfo?.hasToken ? 'Yes' : 'No'}
              </Badge>
            </div>
            {tokenInfo?.hasToken && (
              <>
                <div className="text-xs">
                  <strong>Length:</strong> {tokenInfo.tokenLength}
                </div>
                <div className="text-xs">
                  <strong>Preview:</strong> {tokenInfo.tokenPreview}
                </div>
                {tokenInfo.decodedToken && (
                  <div className="text-xs">
                    <strong>User Type:</strong> {tokenInfo.decodedToken.userType}
                    <br />
                    <strong>ID:</strong> {tokenInfo.decodedToken.id || tokenInfo.decodedToken.userId}
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* User Info from localStorage */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <User className="w-4 h-4" />
              Stored User
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userInfo ? (
              <div className="text-xs space-y-1">
                <div><strong>Company:</strong> {userInfo.companyName || 'N/A'}</div>
                <div><strong>Email:</strong> {userInfo.email || 'N/A'}</div>
                <div><strong>Type:</strong> {userInfo.userType || 'N/A'}</div>
                <div><strong>ID:</strong> {userInfo._id || userInfo.id || 'N/A'}</div>
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">No stored user data</div>
            )}
          </CardContent>
        </Card>

        {/* Profile API Response */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Database className="w-4 h-4" />
              API Profile
            </CardTitle>
          </CardHeader>
          <CardContent>
            {profileInfo ? (
              <div className="text-xs space-y-1">
                {profileInfo.success ? (
                  <>
                    <Badge variant="default" className="mb-2">Success</Badge>
                    <div><strong>Company:</strong> {profileInfo.data?.companyName || 'N/A'}</div>
                    <div><strong>Email:</strong> {profileInfo.data?.email || 'N/A'}</div>
                    <div><strong>Phone:</strong> {profileInfo.data?.phone || 'N/A'}</div>
                  </>
                ) : (
                  <>
                    <Badge variant="destructive" className="mb-2">Error</Badge>
                    <div className="text-destructive">{profileInfo.message || profileInfo.error || 'Unknown error'}</div>
                  </>
                )}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">Loading...</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default OperatorDebugInfo;