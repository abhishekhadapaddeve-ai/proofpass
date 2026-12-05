import React, { useState, useEffect } from 'react'
import { QrCode, Search, CheckCircle, XCircle, Shield, Loader, AlertTriangle } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import QRCodeDisplay from '../../components/QRCodeDisplay'
import LoadingSpinner from '../../components/LoadingSpinner'
import { verificationAPI } from '../../api/verification'

function ResultCard({ result }) {
  if (!result) return null
  const isValid = result.valid

  return (
    <div className={`rounded-xl border-2 p-5 mt-5 ${isValid ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
      <div className="flex items-center gap-3 mb-4">
        {isValid
          ? <CheckCircle className="w-8 h-8 text-emerald-600" />
          : <XCircle className="w-8 h-8 text-red-500" />
        }
        <div>
          <h3 className={`font-bold text-lg ${isValid ? 'text-emerald-900' : 'text-red-900'}`}>
            {isValid ? 'Credential Valid ✓' : 'Credential Invalid ✗'}
          </h3>
          <p className={`text-sm ${isValid ? 'text-emerald-700' : 'text-red-700'}`}>
            {result.message || (isValid ? 'Cryptographic proof verified successfully' : 'Verification failed')}
          </p>
        </div>
      </div>

      {result.disclosedClaims && Object.keys(result.disclosedClaims).length > 0 && (
        <div className="mt-3">
          <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider mb-2">Disclosed Claims</p>
          <div className="space-y-2">
            {Object.entries(result.disclosedClaims).map(([k, v]) => (
              <div key={k} className="flex gap-3 bg-white/60 rounded-lg px-3 py-2">
                <span className="text-xs text-slate-400 w-28 flex-shrink-0 capitalize">{k.replace('_', ' ')}</span>
                <span className="text-xs text-slate-800 font-medium">{String(v)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {result.issuerName && (
        <div className="mt-3 pt-3 border-t border-black/10 text-sm flex items-center gap-2">
          <Shield className={`w-4 h-4 ${isValid ? 'text-emerald-600' : 'text-red-500'}`} />
          <span className="text-slate-600">Issued by: <strong>{result.issuerName}</strong></span>
        </div>
      )}
      {result.credentialType && (
        <div className="text-xs text-slate-500 mt-1 ml-6">Type: {result.credentialType.replace('_', ' ')}</div>
      )}
    </div>
  )
}

export default function QRVerification() {
  const [token, setToken] = useState('')
  const [requests, setRequests] = useState([])
  const [selectedRequest, setSelectedRequest] = useState('')
  const [loading, setLoading] = useState(false)
  const [loadingReqs, setLoadingReqs] = useState(true)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const res = await verificationAPI.getRequests()
        setRequests(res.data?.requests || res.data || [])
      } catch { setRequests([]) }
      finally { setLoadingReqs(false) }
    }
    load()
  }, [])

  const qrValue = selectedRequest
    ? `${window.location.origin}/holder/disclose/${selectedRequest}`
    : token
      ? token
      : ''

  const handleVerify = async () => {
    if (!token.trim()) { setError('Enter a credential token or presentation ID'); return }
    setError(''); setLoading(true); setResult(null)
    try {
      const res = await verificationAPI.verifyToken(token.trim())
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Verification failed')
      setResult({ valid: false, message: err.response?.data?.message || 'Invalid or expired token' })
    } finally { setLoading(false) }
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="QR Verification" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto space-y-6">

            {/* QR from existing request */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <QrCode className="w-5 h-5 text-blue-600" /> Generate QR from Request
              </h3>
              {loadingReqs ? (
                <LoadingSpinner />
              ) : (
                <select value={selectedRequest} onChange={e => { setSelectedRequest(e.target.value); setToken('') }}
                  className="input">
                  <option value="">— Select an existing request —</option>
                  {requests.map(r => (
                    <option key={r._id || r.id} value={r._id || r.id}>
                      {r.applicantEmail || r.holderEmail || 'Unknown'} · {r.credentialType?.replace('_', ' ') || '—'}
                    </option>
                  ))}
                </select>
              )}
              {selectedRequest && (
                <div className="mt-5 flex justify-center">
                  <QRCodeDisplay
                    value={`${window.location.origin}/holder/disclose/${selectedRequest}`}
                    title="Scan to Verify"
                    subtitle="The holder scans this QR code to respond to your verification request"
                    size={200}
                  />
                </div>
              )}
            </div>

            {/* Manual token verification */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6">
              <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                <Search className="w-5 h-5 text-purple-600" /> Verify by Token
              </h3>
              <div className="flex gap-3">
                <input value={token} onChange={e => { setToken(e.target.value); setSelectedRequest('') }}
                  className="input flex-1" placeholder="Paste credential token or presentation ID..." />
                <button onClick={handleVerify} disabled={loading || !token.trim()}
                  className="btn-primary flex items-center gap-2 flex-shrink-0 px-5">
                  {loading ? <Loader className="w-4 h-4 animate-spin" /> : 'Verify'}
                </button>
              </div>

              {token && !selectedRequest && (
                <div className="mt-4 flex justify-center">
                  <QRCodeDisplay value={token} title="Token QR Code" size={160} />
                </div>
              )}

              {error && !result && (
                <div className="flex items-start gap-2 mt-4 p-3 bg-red-50 rounded-lg border border-red-200 text-sm text-red-700">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />{error}
                </div>
              )}

              <ResultCard result={result} />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
