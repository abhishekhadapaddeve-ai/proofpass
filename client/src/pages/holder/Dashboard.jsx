import React, { useState, useEffect } from 'react'
import { Wallet, Bell, History, FileCheck, ArrowRight, Clock } from 'lucide-react'
import { Link } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import StatCard from '../../components/StatCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import { credentialsAPI } from '../../api/credentials'
import { presentationsAPI } from '../../api/presentations'
import { useAuth } from '../../contexts/AuthContext'

function fmt(d) { return d ? new Date(d).toLocaleDateString() : '—' }

export default function HolderDashboard() {
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [credentials, setCredentials] = useState([])
  const [requests, setRequests] = useState([])
  const [history, setHistory] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const [cRes, rRes, hRes] = await Promise.all([
          credentialsAPI.getMyCredentials(),
          presentationsAPI.getIncoming(),
          presentationsAPI.getHistory({ limit: 5 }),
        ])
        setCredentials(cRes.data?.credentials || cRes.data || [])
        setRequests(rRes.data?.requests || rRes.data || [])
        setHistory(hRes.data?.history || hRes.data || [])
      } catch {
        setCredentials([]); setRequests([]); setHistory([])
      } finally { setLoading(false) }
    }
    load()
  }, [])

  const pending = requests.filter(r => r.status === 'pending').length
  const approved = history.filter(h => h.status === 'approved').length

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="My Dashboard" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
          ) : (
            <>
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-slate-900">Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋</h2>
                <p className="text-sm text-slate-500 mt-0.5">Here's a summary of your digital identity wallet</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
                <StatCard title="My Credentials" value={credentials.length} icon={FileCheck} color="blue" />
                <StatCard title="Pending Requests" value={pending} icon={Bell} color="amber" />
                <StatCard title="Approved Disclosures" value={approved} icon={History} color="emerald" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Recent credentials */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-blue-600" /> My Wallet
                    </h3>
                    <Link to="/holder/wallet" className="text-sm text-blue-600 flex items-center gap-1 font-medium">
                      View all <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  {credentials.length === 0 ? (
                    <div className="py-12 text-center">
                      <Wallet className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">No credentials yet</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {credentials.slice(0, 4).map(c => (
                        <div key={c._id || c.id} className="px-6 py-3 flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileCheck className="w-4 h-4 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">{c.qualification || c.type}</p>
                            <p className="text-xs text-slate-400">{c.institution || '—'}</p>
                          </div>
                          <span className="badge-success text-xs">{c.status || 'active'}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Pending requests */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100">
                  <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                      <Bell className="w-4 h-4 text-amber-500" /> Pending Requests
                    </h3>
                    <Link to="/holder/requests" className="text-sm text-blue-600 flex items-center gap-1 font-medium">
                      View all <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                  {requests.filter(r => r.status === 'pending').length === 0 ? (
                    <div className="py-12 text-center">
                      <Bell className="w-10 h-10 text-slate-200 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">No pending requests</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-50">
                      {requests.filter(r => r.status === 'pending').slice(0, 4).map(r => (
                        <div key={r._id || r.id} className="px-6 py-3 flex items-center gap-3">
                          <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                            <Clock className="w-4 h-4 text-amber-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">{r.organisation || r.verifierName || '—'}</p>
                            <p className="text-xs text-slate-400">{r.credentialType?.replace('_', ' ') || '—'}</p>
                          </div>
                          <Link to={`/holder/disclose/${r._id || r.id}`}
                            className="text-xs text-blue-600 font-medium hover:underline flex-shrink-0">Respond</Link>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
