import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FileCheck, PlusCircle, List, TrendingUp, XCircle, Eye, ArrowRight } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import StatCard from '../../components/StatCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import { credentialsAPI } from '../../api/credentials'

function StatusBadge({ status }) {
  const map = {
    active: 'badge-success',
    revoked: 'badge-error',
    expired: 'badge-warning',
  }
  return <span className={map[status] || 'badge-info capitalize'}>{status}</span>
}

function fmt(d) { return d ? new Date(d).toLocaleDateString() : '—' }

export default function IssuerDashboard() {
  const [stats, setStats] = useState(null)
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, cRes] = await Promise.all([
          credentialsAPI.getStats(),
          credentialsAPI.getAll({ limit: 5 }),
        ])
        setStats(sRes.data)
        setCredentials(cRes.data?.credentials || cRes.data || [])
      } catch {
        // use mock data
        setStats({ total: 0, active: 0, revoked: 0, verificationRequests: 0 })
        setCredentials([])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Issuer Dashboard" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
          ) : (
            <>
              {/* Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <StatCard title="Total Issued" value={stats?.total ?? 0} icon={FileCheck} color="blue" change="12" />
                <StatCard title="Active Credentials" value={stats?.active ?? 0} icon={TrendingUp} color="emerald" change="8" />
                <StatCard title="Revoked" value={stats?.revoked ?? 0} icon={XCircle} color="red" change="-2" />
                <StatCard title="Verification Requests" value={stats?.verificationRequests ?? 0} icon={Eye} color="purple" change="20" />
              </div>

              {/* Quick actions */}
              <div className="flex flex-wrap gap-3 mb-8">
                <Link to="/issuer/issue" className="btn-primary flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" /> Issue New Credential
                </Link>
                <Link to="/issuer/credentials" className="btn-secondary flex items-center gap-2">
                  <List className="w-4 h-4" /> Manage All
                </Link>
              </div>

              {/* Recent credentials */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Recent Credentials</h2>
                  <Link to="/issuer/credentials" className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium">
                    View all <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                {credentials.length === 0 ? (
                  <div className="py-16 text-center">
                    <FileCheck className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-400 text-sm">No credentials issued yet</p>
                    <Link to="/issuer/issue" className="btn-primary mt-4 inline-flex items-center gap-2 text-sm">
                      <PlusCircle className="w-4 h-4" /> Issue First Credential
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-left">
                          <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Holder</th>
                          <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Issued</th>
                          <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Expiry</th>
                          <th className="px-6 py-3 text-xs font-medium text-slate-400 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {credentials.map(c => (
                          <tr key={c._id || c.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <div className="font-medium text-slate-900">{c.holderName || '—'}</div>
                              <div className="text-xs text-slate-400">{c.holderEmail || ''}</div>
                            </td>
                            <td className="px-6 py-4 capitalize text-slate-600">{c.type?.replace('_', ' ') || '—'}</td>
                            <td className="px-6 py-4 text-slate-500">{fmt(c.issuedAt)}</td>
                            <td className="px-6 py-4 text-slate-500">{fmt(c.expiryDate)}</td>
                            <td className="px-6 py-4"><StatusBadge status={c.status || 'active'} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
