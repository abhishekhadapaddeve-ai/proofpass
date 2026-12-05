import React, { useState, useEffect } from 'react'
import { CheckCircle, XCircle, Clock, Shield, User, AlertTriangle } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import Modal from '../../components/Modal'
import LoadingSpinner from '../../components/LoadingSpinner'
import { verificationAPI } from '../../api/verification'

function fmt(d) { return d ? new Date(d).toLocaleDateString() : '—' }

function StatusBadge({ status }) {
  if (status === 'verified') return <span className="badge-success flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3" />Verified</span>
  if (status === 'invalid') return <span className="badge-error flex items-center gap-1 w-fit"><XCircle className="w-3 h-3" />Invalid</span>
  if (status === 'expired') return <span className="badge-warning flex items-center gap-1 w-fit"><Clock className="w-3 h-3" />Expired</span>
  if (status === 'revoked') return <span className="badge-error flex items-center gap-1 w-fit"><AlertTriangle className="w-3 h-3" />Revoked</span>
  if (status === 'pending') return <span className="badge-warning flex items-center gap-1 w-fit"><Clock className="w-3 h-3" />Pending</span>
  return <span className="badge-info capitalize">{status}</span>
}

export default function VerificationResults() {
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await verificationAPI.getResults()
        setResults(res.data?.results || res.data || [])
      } catch { setResults([]) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Verification Results" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
          ) : results.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <Shield className="w-10 h-10 text-slate-300" />
              </div>
              <div className="text-center">
                <h3 className="text-slate-700 font-semibold">No results yet</h3>
                <p className="text-slate-400 text-sm mt-1">Verification results from holders will appear here</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map(r => (
                <div
                  key={r._id || r.id}
                  onClick={() => setSelected(r)}
                  className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <User className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-slate-900">{r.holderName || r.holderEmail || '—'}</h3>
                        <p className="text-sm text-slate-500 capitalize">{r.credentialType?.replace('_', ' ') || '—'}</p>
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {(r.disclosedClaims || []).map(c => (
                            <span key={c} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full capitalize font-medium">{c.replace('_', ' ')}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <StatusBadge status={r.status || r.result || 'pending'} />
                      <span className="text-xs text-slate-400">{fmt(r.verifiedAt || r.createdAt)}</span>
                      {r.signatureValid && (
                        <span className="text-xs text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <Shield className="w-3 h-3" /> Signature Valid
                        </span>
                      )}
                    </div>
                  </div>
                  {r.issuerName && (
                    <div className="mt-3 pt-3 border-t border-slate-50 text-xs text-slate-400">
                      Issued by: <span className="text-slate-600 font-medium">{r.issuerName}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Verification Result Details">
        {selected && (
          <div className="space-y-4">
            <div className="flex items-center justify-center py-2">
              <StatusBadge status={selected.status || selected.result || 'pending'} />
            </div>
            <div className="space-y-2.5">
              {[
                { l: 'Holder', v: selected.holderName || selected.holderEmail },
                { l: 'Credential Type', v: selected.credentialType?.replace('_', ' ') },
                { l: 'Issuer', v: selected.issuerName || selected.issuerId },
                { l: 'Verified On', v: selected.verifiedAt ? new Date(selected.verifiedAt).toLocaleString() : '—' },
                { l: 'Signature', v: selected.signatureValid ? '✅ Valid' : '❌ Invalid' },
                { l: 'Result', v: selected.status || selected.result },
              ].map(r => (
                <div key={r.l} className="flex gap-3 py-2 border-b border-slate-50 last:border-0">
                  <span className="text-sm text-slate-400 w-32 flex-shrink-0">{r.l}</span>
                  <span className="text-sm text-slate-900 font-medium capitalize">{r.v || '—'}</span>
                </div>
              ))}
            </div>
            {selected.disclosedClaims?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-2">Disclosed Claims</p>
                <div className="flex flex-wrap gap-2">
                  {selected.disclosedClaims.map(c => (
                    <span key={c} className="badge-success text-xs">{c.replace('_', ' ')}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
