import React, { useState } from 'react'
import { CheckCircle, PlusCircle, Loader } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import { credentialsAPI } from '../../api/credentials'
import { useAuth } from '../../contexts/AuthContext'

const TYPES = [
  { value: 'degree', label: 'Academic Degree' },
  { value: 'identity', label: 'Identity Document' },
  { value: 'employment', label: 'Employment Record' },
  { value: 'age_verification', label: 'Age Verification' },
]

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 10 }, (_, i) => CURRENT_YEAR - 5 + i)

export default function IssueCredential() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    holderName: '', holderEmail: '', type: 'degree',
    institution: user?.organisation || '', qualification: '',
    graduationYear: String(CURRENT_YEAR), expiryDate: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(null)

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await credentialsAPI.issue(form)
      setSuccess(res.data?.credential || res.data)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to issue credential. Try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar title="Issue Credential" />
          <main className="flex-1 overflow-y-auto p-6 flex items-start justify-center pt-16">
            <div className="max-w-md w-full text-center">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Credential Issued!</h2>
              <p className="text-slate-500 mt-2 text-sm">The credential has been digitally signed and issued to <strong>{success.holderEmail || form.holderEmail}</strong>.</p>
              <div className="bg-slate-50 rounded-xl border border-slate-200 mt-6 p-5 text-left space-y-2.5">
                <Row label="Credential ID" value={success._id || success.id || '—'} mono />
                <Row label="Holder" value={success.holderName || form.holderName} />
                <Row label="Type" value={success.type || form.type} />
                <Row label="Institution" value={success.institution || form.institution} />
                <Row label="Qualification" value={success.qualification || form.qualification} />
                <Row label="Status" value="Active ✓" />
              </div>
              <div className="mt-5 p-4 bg-blue-50 rounded-xl border border-blue-100 text-sm text-blue-700">
                The credential is now available in the holder’s ProofPass wallet at <strong>{success.holderEmail || form.holderEmail}</strong>.
              </div>
              <button
                onClick={() => { setSuccess(null); setForm({ holderName: '', holderEmail: '', type: 'degree', institution: user?.organisation || '', qualification: '', graduationYear: String(CURRENT_YEAR), expiryDate: '' }) }}
                className="btn-primary mt-6 flex items-center gap-2 mx-auto"
              >
                <PlusCircle className="w-4 h-4" /> Issue Another
              </button>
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
        <Navbar title="Issue Credential" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
              <h2 className="text-xl font-semibold text-slate-900 mb-6">Issue a New Digital Credential</h2>
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-6">{error}</div>
              )}
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="label">Holder Name *</label>
                    <input name="holderName" required value={form.holderName} onChange={handleChange}
                      className="input" placeholder="Jane Smith" />
                  </div>
                  <div>
                    <label className="label">Holder Email *</label>
                    <input name="holderEmail" type="email" required value={form.holderEmail} onChange={handleChange}
                      className="input" placeholder="jane@example.com" />
                  </div>
                </div>
                <div>
                  <label className="label">Credential Type *</label>
                  <select name="type" value={form.type} onChange={handleChange} className="input">
                    {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="label">Institution Name *</label>
                    <input name="institution" required value={form.institution} onChange={handleChange}
                      className="input" placeholder="State University" />
                  </div>
                  <div>
                    <label className="label">Qualification *</label>
                    <input name="qualification" required value={form.qualification} onChange={handleChange}
                      className="input" placeholder="B.E. Computer Engineering" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="label">Graduation Year</label>
                    <select name="graduationYear" value={form.graduationYear} onChange={handleChange} className="input">
                      {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Expiry Date</label>
                    <input name="expiryDate" type="date" value={form.expiryDate} onChange={handleChange} className="input" />
                  </div>
                </div>
                <div className="pt-2">
                  <button type="submit" disabled={loading}
                    className="btn-primary w-full flex items-center justify-center gap-2 py-3 text-base">
                    {loading
                      ? <><Loader className="w-5 h-5 animate-spin" /> Issuing Credential...</>
                      : <><PlusCircle className="w-5 h-5" /> Issue Digital Credential</>
                    }
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function Row({ label, value, mono }) {
  return (
    <div className="flex gap-3">
      <span className="text-xs text-slate-400 w-28 flex-shrink-0 pt-0.5">{label}</span>
      <span className={`text-xs text-slate-800 break-all ${mono ? 'font-mono' : 'font-medium'}`}>{value}</span>
    </div>
  )
}
