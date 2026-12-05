import React, { useState } from 'react'
import { Copy, CheckCircle, User, Building2, Key, Shield } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { useAuth } from '../../contexts/AuthContext'

export default function IssuerProfile() {
  const { user } = useAuth()
  const [copied, setCopied] = useState(false)
  const pubKey = user?.publicKey || ''

  const handleCopy = () => {
    navigator.clipboard.writeText(pubKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Issuer Profile" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Identity card */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 text-white">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold">{user?.name || 'Issuer'}</h2>
                  <p className="text-blue-200 text-sm">{user?.email}</p>
                  <span className="inline-block mt-1 text-xs bg-white/20 px-2.5 py-0.5 rounded-full font-medium">
                    Issuer account
                  </span>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-600" /> Institution Information
              </h3>
              <div className="space-y-4">
                {[
                  { label: 'Full Name', value: user?.name || '—' },
                  { label: 'Email Address', value: user?.email || '—' },
                  { label: 'Organisation', value: user?.organisation || '—' },
                  { label: 'Role', value: 'Issuer' },
                ].map(r => (
                  <div key={r.label} className="flex items-center gap-4 py-2 border-b border-slate-50 last:border-0">
                    <span className="text-sm text-slate-400 w-36 flex-shrink-0">{r.label}</span>
                    <span className="text-sm font-medium text-slate-900">{r.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Public Key */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Key className="w-5 h-5 text-blue-600" /> Public Signing Key
                </h3>
                {pubKey && <button onClick={handleCopy}
                  className="flex items-center gap-1.5 text-sm px-3 py-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-600">
                  {copied ? <CheckCircle className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                  {copied ? 'Copied!' : 'Copy Key'}
                </button>}
              </div>
              <pre className="bg-slate-50 rounded-xl border border-slate-100 p-4 text-xs font-mono text-slate-700 overflow-x-auto whitespace-pre-wrap break-all">
                {pubKey || 'The signing public key is configured by the server administrator and is not exposed in this profile.'}
              </pre>
              <div className="mt-3 flex items-start gap-2 text-xs text-slate-500 bg-blue-50 p-3 rounded-lg">
                <Shield className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" />
                The private signing key stays on the server. Verification uses the matching public key configured by the server administrator.
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
