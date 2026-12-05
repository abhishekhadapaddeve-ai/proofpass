import React, { useState } from 'react'
import { Calendar, Building2, GraduationCap, Shield, ChevronDown, ChevronUp, CheckCircle, XCircle, Clock } from 'lucide-react'

const TYPE_GRADIENTS = {
  degree: 'from-blue-500 to-blue-700',
  identity: 'from-purple-500 to-purple-700',
  employment: 'from-emerald-500 to-emerald-700',
  age_verification: 'from-amber-500 to-amber-600',
}

const TYPE_LABELS = {
  degree: 'Academic Degree',
  identity: 'Identity Document',
  employment: 'Employment Record',
  age_verification: 'Age Verification',
}

const STATUS_BADGES = {
  active: <span className="badge-success flex items-center gap-1"><CheckCircle className="w-3 h-3" />Active</span>,
  revoked: <span className="badge-error flex items-center gap-1"><XCircle className="w-3 h-3" />Revoked</span>,
  expired: <span className="badge-warning flex items-center gap-1"><Clock className="w-3 h-3" />Expired</span>,
}

function fmt(date) {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

export default function CredentialCard({ credential, onClick }) {
  const [expanded, setExpanded] = useState(false)
  const type = credential?.type || 'degree'
  const gradient = TYPE_GRADIENTS[type] || TYPE_GRADIENTS.degree

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow duration-200">
      {/* Gradient header */}
      <div className={`bg-gradient-to-r ${gradient} px-5 py-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-white/80" />
            <span className="text-xs text-white/80 font-medium uppercase tracking-wider">
              {TYPE_LABELS[type] || type}
            </span>
          </div>
          {STATUS_BADGES[credential?.status] || STATUS_BADGES.active}
        </div>
        <h3 className="text-white font-bold text-lg mt-2 leading-tight">
          {credential?.qualification || credential?.credentialSubject?.qualification || 'Credential'}
        </h3>
      </div>

      {/* Body */}
      <div className="px-5 py-4">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <Building2 className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>{credential?.institution || credential?.credentialSubject?.institution || '—'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <GraduationCap className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>{credential?.holderName || credential?.credentialSubject?.holderName || credential?.holderEmail || '—'}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Calendar className="w-4 h-4 text-slate-400 flex-shrink-0" />
            <span>Issued: {fmt(credential?.issuedAt || credential?.issueDate)}</span>
            {credential?.expiryDate && <span className="text-slate-400">· Expires: {fmt(credential.expiryDate)}</span>}
          </div>
        </div>

        {/* Expand toggle */}
        <button
          onClick={() => { setExpanded(e => !e); onClick?.() }}
          className="mt-4 flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {expanded ? 'Show less' : 'View details'}
        </button>

        {/* Expanded details */}
        {expanded && (
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
            <Detail label="Credential ID" value={credential?._id || credential?.id || '—'} mono />
            <Detail label="Graduation Year" value={credential?.graduationYear || credential?.credentialSubject?.graduationYear || '—'} />
            <Detail label="Expiry" value={fmt(credential?.expiryDate)} />
            <Detail label="Status" value={credential?.status || 'active'} />
          </div>
        )}
      </div>
    </div>
  )
}

function Detail({ label, value, mono }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-xs text-slate-400 w-28 flex-shrink-0 pt-0.5">{label}</span>
      <span className={`text-xs text-slate-700 break-all ${mono ? 'font-mono' : ''}`}>{value}</span>
    </div>
  )
}
