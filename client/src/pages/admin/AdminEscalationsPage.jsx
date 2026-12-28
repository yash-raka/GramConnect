/**
 * ============================================================================
 * FILE: client/src/pages/admin/AdminEscalationsPage.jsx
 * PURPOSE: Escalation Matrix & User Directory (/admin/escalations) styled
 *          with the unified warm GramConnect green/cream theme.
 * ============================================================================
 */

import { useEffect, useState } from 'react';
import { ShieldAlert, Users, ArrowUpRight, Sparkles } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { fetchTickets, escalateTicket } from '../../services/ticketService.js';
import { fetchUserDirectory } from '../../services/authService.js';

export function AdminEscalationsPage() {
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([fetchTickets(), fetchUserDirectory()])
      .then(([ticketList, userList]) => {
        setTickets(ticketList);
        setUsers(userList);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleManualEscalate(ticketId) {
    try {
      const updated = await escalateTicket(
        ticketId,
        'Escalated by Panchayat Admin for State Authority intervention.'
      );
      setTickets((curr) => curr.map((t) => (t.id === updated.id ? updated : t)));
    } catch (error) {
      alert('Failed to escalate ticket.');
    }
  }

  const escalatedTickets = tickets.filter((t) => t.escalation_level === 'STATE_AUTHORITY');
  const openLocalTickets = tickets.filter(
    (t) => t.status !== 'resolved' && t.escalation_level !== 'STATE_AUTHORITY'
  );

  return (
    <DashboardLayout
      title="Escalation Matrix & Directory"
      subtitle="Manage 7-day State Authority escalations and view registered citizens & officials"
    >
      <div className="space-y-6">
        {/* Escalated Tickets */}
        <div className="bg-white border border-[#ebe3d3] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-rose-600 mb-4">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="font-bold text-gray-900">
              Escalated to State Authority ({escalatedTickets.length})
            </h3>
          </div>

          {escalatedTickets.length === 0 ? (
            <p className="text-sm text-gray-500">
              No tickets are currently escalated to State Authority.
            </p>
          ) : (
            <div className="space-y-3">
              {escalatedTickets.map((t) => (
                <div
                  key={t.id}
                  className="rounded-xl bg-rose-50/70 border border-rose-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">{t.title}</p>
                    <p className="text-xs text-gray-600">
                      {t.location} • Citizen: {t.userName} • Status: {t.status}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700 border border-rose-200">
                    <ArrowUpRight className="w-3.5 h-3.5" /> STATE_AUTHORITY
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Unresolved Village Panchayat Tickets */}
        <div className="bg-white border border-[#ebe3d3] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#aa6b28] mb-4">
            <Sparkles className="w-5 h-5" />
            <h3 className="font-bold text-gray-900">
              Active Village Panchayat Queue ({openLocalTickets.length})
            </h3>
          </div>

          {openLocalTickets.length === 0 ? (
            <p className="text-sm text-gray-500">All local tickets are resolved or escalated.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {openLocalTickets.map((t) => (
                <div key={t.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-sm text-gray-900">{t.title}</p>
                    <p className="text-xs text-gray-500">
                      AI Sentiment: {t.aiAnalysis?.sentiment || 'N/A'} • Created:{' '}
                      {new Date(t.createdAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <button
                    onClick={() => handleManualEscalate(t.id)}
                    className="rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white flex-shrink-0"
                  >
                    Escalate to State
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Registered Users Directory */}
        <div className="bg-white border border-[#ebe3d3] rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#4f7a3a] mb-4">
            <Users className="w-5 h-5" />
            <h3 className="font-bold text-gray-900">
              Registered Citizens &amp; Officials ({users.length})
            </h3>
          </div>

          {loading ? (
            <p className="text-sm text-gray-500">Loading directory...</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-gray-700">
                <thead className="border-b border-gray-200 text-gray-500 uppercase">
                  <tr>
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Phone</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2">Village / Department</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-4 font-semibold text-gray-900">{u.name}</td>
                      <td className="py-2.5 pr-4">{u.email}</td>
                      <td className="py-2.5 pr-4">{u.phoneNumber}</td>
                      <td className="py-2.5 pr-4">
                        <span
                          className={`px-2 py-0.5 rounded-full font-semibold ${
                            u.role === 'admin'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-2.5">
                        {u.role === 'admin' ? u.department : `${u.village} (${u.ward})`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
