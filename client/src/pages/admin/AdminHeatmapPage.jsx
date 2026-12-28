/**
 * ============================================================================
 * FILE: client/src/pages/admin/AdminHeatmapPage.jsx
 * PURPOSE: Full-screen Geo-Spatial Issue Heat Map (/admin/heatmap) styled
 *          with the unified warm GramConnect green/cream theme.
 * ============================================================================
 */

import { useEffect, useState, useMemo } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { fetchTickets } from '../../services/ticketService.js';
import { TICKET_CATEGORIES } from '../../constants/ticketConstants.js';

export function AdminHeatmapPage() {
  const [tickets, setTickets] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    fetchTickets().then(setTickets).catch(console.error);
  }, []);

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return tickets;
    return tickets.filter((t) => t.category === categoryFilter);
  }, [tickets, categoryFilter]);

  return (
    <DashboardLayout
      title="Geo-Spatial Issue Heat Map"
      subtitle="Color-coded complaint density across village wards and Panchayats"
    >
      <div className="space-y-5">
        <div className="bg-white border border-[#ebe3d3] rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-gray-700">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-orange-500" /> Pending
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-500" /> In Progress
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-green-500" /> Resolved
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-red-500" /> Rejected
            </span>
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="rounded-xl bg-white border border-gray-300 px-3 py-2 text-xs text-gray-900 focus:border-[#4f7a3a] focus:outline-none"
          >
            <option value="all">All Categories ({tickets.length})</option>
            {TICKET_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <div className="bg-white border border-[#ebe3d3] rounded-2xl p-3 shadow-sm">
          <div className="h-[520px] w-full rounded-xl overflow-hidden border border-gray-200">
            <MapContainer
              center={[20.5937, 78.9629]}
              zoom={5}
              style={{ height: '100%', width: '100%' }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {filtered.map((t) => {
                let lat = t.lat;
                let lng = t.lng;
                if (!lat || !lng) {
                  const hash = parseInt((t.id || '1000').replace(/\D/g, '').slice(-4) || '1000', 10);
                  lat = 20.5937 + ((hash % 10) - 5) * 1.5;
                  lng = 78.9629 + ((hash % 20) - 10) * 1.5;
                }
                const color =
                  t.status === 'resolved'
                    ? 'green'
                    : t.status === 'pending'
                    ? 'orange'
                    : t.status === 'rejected'
                    ? 'red'
                    : 'blue';

                return (
                  <CircleMarker
                    key={t.id}
                    center={[lat, lng]}
                    pathOptions={{ color, fillColor: color, fillOpacity: 0.75 }}
                    radius={10}
                  >
                    <Popup>
                      <strong>{t.title}</strong>
                      <br />
                      Status: {t.status}
                      <br />
                      Priority: {t.priority}
                      <br />
                      Location: {t.location}
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
