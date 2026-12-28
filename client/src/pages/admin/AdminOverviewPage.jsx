/**
 * ============================================================================
 * FILE: client/src/pages/admin/AdminOverviewPage.jsx
 * PURPOSE: Admin Executive Overview (/admin/dashboard) in the unified warm
 *          GramConnect green, cream, and amber civic theme.
 * ============================================================================
 */

import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Clock,
  RefreshCw,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { fetchTickets } from '../../services/ticketService.js';

const PIE_COLORS = ['#d97706', '#2563eb', '#16a34a', '#dc2626'];

export function AdminOverviewPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets()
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
      escalated: tickets.filter((t) => t.escalation_level === 'STATE_AUTHORITY').length,
    }),
    [tickets]
  );

  const categoryData = useMemo(() => {
    const counts = {};
    tickets.forEach((t) => {
      const cat = (t.category || 'other').replace('_', ' ').toUpperCase();
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [tickets]);

  const statusData = useMemo(
    () => [
      { name: 'Pending', value: stats.pending },
      { name: 'In Progress', value: stats.inProgress },
      { name: 'Resolved', value: stats.resolved },
      { name: 'Rejected', value: tickets.filter((t) => t.status === 'rejected').length },
    ],
    [stats, tickets]
  );

  const urgentTickets = useMemo(
    () =>
      tickets
        .filter((t) => t.status !== 'resolved' && (t.priority === 'urgent' || t.priority === 'high'))
        .slice(0, 5),
    [tickets]
  );

  return (
    <DashboardLayout
      title="Executive Overview & Analytics"
      subtitle="Live MongoDB Atlas telemetry, AI sentiment triage, and Panchayat SLA metrics"
    >
      <div className="space-y-6">
        {/* Welcome Banner matching Citizen Portal */}
        <div className="rounded-3xl bg-gradient-to-r from-[#3f642c] via-[#557d3e] to-[#c78f46] text-white p-6 md:p-7 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-amber-100 mb-1">
              Gram Panchayat Command Desk
            </p>
            <h3 className="text-2xl font-bold">Monitor village grievances &amp; verify resolutions</h3>
            <p className="text-sm text-white/85 mt-1">
              Review AI-prioritized issues, update field progress, and close tickets via Citizen OTP Satisfaction Lock.
            </p>
          </div>
          <Link
            to="/admin/tickets"
            className="inline-flex items-center gap-2 rounded-2xl bg-white text-[#2f4b20] font-bold px-5 py-3 text-sm shadow-md hover:bg-amber-50 flex-shrink-0"
          >
            <span>Open Approval Queue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 5 KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-gray-500 mb-2">
              <span className="text-xs font-semibold uppercase">Total Tickets</span>
              <BarChart3 className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </div>

          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-amber-600 mb-2">
              <span className="text-xs font-semibold uppercase">Pending</span>
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-amber-600">{stats.pending}</p>
          </div>

          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-blue-600 mb-2">
              <span className="text-xs font-semibold uppercase">In Progress</span>
              <RefreshCw className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
          </div>

          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-emerald-600 mb-2">
              <span className="text-xs font-semibold uppercase">Resolved</span>
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-emerald-600">{stats.resolved}</p>
          </div>

          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between text-rose-600 mb-2">
              <span className="text-xs font-semibold uppercase">State Escalated</span>
              <ShieldAlert className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-rose-600">{stats.escalated}</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4">Complaints by Department</h3>
            <div className="h-[280px]">
              {categoryData.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400">
                  No data available yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eee6d6" />
                    <XAxis dataKey="name" stroke="#6b7280" tick={{ fontSize: 11 }} />
                    <YAxis stroke="#6b7280" allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#5d7f46" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4">Resolution Lifecycle Split</h3>
            <div className="h-[280px]">
              {tickets.length === 0 ? (
                <div className="h-full flex items-center justify-center text-sm text-gray-400">
                  No data available yet.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={95}
                      label
                    >
                      {statusData.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* High Priority / AI Critical Queue */}
        <div className="bg-white border border-[#ebe3d3] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#4f7a3a]" />
              <h3 className="font-bold text-gray-900">High &amp; Urgent Priority Queue</h3>
            </div>
            <Link
              to="/admin/tickets"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#4f7a3a] hover:underline"
            >
              Open Full Approval Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Loading telemetry...</p>
          ) : urgentTickets.length === 0 ? (
            <p className="text-sm text-gray-500">No urgent unresolved tickets right now.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {urgentTickets.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-gray-900">{t.title}</p>
                    <p className="text-xs text-gray-500">
                      {t.location} • Citizen: {t.userName} ({t.phoneNumber})
                    </p>
                    {t.aiAnalysis?.suggestedAction && (
                      <p className="text-xs text-emerald-700 mt-1">
                        AI Next Step: {t.aiAnalysis.suggestedAction}
                      </p>
                    )}
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-rose-100 text-rose-700 border border-rose-200">
                    {t.priority}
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
