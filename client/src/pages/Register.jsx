import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Shield, Eye, EyeOff, AlertCircle, Building2 } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const ROLES = [
  { value: 'issuer', label: '🏛️ Issuer — University, college, employer' },
  { value: 'holder', label: '👤 Holder — Student, professional, individual' },
  { value: 'verifier', label: '🏢 Verifier — Company, recruiter, organisation' },
]

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'holder', organisation: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      const payload = { ...form }
      if (form.role === 'holder') delete payload.organisation
      const user = await register(payload)
      navigate(`/${user.role}/dashboard`, { replace: true })
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 justify-center">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-navy-900 text-2xl">ProofPass</span>
          </Link>
          <h2 className="text-2xl font-bold text-slate-900 mt-6">Create your account</h2>
          <p className="text-slate-500 text-sm mt-1">Start verifying credentials with privacy</p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 p-8">
          {error && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3 mb-5">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Full Name</label>
              <input name="name" type="text" required value={form.name} onChange={handleChange}
                className="input" placeholder="Jane Smith" />
            </div>
            <div>
              <label className="label">Email address</label>
              <input name="email" type="email" required value={form.email} onChange={handleChange}
                className="input" placeholder="you@example.com" />
            </div>
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input name="password" type={showPass ? 'text' : 'password'} required
                  value={form.password} onChange={handleChange}
                  className="input pr-11" placeholder="Min. 8 characters" minLength={8} />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="label">I am a...</label>
              <select name="role" value={form.role} onChange={handleChange} className="input">
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>
            {(form.role === 'issuer' || form.role === 'verifier') && (
              <div>
                <label className="label">
                  <Building2 className="w-4 h-4 inline mr-1" />
                  Organisation Name
                </label>
                <input name="organisation" type="text" required={form.role !== 'holder'}
                  value={form.organisation} onChange={handleChange}
                  className="input" placeholder="e.g. State University" />
              </div>
            )}
            <button type="submit" disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading
                ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : 'Create Account'
              }
            </button>
          </form>
          <p className="text-center text-sm text-slate-500 mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-blue-600 font-medium hover:text-blue-700">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
