import React, { useState, useEffect } from 'react'
import { Search, Filter, XCircle, Eye, AlertTriangle } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import Modal from '../../components/Modal'
import LoadingSpinner from '../../components/LoadingSpinner'
import { ToastContainer, useToast } from '../../components/Toast'
import { credentialsAPI } from '../../api/credentials'

function fmt(d) { return d ? new Date(d).toLocaleDateString() : '—' }

const STATUS_OPTS = ['all', 'active', 'revoked', 'expired']
const TYPE_OPTS = ['all', 'degree', 'identity', 'employment', 'age_verification']

function StatusBadge({ s }) {
  if (s === 'active') return <span className="badge-success">Active</span>
  if (s === 'revoked') return <span className="badge-error">Revoked</span>
  return <span className="badge-warning capitalize">{s}</span>
}

export default function ManageCredentials() {
  const { toasts, removeToast, success, error: showError } = useToast()
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [revokeModal, setRevokeModal] = useState(null)
  const [revoking, setRevoking] = useState(false)
  const [viewModal, setViewModal] = useState(null)

  const load = async () => {
    setLoading(true)
    try {
      const res = await credentialsAPI.getAll()
      setCredentials(res.data?.credentials || res.data || [])
    } catch {
      setCredentials([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const filtered = credentials.filter(c => {
    const name = (c.holderName || '').toLowerCase()
    const email = (c.holderEmail || '').toLowerCase()
    const q = search.toLowerCase()
    const matchSearch = !q || name.includes(q) || email.includes(q)
    const matchStatus = filterStatus === 'all' || c.status === filterStatus
    const matchType = filterType === 'all' || c.type === filterType
    return matchSearch && matchStatus && matchType
  })

  const handleRevoke = async () => {
    if (!revokeModal) return
    setRevoking(true)
    try {
      await credentialsAPI.revoke(revokeModal._id || revokeModal.id)
      setCredentials(prev => prev.map(c =>
        (c._id || c.id) === (revokeModal._id || revokeModal.id) ? { ...c, status: 'revoked' } : c
      ))
      success('Credential revoked successfully')
      setRevokeModal(null)
    } catch {
      showError('Failed to revoke credential')
    } finally {
      setRevoking(false)
    }
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Manage Credentials" />
        <main className="flex-1 overflow-y-auto p-6">
          <ToastContainer toasts={toasts} removeToast={removeToast} />

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)}
                className="input pl-9 py-2" placeholder="Search by holder name or email..." />
            </div>
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
              className="input w-auto py-2 capitalize">
              {STATUS_OPTS.map(s => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s}</option>)}
            </select>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="input w-auto py-2">
              {TYPE_OPTS.map(t => <option key={t} value={t}>{t === 'all' ? 'All Types' : t.replace('_', ' ')}</option>)}
            </select>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100">
            {loading ? (
              <div className="py-20 flex items-center justify-center"><LoadingSpinner size="lg" /></div>
            ) : filtered.length === 0 ? (
              <div className="py-20 text-center">
                <Filter className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <p className="text-slate-400">No credentials found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Holder', 'Type', 'Issued Date', 'Expiry', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filtered.map(c => (
                      <tr key={c._id || c.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="font-medium text-slate-900">{c.holderName || '—'}</div>
                          <div className="text-xs text-slate-400">{c.holderEmail}</div>
                        </td>
                        <td className="px-5 py-4 text-slate-600 capitalize">{c.type?.replace('_', ' ') || '—'}</td>
                        <td className="px-5 py-4 text-slate-500">{fmt(c.issuedAt)}</td>
                        <td className="px-5 py-4 text-slate-500">{fmt(c.expiryDate)}</td>
                        <td className="px-5 py-4"><StatusBadge s={c.status || 'active'} /></td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button onClick={() => setViewModal(c)}
                              className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors">
                              <Eye className="w-4 h-4" />
                            </button>
                            {c.status !== 'revoked' && (
                              <button onClick={() => setRevokeModal(c)}
                                className="p-1.5 rounded-lg hover:bg-red-50 text-red-500 transition-colors">
                                <XCircle className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* View Modal */}
      <Modal isOpen={!!viewModal} onClose={() => setViewModal(null)} title="Credential Details">
        {viewModal && (
          <div className="space-y-3">
            {Object.entries({
              'Holder Name': viewModal.holderName, 'Holder Email': viewModal.holderEmail,
              'Type': viewModal.type, 'Institution': viewModal.institution,
              'Qualification': viewModal.qualification, 'Graduation Year': viewModal.graduationYear,
              'Issued': fmt(viewModal.issuedAt), 'Expiry': fmt(viewModal.expiryDate),
              'Status': viewModal.status || 'active', 'ID': viewModal._id || viewModal.id,
            }).map(([k, v]) => (
              <div key={k} className="flex gap-3 py-1.5 border-b border-slate-50 last:border-0">
                <span className="text-sm text-slate-400 w-32 flex-shrink-0">{k}</span>
                <span className="text-sm text-slate-900 font-medium break-all">{v || '—'}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Revoke confirm modal */}
      <Modal isOpen={!!revokeModal} onClose={() => setRevokeModal(null)} title="Revoke Credential" size="sm">
        {revokeModal && (
          <div>
            <div className="flex items-center gap-3 p-4 bg-red-50 rounded-xl mb-5">
              <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-red-900">This action cannot be undone</p>
                <p className="text-sm text-red-700 mt-0.5">The credential for <strong>{revokeModal.holderName}</strong> will be permanently revoked.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setRevokeModal(null)} className="flex-1 btn-secondary">Cancel</button>
              <button onClick={handleRevoke} disabled={revoking}
                className="flex-1 bg-red-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-red-600 flex items-center justify-center gap-2">
                {revoking ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                Revoke
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
