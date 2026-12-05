import React, { useState, useEffect } from 'react'
import { Wallet, RefreshCw } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import CredentialCard from '../../components/CredentialCard'
import Modal from '../../components/Modal'
import LoadingSpinner from '../../components/LoadingSpinner'
import { credentialsAPI } from '../../api/credentials'

function fmt(d) { return d ? new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—' }

export default function HolderWallet() {
  const [credentials, setCredentials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

  const load = async () => {
    setLoading(true); setError('')
    try {
      const res = await credentialsAPI.getMyCredentials()
      setCredentials(res.data?.credentials || res.data || [])
    } catch {
      setError('Failed to load credentials')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="My Wallet" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Your Digital Credentials</h2>
              <p className="text-sm text-slate-500 mt-0.5">{credentials.length} credential{credentials.length !== 1 ? 's' : ''} in your wallet</p>
            </div>
            <button onClick={load} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 transition-colors">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
          ) : error ? (
            <div className="text-center py-16">
              <p className="text-red-500 mb-4">{error}</p>
              <button onClick={load} className="btn-primary">Retry</button>
            </div>
          ) : credentials.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                <Wallet className="w-10 h-10 text-slate-300" />
              </div>
              <div className="text-center">
                <h3 className="text-slate-700 font-semibold">Your wallet is empty</h3>
                <p className="text-slate-400 text-sm mt-1">Credentials issued to you will appear here</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {credentials.map(c => (
                <CredentialCard key={c._id || c.id} credential={c} onClick={() => setSelected(c)} />
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Detail modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Credential Details" size="md">
        {selected && (
          <div className="space-y-3">
            {[
              { l: 'Credential ID', v: selected._id || selected.id, mono: true },
              { l: 'Holder Name', v: selected.holderName || selected.credentialSubject?.holderName },
              { l: 'Holder Email', v: selected.holderEmail || selected.credentialSubject?.holderEmail },
              { l: 'Type', v: selected.type?.replace('_', ' ') },
              { l: 'Institution', v: selected.institution || selected.credentialSubject?.institution },
              { l: 'Qualification', v: selected.qualification || selected.credentialSubject?.qualification },
              { l: 'Graduation Year', v: selected.graduationYear || selected.credentialSubject?.graduationYear },
              { l: 'Issue Date', v: fmt(selected.issuedAt || selected.issueDate) },
              { l: 'Expiry Date', v: fmt(selected.expiryDate) },
              { l: 'Status', v: selected.status || 'active' },
            ].map(r => (
              <div key={r.l} className="flex gap-3 py-2 border-b border-slate-50 last:border-0">
                <span className="text-sm text-slate-400 w-32 flex-shrink-0">{r.l}</span>
                <span className={`text-sm text-slate-900 font-medium break-all ${r.mono ? 'font-mono text-xs' : ''}`}>{r.v || '—'}</span>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  )
}
