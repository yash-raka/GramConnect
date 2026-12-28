/**
 * ============================================================================
 * FILE: client/src/pages/citizen/CommunityFeedPage.jsx
 * PURPOSE: Public Village Transparency Feed & Geo-Map (/citizen/community).
 *          Lets villagers view community-wide issues on a Leaflet map and
 *          upvote shared problems so Panchayat officials prioritize them.
 * ============================================================================
 */

import { useEffect, useState } from 'react';
import { ThumbsUp, MapPin } from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { fetchTickets, toggleUpvoteTicket } from '../../services/ticketService.js';
import { STATUS_COLORS, STATUS_LABELS, CATEGORY_LABELS } from '../../constants/ticketConstants.js';

export function CommunityFeedPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTickets()
      .then(setTickets)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  async function handleUpvote(ticketId) {
    try {
      const updated = await toggleUpvoteTicket(ticketId);
      setTickets((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (error) {
      console.error('Upvote failed:', error);
    }
  }

  return (
    <DashboardLayout
      title="Village Transparency Feed & Map"
      subtitle="Support shared community complaints with your upvote so officials prioritize urgent areas"
    >
      <div className="space-y-6">
        {/* Interactive Community Map */}
        <div className="bg-white rounded-2xl p-4 border border-[#ebe3d3] shadow-sm">
          <h3 className="font-bold text-gray-800 mb-3 text-sm">Live Village Issue Map</h3>
          <div className="h-[300px] w-full rounded-xl overflow-hidden border border-gray-200">
            <MapContainer
              center={[20.5937, 78.9629]}
              zoom={5}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
              {tickets.map((t) => {
                let lat = t.lat;
                let lng = t.lng;
                if (!lat || !lng) {
                  const hash = parseInt((t.id || '1000').replace(/\D/g, '').slice(-4) || '1000', 10);
                  lat = 20.5937 + ((hash % 10) - 5) * 1.5;
                  lng = 78.9629 + ((hash % 20) - 10) * 1.5;
                }
                const color = t.status === 'resolved' ? 'green' : t.status === 'pending' ? 'orange' : 'blue';
                return (
                  <CircleMarker
                    key={t.id}
                    center={[lat, lng]}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.7 }}
                    radius={8}
                  >
                    <Popup>
                      <strong>{t.title}</strong>
                      <br />
                      {t.location} ({STATUS_LABELS[t.status]})
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>

        {/* Community Tickets with Upvote Button */}
        {loading ? (
          <p className="text-sm text-gray-500">Loading community issues...</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {tickets.map((ticket) => {
              const hasUpvoted = ticket.upvotes?.some((id) => id === user?.id);
              const upvoteCount = ticket.upvoteCount ?? ticket.upvotes?.length ?? 0;

              return (
                <div
                  key={ticket.id}
                  className="bg-white rounded-2xl p-5 border border-[#ebe3d3] shadow-sm flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-xs font-semibold text-[#4f7a3a] bg-[#e6f0db] px-2.5 py-0.5 rounded-full">
                        {CATEGORY_LABELS[ticket.category] || 'Other'}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                          STATUS_COLORS[ticket.status] || STATUS_COLORS.pending
                        }`}
                      >
                        {STATUS_LABELS[ticket.status] || 'Pending'}
                      </span>
                    </div>
                    <h4 className="font-bold text-gray-900 mb-1">{ticket.title}</h4>
                    <p className="text-xs text-gray-600 line-clamp-2 mb-2">{ticket.description}</p>
                    <p className="text-xs text-gray-500 inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {ticket.location}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-xs text-gray-500">Reported by {ticket.userName}</span>
                    <button
                      onClick={() => handleUpvote(ticket.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                        hasUpvoted
                          ? 'bg-[#4f7a3a] text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>Support ({upvoteCount})</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
