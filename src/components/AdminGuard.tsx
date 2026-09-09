import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert, Lock, Home, ShieldCheck } from 'lucide-react';

export const AdminGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center space-y-4 font-sans">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin shadow-sm" />
        <div className="flex items-center gap-2 text-xs font-mono font-bold text-brand-700 uppercase tracking-wider">
          <ShieldCheck className="w-4 h-4 text-brand-600" />
          Verifying Admin Authorization & Security Credentials...
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] max-w-xl mx-auto my-12 px-4 flex flex-col items-center justify-center text-center font-sans">
        <div className="bg-white p-8 sm:p-10 rounded-2xl border border-red-100 shadow-xl space-y-6 w-full">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
            <ShieldAlert className="w-8 h-8" />
          </div>
          
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold bg-red-50 text-red-600 border border-red-200 px-3 py-1 rounded-full uppercase tracking-widest inline-block">
              403 Forbidden • Authentication Required
            </span>
            <h1 className="text-2xl font-serif font-bold text-gray-950 pt-1">
              Access Denied: Admin Panel Secured
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 font-light leading-relaxed max-w-md mx-auto">
              You must sign in with your ID & Password to view or manage the merchant control panel. Unauthenticated guest visitors cannot access <code className="bg-gray-100 text-red-600 font-mono px-1.5 py-0.5 rounded text-xs">/admin</code> without credentials.
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/login')}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs py-3 px-6 rounded-xl transition-all shadow cursor-pointer flex items-center justify-center gap-2"
            >
              <Lock className="w-4 h-4" /> Admin Sign In
            </button>
            <button
              onClick={() => navigate('/store')}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold text-xs py-3 px-6 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" /> Return to Store
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
