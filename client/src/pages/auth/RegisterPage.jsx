/**
 * ============================================================================
 * FILE: client/src/pages/auth/RegisterPage.jsx
 * PURPOSE: Citizen Account Registration page. Persists new user in MongoDB
 *          Atlas with bcrypt password hashing and signs them in via JWT.
 * ============================================================================
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Landmark, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phoneNumber: '',
    village: 'Rampur Gram Panchayat',
    ward: 'Ward 1',
    password: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
      navigate('/citizen/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f4ed] p-6">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl border border-[#ebe3d3] p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="rounded-xl bg-[#e6f0db] p-2.5">
            <Landmark className="w-6 h-6 text-[#4f7a3a]" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Create Citizen Account</h1>
            <p className="text-xs text-gray-500">Join GramConnect to track village issues</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Sita Devi"
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="9876543210"
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="sita@example.com"
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Village / Panchayat</label>
              <input
                type="text"
                value={form.village}
                onChange={(e) => setForm({ ...form, village: e.target.value })}
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Ward Number</label>
              <input
                type="text"
                value={form.ward}
                onChange={(e) => setForm({ ...form, ward: e.target.value })}
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Password (min 6 chars) *</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#4f7a3a] hover:bg-[#3f642c] text-white font-semibold py-3 text-sm shadow-md"
          >
            <span>{submitting ? 'Creating Account...' : 'Register & Continue'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-gray-600">
          Already registered?{' '}
          <Link to="/" className="font-semibold text-[#4f7a3a] hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
