/**
 * ============================================================================
 * FILE: client/src/pages/citizen/FileComplaintPage.jsx
 * PURPOSE: Dedicated Citizen Complaint Filing Page (/citizen/file-complaint).
 *          Pre-populates citizen profile info from AuthContext and redirects to
 *          My Complaints upon successful submission.
 * ============================================================================
 */

import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/DashboardLayout.jsx';
import { TicketForm } from '../../components/tickets/TicketForm.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { createTicket } from '../../services/ticketService.js';

export function FileComplaintPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  async function handleSubmitTicket(ticketData) {
    await createTicket({
      ...ticketData,
      userName: ticketData.userName || user?.name,
      phoneNumber: ticketData.phoneNumber || user?.phoneNumber,
    });
    navigate('/citizen/my-tickets');
  }

  return (
    <DashboardLayout
      title="File a New Complaint"
      subtitle="Attach GPS location, multilingual voice notes, or photos for fast Panchayat action"
    >
      <TicketForm
        onSubmit={handleSubmitTicket}
        defaultName={user?.name || ''}
        defaultPhone={user?.phoneNumber || ''}
      />
    </DashboardLayout>
  );
}
