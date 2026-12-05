import React, { useState } from 'react'
import { CheckCircle, PlusCircle, Loader, QrCode } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import QRCodeDisplay from '../../components/QRCodeDisplay'
import { verificationAPI } from '../../api/verification'

const TYPES = [
  { value: 'degree', label: 'Academic Degree' },
  { value: 'identity', label: 'Identity Document' },
  { value: 'employment', label: 'Employment Record' },
  { value: 'age_verification', label: 'Age Verification' },
]

const AVAILABLE_CLAIMS = [
  { key: 'qualification', label: 'Qualification' },
  { key: 'institution', label: 'Institution' },
  { key: 'graduationYear', label: 'Graduation Year' },
  { key: 'holderName', label: 'Full Name' },
  { key: 'holderEmail', label: 'Email Address' },
]

export default function CreateRequest() {
  const [form, setForm] = useState({
    applicantEmail: '', credentialType: 'degree',
    requiredClaims: ['qualification', 'institution'],
    purpose: '', requestExpiry: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const toggleClaim = (key) => {
    setForm(f => ({
      ...f,
      requiredClaims: f.requiredClaims.includes(key)
        ? f.requiredClaims.filter(c => c !== key)
        : [...f.requiredClaims, key],
    }))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.requiredClaims.length === 0) { setError('Select at least one required claim'); return }
    setError(''); setLoading(true)
    try {
      const res = await verificationAPI.createRequest(form)
      setSuccess(res.data?.request || res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create request')
    } finally { setLoading(false) }
  }

  if (success) {
    const reqId = success._id || success.id || success.requestId
    const qrValue = `${window.location.origin}/holder/disclose/${reqId}`

    return (
      <div className="flex h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar title="Create Verification Request" />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto">
              <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 text-center">
                <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">Verification Request Created!</h2>
                <p className="text-slate-500 text-sm mt-2 mb-6">
                  Share this QR code with <strong>{success.applicantEmail || form.applicantEmail}</strong>. They can scan it to respond.
                </p>
                <div className="flex justify-center">
                  <QRCodeDisplay
                    value={qrValue}
                    title="Scan to Respond"
                    subtitle="The holder scans this QR code with their ProofPass account to view and respond to your request."
                    size={200}
                  />
                </div>
                <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 text-sm text-slate-600 text-left">
                  <p><strong>Request ID:</strong> <code className="font-mono text-xs text-slate-700">{reqId}</code></p>
                  <p className="mt-1"><strong>Purpose:</strong> {success.purpose || form.purpose}</p>
                  <p className="mt-1"><strong>Credential Type:</strong> {success.credentialType || form.credentialType}</p>
                </div>
                <button
                  onClick={() => { setSuccess(null); setForm({ applicantEmail: '', credentialType: 'degree', requiredClaims: ['qualification', 'institution'], purpose: '', requestExpiry: '' }) }}
                  className="btn-primary mt-6 flex items-center gap-2 mx-auto"
                >
                  <PlusCircle className="w-4 h-4" /> New Request
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Create Verification Request" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
              <h2 className="text-xl font-semibold text-slate-900 mb-6">New Verification Request</h2>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">{error}</div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="label">Applicant Email *</label>
                  <input name="applicantEmail" type="email" required value={form.applicantEmail} onChange={handleChange}
                    className="input" placeholder="applicant@example.com" />
                </div>
                <div>
                  <label className="label">Credential Type *</label>
                  <select name="credentialType" value={form.credentialType} onChange={handleChange} className="input">
                    {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Required Claims *</label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {AVAILABLE_CLAIMS.map(c => (
                      <label key={c.key}
                        className={`flex items-center gap-2.5 p-3 rounded-lg border-2 cursor-pointer transition-all
                          ${form.requiredClaims.includes(c.key) ? 'border-blue-200 bg-blue-50' : 'border-slate-100 bg-slate-50 hover:border-slate-200'}`}>
                        <input type="checkbox" checked={form.requiredClaims.includes(c.key)}
                          onChange={() => toggleClaim(c.key)} className="w-4 h-4 accent-blue-600" />
                        <span className="text-sm font-medium text-slate-700">{c.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="label">Purpose of Verification *</label>
                  <textarea name="purpose" required value={form.purpose} onChange={handleChange}
                    className="input resize-none" rows={2} placeholder="e.g. Employment background check, university admission..." />
                </div>
                <div>
                  <label className="label">Request Expiry Date</label>
                  <input name="requestExpiry" type="date" value={form.requestExpiry} onChange={handleChange} className="input" />
                </div>
                <button type="submit" disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base">
                  {loading
                    ? <><Loader className="w-5 h-5 animate-spin" /> Creating Request...</>
                    : <><QrCode className="w-5 h-5" /> Create & Generate QR</>
                  }
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
