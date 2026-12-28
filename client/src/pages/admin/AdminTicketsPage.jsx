/**
 * ============================================================================
 * FILE: client/src/pages/admin/AdminTicketsPage.jsx
 * PURPOSE: Admin Approval, Triage & Resolution Queue (/admin/tickets) styled
 *          with the unified warm GramConnect green/cream theme.
 * ============================================================================
 */

import { useEffect, useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { AdminTicketCard } from '../../components/admin/AdminTicketCard.jsx';
import { fetchTickets } from '../../services/ticketService.js';
import { TICKET_CATEGORIES } from '../../constants/ticketConstants.js';

export function AdminTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchTickets()
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function handleTicketUpdate(updated) {
    setTickets((curr) => curr.map((t) => (t.id === updated.id ? updated : t)));
  }

  function handleTicketDelete(ticketId) {
    setTickets((curr) => curr.filter((t) => t.id !== ticketId));
  }

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const okStatus = statusFilter === 'all' || t.status === statusFilter;
      const okCat = categoryFilter === 'all' || t.category === categoryFilter;
      const q = search.toLowerCase();
      const okSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.userName.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.phoneNumber.includes(q);
      return okStatus && okCat && okSearch;
    });
  }, [tickets, search, statusFilter, categoryFilter]);

  return (
    <DashboardLayout
      title="Approval, Triage & Resolution Queue"
      subtitle="Inspect AI recommendations, update status, and resolve tickets via Citizen OTP Satisfaction Lock"
    >
      <div className="space-y-5">
        {/* Filter Controls */}
        <div className="bg-white border border-[#ebe3d3] rounded-2xl p-4 shadow-sm grid md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, citizen, phone, location..."
              className="w-full rounded-xl bg-white border border-gray-300 pl-10 pr-4 py-2 text-sm text-gray-900 focus:border-[#4f7a3a] focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-white border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#4f7a3a] focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl bg-white border border-gray-300 px-3 py-2 text-sm text-gray-900 focus:border-[#4f7a3a] focus:outline-none"
          >
            <option value="all">All Departments</option>
            {TICKET_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        {/* Ticket Cards */}
        {loading ? (
          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-12 text-center text-gray-500">
            Loading ticket queue...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#ebe3d3] rounded-2xl p-12 text-center text-gray-500">
            No tickets match your filters.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((ticket) => (
              <AdminTicketCard
                key={`${ticket.id}-${ticket.updatedAt}`}
                ticket={ticket}
                onUpdate={handleTicketUpdate}
                onDelete={handleTicketDelete}
              />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
