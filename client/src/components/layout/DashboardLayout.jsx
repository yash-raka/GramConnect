/**
 * ============================================================================
 * FILE: client/src/components/layout/DashboardLayout.jsx
 * PURPOSE: Modern responsive sidebar + topbar layout shared by both the
 *          Citizen Portal and Admin Portal using the unified GramConnect
 *          warm earthy green, cream, and amber color palette.
 * ============================================================================
 */

import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Landmark,
  LogOut,
  Menu,
  X,
  LayoutDashboard,
  FilePlus2,
  ClipboardList,
  Globe2,
  ShieldAlert,
  MapPin,
  Inbox,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Chatbot } from '../chat/Chatbot.jsx';

export function DashboardLayout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isAdmin = user?.role === 'admin';

  const navItems = isAdmin
    ? [
        { to: '/admin/dashboard', label: 'Executive Overview', icon: LayoutDashboard },
        { to: '/admin/tickets', label: 'Approval & Triage Queue', icon: Inbox },
        { to: '/admin/heatmap', label: 'Geo Issue Heat Map', icon: MapPin },
        { to: '/admin/escalations', label: 'Escalations & Directory', icon: ShieldAlert },
      ]
    : [
        { to: '/citizen/dashboard', label: 'Citizen Dashboard', icon: LayoutDashboard },
        { to: '/citizen/file-complaint', label: 'File New Complaint', icon: FilePlus2 },
        { to: '/citizen/my-tickets', label: 'My Complaints', icon: ClipboardList },
        { to: '/citizen/community', label: 'Village Feed & Map', icon: Globe2 },
      ];

  function handleLogout() {
    const wasAdmin = isAdmin;
    logout();
    navigate(wasAdmin ? '/admin/login' : '/');
  }

  return (
    <div className="min-h-screen flex bg-[#f6f4ef] text-slate-900">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar Navigation (Unified Green & Warm Amber Theme) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-72 transform transition-transform duration-200 lg:static lg:translate-x-0 flex flex-col justify-between bg-gradient-to-b from-[#2e4a21] to-[#1f3416] text-white shadow-xl ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-white/15 text-amber-200">
                <Landmark className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-white">GramConnect</h1>
                <p className="text-[11px] uppercase tracking-widest text-amber-100/75">
                  {isAdmin ? 'Panchayat Admin Portal' : 'Citizen Seva Desk'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-white/70 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-white text-[#243d1a] font-semibold shadow-md'
                        : 'text-white/80 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className="w-4 h-4 opacity-50" />
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User Profile Card + Sign Out */}
        <div className="p-4 border-t border-white/10">
          <div className="rounded-2xl bg-white/10 p-3.5 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm bg-amber-200 text-[#243d1a]">
                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <p className="text-xs text-white/70 truncate">
                  {isAdmin ? user?.department : `${user?.village} • ${user?.ward}`}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-100 py-2.5 text-sm font-medium transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 px-6 py-4 flex items-center justify-between border-b border-[#e8e0cf] bg-white/90 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-700"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#2f3a22]">{title}</h2>
              {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
                isAdmin
                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                  : 'bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
              {isAdmin ? 'Panchayat Official Session' : 'Verified Citizen Session'}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>

      {!isAdmin && <Chatbot />}
    </div>
  );
}
