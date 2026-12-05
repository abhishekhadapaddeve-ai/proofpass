import React, { useState, useEffect } from 'react'
import { Bell, ChevronRight, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import Modal from '../../components/Modal'
import LoadingSpinner from '../../components/LoadingSpinner'
import { ToastContainer, useToast } from '../../components/Toast'
import { presentationsAPI } from '../../api/presentations'

function fmt(d) { return d ? new Date(d).toLocaleDateString() : '—' }

function StatusBadge({ status }) {
  if (status === 'pending') return <span className="badge-warning flex items-center gap-1"><Clock className="w-3 h-3" />Pending</span>
  if (status === 'approved') return <span className="badge-success flex items-center gap-1"><CheckCircle className="w-3 h-3" />Approved</span>
  if (status === 'rejected') return <span className="badge-error flex items-center gap-1"><XCircle className="w-3 h-3" />Rejected</span>
  return <span className="badge-info capitalize">{status}</span>
}

export default function VerificationRequests() {
  const { toasts, removeToast, success, error: showError } = useToast()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [rejectModal, setRejectModal] = useState(null)
  const [rejecting, setRejecting] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const res = await presentationsAPI.getIncoming()
      setRequests(res.data?.requests || res.data || [])
    } catch { setRequests([]) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const handleReject = async () => {
    if (!rejectModal) return
    setRejecting(true)
    try {
      await presentationsAPI.reject(rejectModal._id || rejectModal.id)
      setRequests(prev => prev.map(r =>
        (r._id || r.id) === (rejectModal._id || rejectModal.id) ? { ...r, status: 'rejected' } : r
      ))
      success('Request rejected')
      setRejectModal(null)
    } catch { showError('Failed to reject request') }
    finally { setRejecting(false) }
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Verification Requests" />
        <main className="flex-1 overflow-y-auto p-6">
          <ToastContainer toasts={toasts} removeToast={removeToast} />

          {loading ? (
            <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <Bell className="w-10 h-10 text-slate-300" />
              </div>
              <div className="text-center">
                <h3 className="text-slate-700 font-semibold">No verification requests</h3>
                <p className="text-slate-400 text-sm mt-1">When organisations request to verify your credentials, they'll appear here</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {requests.map(r => (
                <div key={r._id || r.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                          <span className="text-lg">🏢</span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{r.organisation || r.verifierName || 'Unknown Organisation'}</h3>
                          <p className="text-xs text-slate-400">{r.verifierEmail || ''}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 ml-13 mt-3">
                        <Detail label="Credential Type" value={r.credentialType?.replace('_', ' ') || '—'} />
                        <Detail label="Purpose" value={r.purpose || '—'} />
                        <Detail label="Requested On" value={fmt(r.createdAt)} />
                        <Detail label="Expires" value={fmt(r.expiresAt || r.requestExpiry)} />
                      </div>
                      {r.requiredClaims?.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {r.requiredClaims.map(cl => (
                            <span key={cl} className="text-xs bg-purple-50 text-purple-700 px-2 py-0.5 rounded-full font-medium capitalize">{cl.replace('_', ' ')}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <StatusBadge status={r.status || 'pending'} />
                    </div>
                  </div>

                  {r.status === 'pending' && (
                    <div className="flex items-center gap-3 mt-4 pt-4 border-t border-slate-50">
                      <Link
                        to={`/holder/disclose/${r._id || r.id}`}
                        className="btn-primary flex items-center gap-1.5 text-sm py-2"
                      >
                        Respond <ChevronRight className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => setRejectModal(r)}
                        className="text-sm text-red-500 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 font-medium transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <Modal isOpen={!!rejectModal} onClose={() => setRejectModal(null)} title="Reject Request" size="sm">
        {rejectModal && (
          <div>
            <div className="flex items-start gap-3 p-4 bg-red-50 rounded-xl mb-5">
              <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">
                You are about to reject the verification request from <strong>{rejectModal.organisation || 'this organisation'}</strong>. They will be notified.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setRejectModal(null)} className="flex-1 btn-secondary">Cancel</button>
              <button onClick={handleReject} disabled={rejecting}
                className="flex-1 bg-red-500 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-red-600 flex items-center justify-center gap-2">
                {rejecting && <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />}
                Reject Request
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <span className="text-xs text-slate-400">{label}: </span>
      <span className="text-xs text-slate-700 font-medium capitalize">{value}</span>
    </div>
  )
}
