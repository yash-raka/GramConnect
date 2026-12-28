/**
 * ============================================================================
 * FILE: client/src/services/ticketService.js
 * PURPOSE: Service layer encapsulating all ticket CRUD, citizen-scoped list,
 *          upvotes, feedback ratings, escalations, AI triage, chatbot, and OTP.
 * ============================================================================
 */

import apiClient from './apiClient.js';

export async function fetchTickets(filters = {}) {
  const params = new URLSearchParams();
  if (filters.status && filters.status !== 'all') params.append('status', filters.status);
  if (filters.category && filters.category !== 'all') params.append('category', filters.category);

  const response = await apiClient.get(`/tickets?${params.toString()}`);
  return response.data;
}

export async function fetchMyTickets() {
  const response = await apiClient.get('/tickets/mine');
  return response.data;
}

export async function analyzeComplaintWithAI(title, description) {
  const response = await apiClient.post('/tickets/ai-analyze', { title, description });
  return response.data;
}

export async function createTicket(ticketData) {
  const formData = new FormData();
  formData.append('userName', ticketData.userName || '');
  formData.append('phoneNumber', ticketData.phoneNumber || '');
  formData.append('title', ticketData.title || '');
  formData.append('description', ticketData.description || '');
  formData.append('category', ticketData.category || 'other');
  formData.append('priority', ticketData.priority || 'medium');
  formData.append('location', ticketData.location || '');

  if (ticketData.lat !== undefined && ticketData.lat !== null) {
    formData.append('lat', String(ticketData.lat));
  }
  if (ticketData.lng !== undefined && ticketData.lng !== null) {
    formData.append('lng', String(ticketData.lng));
  }
  if (ticketData.attachment) {
    formData.append('attachment', JSON.stringify(ticketData.attachment));
  }
  if (ticketData.voiceNote instanceof File) {
    formData.append('voiceNote', ticketData.voiceNote, 'voice-note.webm');
  }

  const response = await apiClient.post('/tickets', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return response.data;
}

export async function toggleUpvoteTicket(ticketId) {
  const response = await apiClient.post(`/tickets/${ticketId}/upvote`);
  return response.data;
}

export async function submitTicketFeedback(ticketId, rating, feedback) {
  const response = await apiClient.post(`/tickets/${ticketId}/feedback`, {
    rating,
    feedback,
  });
  return response.data;
}

export async function updateTicketStatus(ticketId, status, adminNotes) {
  if (status === 'resolved') {
    throw new Error('To resolve a ticket, please use the OTP Satisfaction Lock flow.');
  }
  const response = await apiClient.patch(`/tickets/${ticketId}`, { status, adminNotes });
  return response.data;
}

export async function escalateTicket(ticketId, reason) {
  const response = await apiClient.patch(`/tickets/${ticketId}/escalate`, { reason });
  return response.data;
}

export async function deleteTicket(ticketId) {
  await apiClient.delete(`/tickets/${ticketId}`);
}

export async function generateOTP(ticketId) {
  const response = await apiClient.post(`/tickets/${ticketId}/generate-otp`);
  return response.data;
}

export async function resolveTicket(ticketId, otp, adminNotes) {
  const response = await apiClient.put(`/tickets/${ticketId}/resolve`, { otp, adminNotes });
  return response.data.ticket;
}

export async function queryChatbot(query) {
  const response = await apiClient.post('/tickets/chat', { query });
  return response.data;
}
