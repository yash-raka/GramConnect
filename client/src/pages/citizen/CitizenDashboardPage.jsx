/**
 * ============================================================================
 * FILE: client/src/pages/citizen/CitizenDashboardPage.jsx
 * PURPOSE: Citizen Home Dashboard (/citizen/dashboard). Displays personalized
 *          KPIs, quick action cards, recent complaint updates, and Panchayat
 *          service announcements.
 * ============================================================================
 */

import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  FilePlus2,
  ClipboardList,
  Globe2,
  Clock,
  CheckCircle2,
  RefreshCw,
  BarChart3,
  Megaphone,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchMyTickets } from '../../services/ticketService.js';
import { STATUS_COLORS, STATUS_LABELS } from '../../constants/ticketConstants.js';

export function CitizenDashboardPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyTickets()
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(
    () => ({
      total: tickets.length,
      pending: tickets.filter((t) => t.status === 'pending').length,
      inProgress: tickets.filter((t) => t.status === 'in_progress').length,
      resolved: tickets.filter((t) => t.status === 'resolved').length,
    }),
    [tickets]
  );

  return (
    <DashboardLayout
      title={`Namaste, ${user?.name || 'Citizen'}`}
      subtitle={`${user?.village || 'Gram Panchayat'} • ${user?.ward || ''}`}
    >
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="rounded-3xl bg-gradient-to-r from-[#3f642c] via-[#557d3e] to-[#c78f46] text-white p-6 md:p-8 shadow-lg">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                AI-Assisted Citizen Seva Portal
              </span>
              <h3 className="text-2xl md:text-3xl font-bold">
                Report issues &amp; track real action on the ground.
              </h3>
              <p className="text-sm text-white/85 mt-2">
                Every unresolved complaint automatically escalates to the State Authority after 7 days, and officials need your 6-digit OTP to mark it resolved.
              </p>
            </div>
            <Link
              to="/citizen/file-complaint"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white text-[#2f4b20] font-bold px-6 py-3.5 text-sm shadow-md hover:bg-amber-50 transition-colors flex-shrink-0"
            >
              <FilePlus2 className="w-5 h-5" />
              <span>File New Complaint</span>
            </Link>
          </div>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase">My Complaints</span>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm">
            <div className="flex items-center justify-between text-amber-600 mb-2">
              <span className="text-xs font-semibold uppercase">Pending</span>
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm">
            <div className="flex items-center justify-between text-blue-600 mb-2">
              <span className="text-xs font-semibold uppercase">In Progress</span>
              <RefreshCw className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm">
            <div className="flex items-center justify-between text-emerald-600 mb-2">
              <span className="text-xs font-semibold uppercase">Resolved</span>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-emerald-600">{stats.resolved}</p>
          </div>
        </div>

        {/* Quick Navigation Grid + Panchayat Announcements */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4">
            <Link
              to="/citizen/file-complaint"
              className="group bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm hover:border-[#5d7f46] hover:shadow-md transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-emerald-100 text-[#4f7a3a] flex items-center justify-center mb-4">
                <FilePlus2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 mb-1">Raise Issue</h4>
              <p className="text-xs text-gray-500 mb-3">
                Submit text, photo, GPS pin, or voice note in any language.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4f7a3a] group-hover:translate-x-1 transition-transform">
                Open Form <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link
              to="/citizen/my-tickets"
              className="group bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm hover:border-[#5d7f46] hover:shadow-md transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center mb-4">
                <ClipboardList className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 mb-1">Track My Tickets</h4>
              <p className="text-xs text-gray-500 mb-3">
                View timelines, official remarks, and rate resolved works.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 group-hover:translate-x-1 transition-transform">
                View Status <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>

            <Link
              to="/citizen/community"
              className="group bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm hover:border-[#5d7f46] hover:shadow-md transition-all"
            >
              <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-4">
                <Globe2 className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-gray-900 mb-1">Village Feed</h4>
              <p className="text-xs text-gray-500 mb-3">
                Explore nearby issues on the map &amp; upvote shared concerns.
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 group-hover:translate-x-1 transition-transform">
                Explore Map <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          </div>

          {/* Panchayat Announcements */}
          <div className="bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm">
            <div className="flex items-center gap-2 text-[#4f7a3a] font-bold text-sm mb-3">
              <Megaphone className="w-4 h-4" />
              <span>Panchayat Notice Board</span>
            </div>
            <ul className="space-y-3 text-xs text-gray-600">
              <li className="p-3 rounded-xl bg-[#faf7f0] border border-[#eee6d6]">
                <p className="font-semibold text-gray-800">Water Tank Maintenance — Ward 2 &amp; 4</p>
                <p className="mt-1">Pipeline chlorination scheduled this Sunday 7 AM – 10 AM.</p>
              </li>
              <li className="p-3 rounded-xl bg-[#faf7f0] border border-[#eee6d6]">
                <p className="font-semibold text-gray-800">Satisfaction Lock Active</p>
                <p className="mt-1">Never share your 6-digit OTP unless the work is verified on site.</p>
              </li>
            </ul>
          </div>
        </div>

        {/* Recent Complaints Preview */}
        <div className="bg-white rounded-2xl p-6 border border-[#ebe3d3] shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900">Your Recent Complaints</h3>
            <Link to="/citizen/my-tickets" className="text-xs font-semibold text-[#4f7a3a] hover:underline">
              View All →
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Loading your complaints...</p>
          ) : tickets.length === 0 ? (
            <p className="text-sm text-gray-500">
              You haven&apos;t filed any complaints yet. Click &ldquo;File New Complaint&rdquo; to begin.
            </p>
          ) : (
            <div className="divide-y divide-gray-100">
              {tickets.slice(0, 4).map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-gray-900">{t.title}</p>
                    <p className="text-xs text-gray-500">{t.location}</p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium border ${
                      STATUS_COLORS[t.status] || STATUS_COLORS.pending
                    }`}
                  >
                    {STATUS_LABELS[t.status] || 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
