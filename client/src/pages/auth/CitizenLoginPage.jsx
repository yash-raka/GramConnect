/**
 * ============================================================================
 * FILE: client/src/pages/auth/CitizenLoginPage.jsx
 * PURPOSE: Modern split-screen Citizen Login portal with Email/Phone + Password,
 *          JWT authentication, Demo Citizen quick-fill button, link to Register,
 *          and separate navigation link to the Official Admin Login portal.
 * ============================================================================
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Landmark, Mail, Lock, ArrowRight, ShieldCheck, Sparkles, MapPin, Mic } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export function CitizenLoginPage() {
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
      await login({ identifier, password, expectedRole: 'citizen' });
      navigate('/citizen/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCitizen() {
    setIdentifier('citizen@gramconnect.in');
    setPassword('Citizen@123');
    setError('');
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[#f7f4ed]">
      {/* Left Hero Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-[#2b471e] via-[#3f642c] to-[#b57e3a] text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_40%)]" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-2xl bg-white/95 p-3 shadow-lg">
            <Landmark className="w-7 h-7 text-[#3f642c]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">GramConnect</h1>
            <p className="text-xs uppercase tracking-widest text-amber-100/80">
              Digital Rural Governance
            </p>
          </div>
        </div>

        <div className="relative z-10 space-y-6 max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            Powered by MERN Stack &amp; AWS Bedrock AI
          </span>
          <h2 className="text-4xl font-extrabold leading-tight">
            Your voice, directly to your Gram Panchayat.
          </h2>
          <p className="text-white/85 leading-relaxed">
            File geo-tagged complaints in seconds, attach voice notes in any spoken language, and verify resolution with our tamper-proof OTP Satisfaction Lock.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <MapPin className="w-5 h-5 text-amber-300 mb-2" />
              <p className="text-xs font-semibold">GPS Geo-Tagging</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <Mic className="w-5 h-5 text-amber-300 mb-2" />
              <p className="text-xs font-semibold">Multilingual Voice</p>
            </div>
            <div className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <ShieldCheck className="w-5 h-5 text-amber-300 mb-2" />
              <p className="text-xs font-semibold">OTP Verified Close</p>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-white/60">
          GramConnect Civic Governance Platform • 7-Day Auto-Escalation Guarantee
        </p>
      </div>

      {/* Right Login Card */}
      <div className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-[#ebe3d3] p-8">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#5d7f46] mb-1">
              Citizen Portal
            </p>
            <h2 className="text-2xl font-bold text-gray-900">Sign in to your account</h2>
            <p className="text-sm text-gray-500 mt-1">
              Access your dashboard, file complaints, and track live Panchayat updates.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                Email Address or Phone Number
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="citizen@gramconnect.in or 9876543210"
                  className="w-full rounded-xl border border-gray-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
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
                  className="w-full rounded-xl border border-gray-300 pl-10 pr-4 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4f7a3a] hover:bg-[#3f642c] text-white font-semibold py-3 text-sm shadow-md transition-all disabled:opacity-60"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In to Citizen Portal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Credentials Helper */}
          <div className="mt-5 rounded-2xl bg-[#f5f8f2] border border-[#dce8d2] p-3.5 flex items-center justify-between">
            <div className="text-xs text-gray-600">
              <p className="font-semibold text-[#3f642c]">Demo Citizen Account</p>
              <p className="font-mono text-[11px]">citizen@gramconnect.in / Citizen@123</p>
            </div>
            <button
              type="button"
              onClick={fillDemoCitizen}
              className="rounded-lg bg-white border border-[#cfe0c2] px-3 py-1.5 text-xs font-semibold text-[#3f642c] hover:bg-[#ebf3e4]"
            >
              Auto-Fill
            </button>
          </div>

          <div className="mt-6 pt-5 border-t border-gray-100 flex flex-col gap-3 text-center text-xs">
            <p className="text-gray-600">
              New to GramConnect?{' '}
              <Link to="/register" className="font-semibold text-[#4f7a3a] hover:underline">
                Create a Citizen Account
              </Link>
            </p>
            <Link
              to="/admin/login"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#efe4cf] text-[#2f3a22] py-2.5 font-semibold hover:bg-[#e5d6ba] transition-colors border border-[#dfd2b8]"
            >
              <ShieldCheck className="w-4 h-4 text-[#4f7a3a]" />
              <span>Are you a Panchayat Official? Admin Login →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
