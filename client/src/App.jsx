/**
 * ============================================================================
 * FILE: client/src/App.jsx
 * PURPOSE: Root React Router configuration for GramConnect v2.1.
 *          Routes users across 10 dedicated pages:
 *          - Auth: Citizen Login (/), Register (/register), Admin Login (/admin/login)
 *          - Citizen Portal (Protected): Dashboard, File Complaint, My Complaints, Community Feed
 *          - Admin Portal (Protected): Executive Overview, Triage Queue, Heat Map, Escalations
 * ============================================================================
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { ProtectedRoute } from './components/common/ProtectedRoute.jsx';

// Auth Pages
import { CitizenLoginPage } from './pages/auth/CitizenLoginPage.jsx';
import { RegisterPage } from './pages/auth/RegisterPage.jsx';
import { AdminLoginPage } from './pages/auth/AdminLoginPage.jsx';

// Citizen Portal Pages
import { CitizenDashboardPage } from './pages/citizen/CitizenDashboardPage.jsx';
import { FileComplaintPage } from './pages/citizen/FileComplaintPage.jsx';
import { MyTicketsPage } from './pages/citizen/MyTicketsPage.jsx';
import { CommunityFeedPage } from './pages/citizen/CommunityFeedPage.jsx';

// Admin Portal Pages
import { AdminOverviewPage } from './pages/admin/AdminOverviewPage.jsx';
import { AdminTicketsPage } from './pages/admin/AdminTicketsPage.jsx';
import { AdminHeatmapPage } from './pages/admin/AdminHeatmapPage.jsx';
import { AdminEscalationsPage } from './pages/admin/AdminEscalationsPage.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Authentication Routes */}
          <Route path="/" element={<CitizenLoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Protected Citizen Routes */}
          <Route
            path="/citizen/dashboard"
            element={
              <ProtectedRoute allowedRole="citizen">
                <CitizenDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/file-complaint"
            element={
              <ProtectedRoute allowedRole="citizen">
                <FileComplaintPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/my-tickets"
            element={
              <ProtectedRoute allowedRole="citizen">
                <MyTicketsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/citizen/community"
            element={
              <ProtectedRoute allowedRole="citizen">
                <CommunityFeedPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminOverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/tickets"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminTicketsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/heatmap"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminHeatmapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/escalations"
            element={
              <ProtectedRoute allowedRole="admin">
                <AdminEscalationsPage />
              </ProtectedRoute>
            }
          />

          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
