import React from 'react';
import { AlertTriangle, X, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import authService from '../services/auth';
import { toast } from 'react-toastify';

const ImpersonationBanner = () => {
  const navigate = useNavigate();
  const isImpersonating = authService.isImpersonating();
  const adminInfo = authService.getOriginalAdminInfo();
  const currentUser = authService.getUser();

  if (!isImpersonating) {
    return null;
  }

  const handleSwitchBack = () => {
    try {
      authService.switchBackToAdmin();
      toast.success('Switched back to admin account');
      navigate('/admin');
      window.location.reload(); // Reload to refresh the UI
    } catch (error) {
      console.error('Error switching back:', error);
      toast.error('Failed to switch back to admin');
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 bg-yellow-500 text-white px-4 py-3 shadow-lg z-[60]">
      <div className="max-w-7xl mx-auto flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold">Admin Mode:</span>
            <span>You are currently viewing as</span>
            <span className="font-bold">{currentUser?.name || 'User'}</span>
            <span>({currentUser?.email})</span>
            {adminInfo && (
              <>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline">Admin: {adminInfo.name}</span>
              </>
            )}
          </div>
        </div>
        <button
          onClick={handleSwitchBack}
          className="bg-white text-yellow-600 px-4 py-2 rounded-lg font-semibold hover:bg-yellow-50 transition-colors flex items-center gap-2 flex-shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Switch Back to Admin
        </button>
      </div>
    </div>
  );
};

export default ImpersonationBanner;
