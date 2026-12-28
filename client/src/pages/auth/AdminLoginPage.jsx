/**
 * ============================================================================
 * FILE: client/src/pages/auth/AdminLoginPage.jsx
 * PURPOSE: Official Panchayat / Block Officer Login portal styled with the
 *          same warm GramConnect green, cream, and amber civic theme.
 * ============================================================================
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ identifier, password, expectedRole: 'admin' });
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid official credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoAdmin() {
    setIdentifier('admin@gramconnect.in');
    setPassword('Admin@123');
    setError('');
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f4ed] p-6">
      <div className="w-full max-w-md bg-white border border-[#ebe3d3] rounded-3xl p-8 shadow-xl text-gray-900">
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-2xl bg-[#e6f0db] p-3 text-[#4f7a3a]">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#aa6b28]">
              Official Access
            </p>
            <h1 className="text-2xl font-bold text-[#2f3a22]">Panchayat Admin Portal</h1>
          </div>
        </div>

        <p className="text-xs text-gray-500 mb-6">
          Sign in with your Official Panchayat or State Authority credentials to triage complaints, inspect heat maps, and verify OTP Satisfaction Locks.
        </p>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Official Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@gramconnect.in"
                className="w-full rounded-xl bg-white border border-gray-300 pl-10 pr-4 py-2.5 text-sm text-gray-900 focus:border-[#4f7a3a] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-white border border-gray-300 pl-10 pr-4 py-2.5 text-sm text-gray-900 focus:border-[#4f7a3a] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4f7a3a] hover:bg-[#3f642c] text-white font-semibold py-3 text-sm shadow-md transition-all disabled:opacity-60"
          >
            <span>{submitting ? 'Authenticating...' : 'Enter Admin Command Center'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-5 rounded-2xl bg-[#f5f8f2] border border-[#dce8d2] p-3.5 flex items-center justify-between">
          <div className="text-xs text-gray-600">
            <p className="font-semibold text-[#3f642c]">Demo Admin Account</p>
            <p className="font-mono text-[11px]">admin@gramconnect.in / Admin@123</p>
          </div>
          <button
            type="button"
            onClick={fillDemoAdmin}
            className="rounded-lg bg-white border border-[#cfe0c2] hover:bg-[#ebf3e4] px-3 py-1.5 text-xs font-semibold text-[#3f642c]"
          >
            Auto-Fill
          </button>
        </div>

        <div className="mt-6 pt-5 border-t border-gray-100 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4f7a3a] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Citizen Login Portal</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
