import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock, Mail, ArrowRight, ShieldCheck, Home } from 'lucide-react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin');
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Invalid email or password combination.');
    } finally {
      setSubmitting(false);
    }
  };



  return (
    <div className="max-w-md mx-auto my-16 px-4 font-sans" id="login-page">
      <div className="bg-white p-8 rounded-2xl border border-brand-100 shadow-lg space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-brand-100 text-brand-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <Lock className="w-5.5 h-5.5" />
          </div>
          <h1 className="text-2xl font-serif font-bold text-gray-950">Dealer & Merchant Sign In</h1>
          <p className="text-xs text-gray-500 font-light">
            Access the HandloomByShravani Control Center to add, edit, or delete listings.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-xs text-red-600 p-3 rounded-lg text-center font-mono">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-gray-400 uppercase">Dealer Email Address</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your-Mail-Id"
                className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4.5 h-4.5" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono font-bold text-gray-400 uppercase">Secure Password</label>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-brand-50/50 border border-brand-100 rounded-xl py-2.5 pl-10 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white text-gray-800"
              />
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4.5 h-4.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 px-4 rounded-xl shadow transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
          >
            {submitting ? 'Authenticating...' : 'Sign In as Dealer'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>



        <div className="border-t border-brand-50 pt-4 text-center">
          <Link to="/store" className="inline-flex items-center gap-1.5 text-xs text-brand-600 hover:underline font-medium">
            <Home className="w-3.5 h-3.5" /> Return to Customer Store
          </Link>
        </div>

      </div>
    </div>
  );
};
