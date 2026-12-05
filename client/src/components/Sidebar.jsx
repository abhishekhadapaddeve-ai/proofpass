import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Shield, LayoutDashboard, PlusCircle, List, User, Wallet,
  Bell, History, Eye, QrCode, BarChart2, FileText, LogOut,
  ChevronLeft, ChevronRight, Menu, X, UploadCloud
} from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const ISSUER_NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/issuer/dashboard' },
  { label: 'Issue Credential', icon: PlusCircle, to: '/issuer/issue' },
  { label: 'Manage Credentials', icon: List, to: '/issuer/credentials' },
  { label: 'Profile', icon: User, to: '/issuer/profile' },
]

const HOLDER_NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/holder/dashboard' },
  { label: 'My Wallet', icon: Wallet, to: '/holder/wallet' },
  { label: 'My Documents', icon: UploadCloud, to: '/holder/documents' },
  { label: 'Verification Requests', icon: Bell, to: '/holder/requests' },
  { label: 'Sharing History', icon: History, to: '/holder/history' },
]

const VERIFIER_NAV = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/verifier/dashboard' },
  { label: 'Create Request', icon: PlusCircle, to: '/verifier/create-request' },
  { label: 'Verification Results', icon: FileText, to: '/verifier/results' },
  { label: 'QR Verification', icon: QrCode, to: '/verifier/qr-verify' },
]

const ROLE_COLOR = {
  issuer: 'bg-blue-100 text-blue-700',
  holder: 'bg-emerald-100 text-emerald-700',
  verifier: 'bg-purple-100 text-purple-700',
}

export default function Sidebar() {
  const { user, logout } = useAuth()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  const role = user?.role || 'holder'
  const navItems = role === 'issuer' ? ISSUER_NAV : role === 'verifier' ? VERIFIER_NAV : HOLDER_NAV

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-2.5 px-5 py-5 border-b border-slate-100 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Shield className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-navy-900 text-lg tracking-tight">ProofPass</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
              ${isActive
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }
              ${collapsed ? 'justify-center' : ''}`
            }
          >
            <Icon className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User info + logout */}
      <div className={`px-3 py-4 border-t border-slate-100 ${collapsed ? 'flex flex-col items-center gap-2' : ''}`}>
        {!collapsed && (
          <div className="px-3 py-2 mb-2">
            <p className="text-sm font-semibold text-slate-900 truncate">{user?.name || 'User'}</p>
            <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded-full font-medium capitalize ${ROLE_COLOR[role]}`}>
              {role}
            </span>
          </div>
        )}
        <button
          onClick={logout}
          className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 transition-all duration-200 w-full ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(true)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-white p-2 rounded-lg shadow-md border border-slate-200"
      >
        <Menu className="w-5 h-5 text-slate-600" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/50" onClick={() => setMobileOpen(false)} />
      )}

      {/* Mobile sidebar */}
      <div className={`lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-slate-200 transform transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button onClick={() => setMobileOpen(false)} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-slate-100">
          <X className="w-5 h-5 text-slate-500" />
        </button>
        <SidebarContent />
      </div>

      {/* Desktop sidebar */}
      <div className={`hidden lg:flex flex-col flex-shrink-0 bg-white border-r border-slate-200 h-screen sticky top-0 transition-all duration-200 ${collapsed ? 'w-16' : 'w-64'}`}>
        <SidebarContent />
        {/* Collapse button */}
        <button
          onClick={() => setCollapsed(c => !c)}
          className="absolute -right-3 top-20 bg-white border border-slate-200 rounded-full p-1 shadow-sm hover:shadow-md transition-shadow"
        >
          {collapsed ? <ChevronRight className="w-4 h-4 text-slate-500" /> : <ChevronLeft className="w-4 h-4 text-slate-500" />}
        </button>
      </div>
    </>
  )
}
