/**
 * ============================================================================
 * FILE: client/src/pages/citizen/MyTicketsPage.jsx
 * PURPOSE: Dedicated Citizen Ticket Tracking Page (/citizen/my-tickets).
 *          Features search, status filter pills, chronological audit timeline,
 *          and post-resolution Star Rating & Feedback submission.
 * ============================================================================
 */

import { useEffect, useState, useMemo } from 'react';
import { Search, Star, MessageSquare } from 'lucide-react';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { TicketCard } from '../../components/tickets/TicketCard.jsx';
import { fetchMyTickets, submitTicketFeedback } from '../../services/ticketService.js';

export function MyTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Feedback modal state
  const [feedbackTicket, setFeedbackTicket] = useState(null);
  const [rating, setRating] = useState(5);
  const [feedbackText, setFeedbackText] = useState('');

  useEffect(() => {
    fetchMyTickets()
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchesStatus = statusFilter === 'all' || t.status === statusFilter;
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [tickets, search, statusFilter]);

  async function handleSaveFeedback(e) {
    e.preventDefault();
    if (!feedbackTicket) return;
    try {
      const updated = await submitTicketFeedback(feedbackTicket.id, rating, feedbackText);
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setFeedbackTicket(null);
      setFeedbackText('');
    } catch (err) {
      alert(err.response?.data?.error || 'Could not submit feedback.');
    }
  }

  return (
    <DashboardLayout
      title="My Complaints & Tracking"
      subtitle="Follow step-by-step Panchayat updates and rate resolved complaints"
    >
      <div className="space-y-5">
        {/* Search & Filter Toolbar */}
        <div className="bg-white rounded-2xl p-4 border border-[#ebe3d3] shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, location, or ID..."
              className="w-full rounded-xl border border-gray-200 pl-10 pr-4 py-2 text-sm focus:border-[#4f7a3a] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {['all', 'pending', 'in_progress', 'resolved', 'rejected'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                  statusFilter === st
                    ? 'bg-[#4f7a3a] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Tickets List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-gray-500">
            Loading your complaints...
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center text-sm text-gray-500">
            No matching complaints found.
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map((ticket) => (
              <div key={ticket.id} className="space-y-2">
                <TicketCard ticket={ticket} />

                {/* Chronological Timeline + Feedback Bar */}
                <div className="bg-white rounded-2xl p-4 border border-[#ebe3d3] shadow-sm">
                  {ticket.timeline?.length > 0 && (
                    <div className="mb-3">
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
                        Resolution Timeline
                      </p>
                      <div className="space-y-2 border-l-2 border-emerald-300 pl-3">
                        {ticket.timeline.map((ev, idx) => (
                          <div key={idx} className="text-xs">
                            <span className="font-semibold text-gray-800 capitalize">
                              {ev.status.replace('_', ' ')}
                            </span>{' '}
                            — <span className="text-gray-600">{ev.note}</span>
                            <span className="text-gray-400 ml-2">
                              ({new Date(ev.timestamp).toLocaleDateString('en-IN')})
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {ticket.status === 'resolved' && !ticket.citizenRating && (
                    <button
                      onClick={() => {
                        setFeedbackTicket(ticket);
                        setRating(5);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 px-3.5 py-2 text-xs font-semibold"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Rate Panchayat Resolution</span>
                    </button>
                  )}

                  {ticket.citizenRating && (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 px-3 py-1.5 rounded-xl">
                      <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                      <span>
                        Your Rating: {ticket.citizenRating}/5
                        {ticket.citizenFeedback ? ` — "${ticket.citizenFeedback}"` : ''}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Feedback Modal */}
      {feedbackTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSaveFeedback}
            className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4"
          >
            <h3 className="text-lg font-bold text-gray-900">Rate Resolution Quality</h3>
            <p className="text-xs text-gray-600">{feedbackTicket.title}</p>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setRating(num)}
                  className={`p-2 rounded-xl border ${
                    rating >= num
                      ? 'bg-amber-100 border-amber-400 text-amber-600'
                      : 'bg-gray-50 border-gray-200 text-gray-400'
                  }`}
                >
                  <Star className={`w-5 h-5 ${rating >= num ? 'fill-amber-500' : ''}`} />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              placeholder="Share how well the Panchayat resolved this issue..."
              className="w-full rounded-xl border border-gray-300 p-3 text-sm"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFeedbackTicket(null)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-sm font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#4f7a3a] text-white text-sm font-semibold"
              >
                Submit Rating
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
