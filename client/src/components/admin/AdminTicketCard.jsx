/**
 * ============================================================================
 * FILE: client/src/components/admin/AdminTicketCard.jsx
 * PURPOSE: Admin ticket management card with high-contrast inputs, clear
 *          "Save & Update" / "Send Citizen OTP & Resolve" action buttons,
 *          evidence preview, voice note player, and OTP Satisfaction Lock modal.
 * ============================================================================
 */

import { useState } from 'react';
import {
  Trash2,
  AlertCircle,
  MapPin,
  Calendar,
  Phone,
  User,
  Edit3,
  Save,
  X,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import {
  CATEGORY_ICONS,
  CATEGORY_LABELS,
  STATUS_COLORS,
  STATUS_LABELS,
} from '../../constants/ticketConstants.js';
import { resolveMediaUrl } from '../../services/apiClient.js';
import {
  deleteTicket,
  updateTicketStatus,
  generateOTP,
  resolveTicket,
} from '../../services/ticketService.js';

export function AdminTicketCard({ ticket, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [newStatus, setNewStatus] = useState(ticket.status);
  const [adminNotes, setAdminNotes] = useState(ticket.adminNotes || '');
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // OTP Satisfaction Lock modal state
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [resolutionCode, setResolutionCode] = useState('');
  const [resolutionCodeError, setResolutionCodeError] = useState('');

  const Icon = CATEGORY_ICONS[ticket.category] || AlertCircle;
  const audioSrc = resolveMediaUrl(ticket.voiceNoteUrl);
  const createdDate = new Date(ticket.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const isResolvingFlow = newStatus === 'resolved' && ticket.status !== 'resolved';

  /**
   * handleSave - If admin selects 'resolved', triggers OTP generation and opens
   *              the Satisfaction Lock verification modal. Otherwise updates status.
   */
  async function handleSave() {
    if (isResolvingFlow) {
      setIsSaving(true);
      try {
        await generateOTP(ticket.id);
        setResolutionCode('');
        setResolutionCodeError('');
        setIsResolveDialogOpen(true);
      } catch (err) {
        alert(err.response?.data?.error || 'Failed to generate Satisfaction Lock OTP.');
      } finally {
        setIsSaving(false);
      }
      return;
    }

    setIsSaving(true);
    try {
      const updatedTicket = await updateTicketStatus(ticket.id, newStatus, adminNotes);
      setIsEditing(false);
      onUpdate(updatedTicket);
    } catch (error) {
      alert(error?.response?.data?.error || error?.message || 'Failed to update ticket.');
    } finally {
      setIsSaving(false);
    }
  }

  /**
   * handleResolveCodeSubmit - Verifies the 6-digit OTP and resolves the ticket.
   */
  async function handleResolveCodeSubmit(e) {
    if (e) e.preventDefault();
    if (!resolutionCode.trim()) {
      setResolutionCodeError('Please enter the 6-digit OTP.');
      return;
    }

    setIsSaving(true);
    try {
      const updatedTicket = await resolveTicket(ticket.id, resolutionCode, adminNotes);
      setIsEditing(false);
      setIsResolveDialogOpen(false);
      setResolutionCode('');
      setResolutionCodeError('');
      onUpdate(updatedTicket);
    } catch (err) {
      setResolutionCodeError(err.response?.data?.error || 'Incorrect or expired OTP');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Delete ticket "${ticket.title}"? This cannot be undone.`)) return;
    setIsDeleting(true);
    try {
      await deleteTicket(ticket.id);
      onDelete(ticket.id);
    } catch (error) {
      alert('Failed to delete ticket.');
    } finally {
      setIsDeleting(false);
    }
  }

  function handleCancel() {
    setNewStatus(ticket.status);
    setAdminNotes(ticket.adminNotes || '');
    setIsEditing(false);
    setIsResolveDialogOpen(false);
  }

  return (
    <>
      <div className="bg-white rounded-2xl border border-[#ebe3d3] shadow-sm p-5 hover:shadow-md transition-shadow border-l-4 border-l-[#4f7a3a] text-gray-900">
        {/* Card Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-start gap-3 flex-1">
            <div className="bg-[#e6f0db] p-2.5 rounded-xl">
              <Icon className="w-5 h-5 text-[#4f7a3a]" />
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-gray-900 mb-1">{ticket.title}</h3>
              <p className="text-sm text-gray-500">
                {CATEGORY_LABELS[ticket.category] || 'Other'} •{' '}
                <span className="font-mono text-xs">{ticket.escalation_level}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    STATUS_COLORS[ticket.status] || STATUS_COLORS.pending
                  }`}
                >
                  {STATUS_LABELS[ticket.status] || 'Pending'}
                </span>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                  title="Delete ticket"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </button>
                <button
                  onClick={() => setIsEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#e6f0db] hover:bg-[#d8e8c8] text-[#2f4b20] rounded-lg text-xs font-semibold transition-colors"
                  title="Update or resolve ticket"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Take Action</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                title="Close edit panel"
              >
                <X className="w-4 h-4 text-gray-700" />
              </button>
            )}
          </div>
        </div>

        {/* Complaint Description */}
        <p className="text-sm text-gray-700 mb-3">{ticket.description}</p>

        {/* AI Recommended Action Box */}
        {ticket.aiAnalysis?.suggestedAction && (
          <div className="mb-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <div className="flex items-center gap-1.5 font-semibold mb-1">
              <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
              <span>AI Recommended Action ({ticket.aiAnalysis.provider})</span>
            </div>
            <p>{ticket.aiAnalysis.suggestedAction}</p>
          </div>
        )}

        {/* Voice Note Player */}
        {audioSrc && (
          <div className="mb-3">
            <audio controls src={audioSrc} className="w-full h-9" />
          </div>
        )}

        {/* Uploaded Photo / Video Evidence */}
        {ticket.attachment?.url && (
          <div className="mb-3 overflow-hidden rounded-xl border border-[#e6d8be] bg-[#fcf7ee] p-3">
            <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#8b6a3e]">
              Citizen Evidence
            </p>
            {ticket.attachment.kind === 'image' ? (
              <img
                src={ticket.attachment.url}
                alt={ticket.attachment.name}
                className="max-h-64 w-full rounded-lg object-cover"
              />
            ) : (
              <video
                src={ticket.attachment.url}
                controls
                className="max-h-64 w-full rounded-lg bg-black object-contain"
              />
            )}
          </div>
        )}

        {/* Existing Official Admin Notes (when not editing) */}
        {!isEditing && ticket.adminNotes && (
          <div className="mb-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-900">
            <strong>Official Admin Notes:</strong> {ticket.adminNotes}
          </div>
        )}

        {/* Edit & Resolution Panel with High-Contrast Inputs + Explicit Publish Button */}
        {isEditing && (
          <div className="mb-4 rounded-2xl bg-[#faf7f0] p-4 border border-[#e6d8be] space-y-3">
            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Update Status
              </label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="w-full rounded-xl border border-gray-300 bg-white text-gray-900 px-3 py-2.5 text-sm font-medium focus:border-[#4f7a3a] focus:outline-none"
              >
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved (Requires Citizen OTP)</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-800 mb-1">
                Official Admin Notes
              </label>
              <textarea
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Write action taken or official remarks (e.g., Problem solved, pipeline repaired)..."
                className="w-full rounded-xl border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 px-3 py-2.5 text-sm focus:border-[#4f7a3a] focus:outline-none"
              />
            </div>

            {/* Clear, Labeled Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleCancel}
                disabled={isSaving}
                className="rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#4f7a3a] hover:bg-[#3f642c] text-white px-5 py-2 text-xs font-semibold shadow-sm transition-colors disabled:opacity-60"
              >
                {isResolvingFlow ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>{isSaving ? 'Generating OTP...' : 'Generate Citizen OTP & Resolve'}</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{isSaving ? 'Saving...' : 'Save & Update Ticket'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Metadata Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500 border-t border-gray-100 pt-3">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> {ticket.userName}
            </span>
            <span className="inline-flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" /> {ticket.phoneNumber}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {ticket.location}
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" /> {createdDate}
          </span>
        </div>
      </div>

      {/* Satisfaction Lock OTP Modal */}
      {isResolveDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleResolveCodeSubmit}
            className="w-full max-w-md rounded-2xl bg-white text-gray-900 p-6 shadow-2xl border border-[#ebe3d3]"
          >
            <div className="flex items-center gap-2 text-[#4f7a3a] mb-2">
              <ShieldCheck className="w-6 h-6" />
              <h3 className="text-lg font-bold">Satisfaction Lock OTP Verification</h3>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              A 6-digit OTP has been generated for <strong>{ticket.phoneNumber}</strong>.
            </p>
            <div className="rounded-xl bg-[#f5f8f2] border border-[#dce8d2] p-3 text-xs text-[#3f642c] mb-4">
              <strong>Local Dev Tip:</strong> Check your backend terminal (<code>nodemon server.js</code>) to view the simulated 6-digit OTP printed in the console.
            </div>
            <input
              type="text"
              maxLength={6}
              required
              value={resolutionCode}
              onChange={(e) => setResolutionCode(e.target.value)}
              placeholder="Enter 6-digit OTP"
              className="w-full rounded-xl border border-gray-300 bg-white text-gray-900 placeholder:text-gray-400 px-4 py-2.5 text-center text-lg tracking-widest font-mono mb-2 focus:border-[#4f7a3a] focus:outline-none"
            />
            {resolutionCodeError && (
              <p className="text-xs text-red-600 mb-3">{resolutionCodeError}</p>
            )}
            <div className="flex justify-end gap-2 mt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-xl bg-gray-100 hover:bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-[#4f7a3a] hover:bg-[#3f642c] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {isSaving ? 'Verifying...' : 'Verify OTP & Publish Resolved'}
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
