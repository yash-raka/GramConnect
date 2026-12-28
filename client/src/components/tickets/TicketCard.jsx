/**
 * ============================================================================
 * FILE: client/src/components/tickets/TicketCard.jsx
 * PURPOSE: Renders an individual citizen complaint card with AI triage summary,
 *          voice note audio player, photo/video evidence, and escalation badge.
 * ============================================================================
 */

import {
  AlertCircle,
  MapPin,
  Calendar,
  Phone,
  User,
  Sparkles,
  Volume2,
  ArrowUpRight,
} from 'lucide-react';
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
  PRIORITY_COLORS,
} from '../../constants/ticketConstants.js';
import { resolveMediaUrl } from '../../services/apiClient.js';

export function TicketCard({ ticket }) {
  const Icon = CATEGORY_ICONS[ticket.category] || AlertCircle;
  const date = new Date(ticket.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const audioSrc = resolveMediaUrl(ticket.voiceNoteUrl);

  return (
    <div className="village-panel rounded-[28px] p-5 transition-shadow hover:shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3 flex-1">
          <div className="rounded-2xl bg-[#e4f0dd] p-3">
            <Icon className="w-5 h-5 text-[#567640]" />
          </div>
          <div className="flex-1">
            <h3 className="village-title mb-1 text-xl font-semibold text-[#2f3a22]">
              {ticket.title}
            </h3>
            <p className="text-sm text-[#7d715d]">
              {CATEGORY_LABELS[ticket.category] || 'Other'}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium border ${
              STATUS_COLORS[ticket.status] || STATUS_COLORS.pending
            }`}
          >
            {STATUS_LABELS[ticket.status] || 'Pending'}
          </span>
          {ticket.escalation_level === 'STATE_AUTHORITY' && (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
              <ArrowUpRight className="w-3 h-3" />
              Escalated to State
            </span>
          )}
        </div>
      </div>

      {/* Description */}
      <p className="mb-4 text-sm leading-relaxed text-[#584c3e]">{ticket.description}</p>

      {/* AI Triage Summary */}
      {ticket.aiAnalysis?.summary && (
        <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900">
          <div className="flex items-center gap-1.5 font-semibold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>AI Triage Summary ({ticket.aiAnalysis.sentiment || 'Analyzed'})</span>
          </div>
          <p>{ticket.aiAnalysis.summary}</p>
        </div>
      )}

      {/* Voice Note Player */}
      {audioSrc && (
        <div className="mb-4 rounded-2xl border border-[#e6d8be] bg-[#fcf7ee] p-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#6b5d48] mb-2">
            <Volume2 className="w-4 h-4 text-[#5d7f46]" />
            <span>Citizen Voice Note</span>
          </div>
          <audio controls src={audioSrc} className="w-full h-9" />
        </div>
      )}

      {/* Photo / Video Attachment */}
      {ticket.attachment?.url && (
        <div className="mb-4 overflow-hidden rounded-[22px] border border-[#e6d8be] bg-[#fcf7ee] p-3">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#8b6a3e]">
            Uploaded Evidence
          </p>
          {ticket.attachment.kind === 'image' ? (
            <img
              src={ticket.attachment.url}
              alt={ticket.attachment.name}
              className="max-h-80 w-full rounded-[16px] object-cover"
            />
          ) : (
            <video
              src={ticket.attachment.url}
              controls
              className="max-h-80 w-full rounded-[16px] bg-black object-contain"
            />
          )}
          <p className="mt-2 text-xs text-[#88755d]">{ticket.attachment.name}</p>
        </div>
      )}

      {/* Admin Notes */}
      {ticket.adminNotes && (
        <div className="mb-4 rounded-2xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
          <strong>Panchayat Official Notes:</strong> {ticket.adminNotes}
        </div>
      )}

      {/* Location & Citizen Info */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-[#6b5d48]">
          <MapPin className="w-4 h-4" />
          <span>{ticket.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-[#6b5d48]">
          <User className="w-4 h-4" />
          <span>{ticket.userName}</span>
          <Phone className="w-4 h-4 ml-4" />
          <span>{ticket.phoneNumber}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-[#eadcc4] pt-4">
        <div className="flex items-center gap-2 text-sm text-[#887b67]">
          <Calendar className="w-4 h-4" />
          <span>{date}</span>
        </div>
        <div className="flex items-center gap-3">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${
              PRIORITY_COLORS[ticket.priority] || PRIORITY_COLORS.medium
            }`}
          >
            {(ticket.priority || 'medium').charAt(0).toUpperCase() +
              (ticket.priority || 'medium').slice(1)}{' '}
            Priority
          </span>
          <span className="font-mono text-xs text-[#8a7f70]">{ticket.id}</span>
        </div>
      </div>
    </div>
  );
}
