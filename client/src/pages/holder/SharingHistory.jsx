import React, { useState, useEffect } from 'react'
import { History, Building2, CheckCircle, XCircle } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { presentationsAPI } from '../../api/presentations'

function fmt(d) { return d ? new Date(d).toLocaleDateString() : '—' }

export default function SharingHistory() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const res = await presentationsAPI.getHistory()
        setHistory(res.data?.history || res.data || [])
      } catch { setHistory([]) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Sharing History" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
          ) : history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <History className="w-10 h-10 text-slate-300" />
              </div>
              <div className="text-center">
                <h3 className="text-slate-700 font-semibold">No sharing history</h3>
                <p className="text-slate-400 text-sm mt-1">When you approve verification requests, a record appears here</p>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-slate-100">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      {['Organisation', 'Claims Shared', 'Credential Type', 'Date', 'Result'].map(h => (
                        <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {history.map(h => (
                      <tr key={h._id || h.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                              <Building2 className="w-3.5 h-3.5 text-purple-600" />
                            </div>
                            <span className="font-medium text-slate-900">{h.organisation || h.verifierName || '—'}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1">
                            {(h.disclosedClaims || h.claimsShared || []).map(c => (
                              <span key={c} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full capitalize">{c.replace('_', ' ')}</span>
                            ))}
                            {(!h.disclosedClaims && !h.claimsShared) && <span className="text-slate-400 text-xs">—</span>}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-slate-600 capitalize">{h.credentialType?.replace('_', ' ') || '—'}</td>
                        <td className="px-5 py-4 text-slate-500">{fmt(h.approvedAt || h.createdAt)}</td>
                        <td className="px-5 py-4">
                          {h.status === 'approved' || h.result === 'verified' ? (
                            <span className="badge-success flex items-center gap-1 w-fit"><CheckCircle className="w-3 h-3" />Shared</span>
                          ) : (
                            <span className="badge-error flex items-center gap-1 w-fit"><XCircle className="w-3 h-3" />Rejected</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
