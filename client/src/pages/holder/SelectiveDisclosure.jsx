import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Eye, EyeOff, Shield, Building2, CheckCircle, Loader,
  Lock, ArrowRight, AlertTriangle
} from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import LoadingSpinner from '../../components/LoadingSpinner'
import { ToastContainer, useToast } from '../../components/Toast'
import { presentationsAPI } from '../../api/presentations'
import { credentialsAPI } from '../../api/credentials'

const CLAIM_LABELS = {
  qualification: 'Qualification',
  institution: 'Institution',
  graduationYear: 'Graduation Year',
  holderName: 'Full Name',
  holderEmail: 'Email Address',
  dateOfBirth: 'Date of Birth',
  homeAddress: 'Home Address',
  registrationNumber: 'Registration Number',
  type: 'Credential Type',
}

export default function SelectiveDisclosure() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const { toasts, removeToast, success, error: showError } = useToast()

  const [loading, setLoading] = useState(true)
  const [request, setRequest] = useState(null)
  const [credential, setCredential] = useState(null)
  const [checkedClaims, setCheckedClaims] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [approved, setApproved] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const rRes = await presentationsAPI.getById(requestId)
        const req = rRes.data?.request || rRes.data

        setRequest(req?.request || req || {
          _id: requestId, organisation: 'Sample Organisation',
          purpose: 'Employment verification', credentialType: 'degree',
          requiredClaims: ['qualification', 'institution', 'graduationYear'],
        })

        // fetch holder's credentials
        const cRes = await credentialsAPI.getMyCredentials()
        const creds = cRes.data?.credentials || cRes.data || []
        const credentialId = req?.credential?._id || req?.credential?.id || req?.credential
        setCredential(creds.find(c => (c._id || c.id) === credentialId) || creds[0] || null)

        // init checkboxes — required claims checked by default
        const req2 = req || {}
        const required = req2.requiredClaims || ['qualification', 'institution']
        const init = {}
        required.forEach(c => { init[c] = true })
        setCheckedClaims(init)
      } catch (e) {
        setRequest({
          _id: requestId, organisation: 'Unknown Organisation',
          purpose: 'Verification', credentialType: 'degree',
          requiredClaims: ['qualification', 'institution'],
        })
      } finally { setLoading(false) }
    }
    load()
  }, [requestId])

  const allClaims = credential
    ? Object.keys(credential).filter(k =>
        !['_id', 'id', '__v', 'issuerId', 'issuerPublicKey', 'signature', 'issuedAt', 'expiryDate', 'status', 'revoked'].includes(k)
      )
    : request?.requiredClaims || []

  const sharedCount = Object.values(checkedClaims).filter(Boolean).length
  const totalCount = allClaims.length

  const toggleClaim = (key) => {
    setCheckedClaims(prev => ({ ...prev, [key]: !prev[key] }))
  }

  const handleApprove = async () => {
    const selected = Object.entries(checkedClaims).filter(([, v]) => v).map(([k]) => k)
    if (selected.length === 0) { showError('Select at least one claim to share'); return }
    setSubmitting(true)
    try {
      const res = await presentationsAPI.approve(requestId, { disclosedClaims: selected })
      setApproved(res.data)
      success('Credential proof generated and shared!')
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to generate proof')
    } finally { setSubmitting(false) }
  }

  if (loading) return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex items-center justify-center"><LoadingSpinner size="lg" /></div>
    </div>
  )

  if (approved) {
    return (
      <div className="flex h-screen bg-slate-50">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Navbar title="Selective Disclosure" />
          <main className="flex-1 overflow-y-auto p-6 flex items-start justify-center pt-12">
            <div className="max-w-lg w-full text-center">
              <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="w-10 h-10 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900">Proof Generated!</h2>
              <p className="text-slate-500 mt-2 text-sm">
                Your selective disclosure proof has been sent to <strong>{request?.organisation}</strong>.
              </p>
              <div className="mt-6 p-5 bg-slate-50 rounded-xl border border-slate-200 text-left space-y-3">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Proof Reference</p>
                <p className="font-mono text-xs text-slate-700 break-all">{approved?.presentationId || approved?._id || 'pp-' + Date.now()}</p>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-3">Claims Shared</p>
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(checkedClaims).filter(([,v]) => v).map(([k]) => (
                    <span key={k} className="badge-success text-xs">{CLAIM_LABELS[k] || k}</span>
                  ))}
                </div>
              </div>
              <button onClick={() => navigate('/holder/requests')} className="btn-primary mt-6 inline-flex items-center gap-2">
                Back to Requests <ArrowRight className="w-4 h-4" />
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
        <Navbar title="Selective Disclosure" />
        <main className="flex-1 overflow-y-auto p-6">
          <ToastContainer toasts={toasts} removeToast={removeToast} />
          <div className="max-w-2xl mx-auto space-y-5">

            {/* Request info */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-slate-900">{request?.organisation || 'Organisation'}</h2>
                  <p className="text-sm text-slate-500">is requesting verification of your credential</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-3 bg-slate-50 rounded-lg p-3">
                <Detail label="Credential Type" value={request?.credentialType?.replace('_', ' ') || '—'} />
                <Detail label="Purpose" value={request?.purpose || '—'} />
              </div>
            </div>

            {/* Claims checklist */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-blue-600" /> Select Claims to Share
                </h3>
                <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  {sharedCount} of {totalCount} claims
                </span>
              </div>

              <div className="space-y-2.5">
                {allClaims.map(key => {
                  const isRequired = request?.requiredClaims?.includes(key)
                  const isChecked = !!checkedClaims[key]
                  const rawValue = credential?.[key] || '—'

                  return (
                    <div
                      key={key}
                      onClick={() => toggleClaim(key)}
                      className={`flex items-center gap-4 p-3.5 rounded-xl border-2 cursor-pointer transition-all duration-150
                        ${isChecked
                          ? 'border-blue-200 bg-blue-50'
                          : 'border-slate-100 bg-slate-50 hover:border-slate-200'
                        }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center flex-shrink-0 border-2 transition-colors
                        ${isChecked ? 'bg-blue-600 border-blue-600' : 'border-slate-300 bg-white'}`}>
                        {isChecked && <CheckCircle className="w-4 h-4 text-white" />}
                      </div>
                      <div className="flex items-center gap-2 flex-1">
                        {isChecked
                          ? <Eye className="w-4 h-4 text-blue-500" />
                          : <EyeOff className="w-4 h-4 text-slate-400" />
                        }
                        <span className="text-sm font-medium text-slate-700">{CLAIM_LABELS[key] || key}</span>
                        {isRequired && (
                          <span className="text-xs text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">Required</span>
                        )}
                      </div>
                      <div className={`text-sm text-right ${isChecked ? 'text-slate-800' : 'text-slate-300 blur-[3px] select-none'}`}>
                        {String(rawValue)}
                      </div>
                      <div className="flex-shrink-0">
                        {isChecked
                          ? <span className="text-xs text-blue-600 font-medium">SHARE</span>
                          : <span className="text-xs text-slate-400 flex items-center gap-0.5"><Lock className="w-3 h-3" />PRIVATE</span>
                        }
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Privacy preview */}
              <div className="mt-5 p-4 bg-gradient-to-r from-blue-50 to-blue-50/50 rounded-xl border border-blue-100">
                <div className="flex items-start gap-2">
                  <Shield className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-blue-900">Privacy Summary</p>
                    <p className="text-sm text-blue-700 mt-0.5">
                      You are sharing <strong>{sharedCount}</strong> of <strong>{totalCount}</strong> claims.
                      {totalCount - sharedCount > 0 && ` ${totalCount - sharedCount} claim${totalCount - sharedCount > 1 ? 's' : ''} will remain private.`}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Warning if skipping required */}
            {request?.requiredClaims?.some(c => !checkedClaims[c]) && (
              <div className="flex items-start gap-2 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0" />
                <p className="text-sm text-amber-700">
                  Some required claims are unchecked. The verifier may reject your proof if mandatory claims are missing.
                </p>
              </div>
            )}

            {/* Action */}
            <div className="flex gap-3 pb-4">
              <button onClick={() => navigate('/holder/requests')} className="btn-secondary flex-1">Cancel</button>
              <button
                onClick={handleApprove}
                disabled={submitting || sharedCount === 0}
                className="btn-primary flex-1 flex items-center justify-center gap-2 py-3"
              >
                {submitting
                  ? <><Loader className="w-5 h-5 animate-spin" /> Generating Proof...</>
                  : <><Shield className="w-5 h-5" /> Approve & Generate Proof</>
                }
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <span className="text-xs text-slate-400 block">{label}</span>
      <span className="text-sm text-slate-900 font-medium capitalize">{value}</span>
    </div>
  )
}
