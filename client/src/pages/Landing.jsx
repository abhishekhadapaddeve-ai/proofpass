import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Shield, ArrowRight, CheckCircle, Lock, Eye, QrCode,
  RotateCcw, History, ChevronDown, Building2, User, Briefcase,
  Star, Zap, Globe, Users, BookOpen, FileCheck, IdCard, ChevronRight
} from 'lucide-react'

function NavBar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-navy-900 text-xl">ProofPass</span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors">How It Works</a>
            <a href="#features" className="text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors">Features</a>
            <a href="#use-cases" className="text-sm text-slate-600 hover:text-blue-600 font-medium transition-colors">Use Cases</a>
          </div>
          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-blue-600 px-4 py-2 rounded-lg hover:bg-slate-50 transition-all">Sign In</Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-5">Get Started</Link>
          </div>
          <button className="md:hidden p-2" onClick={() => setMobileOpen(o => !o)}>
            <ChevronDown className={`w-5 h-5 text-slate-600 transition-transform ${mobileOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {mobileOpen && (
          <div className="md:hidden py-4 border-t border-slate-100 flex flex-col gap-3">
            <a href="#how-it-works" className="text-sm text-slate-600 font-medium px-2 py-1">How It Works</a>
            <a href="#features" className="text-sm text-slate-600 font-medium px-2 py-1">Features</a>
            <a href="#use-cases" className="text-sm text-slate-600 font-medium px-2 py-1">Use Cases</a>
            <div className="flex gap-2 pt-2">
              <Link to="/login" className="flex-1 text-center text-sm font-medium border border-slate-200 rounded-lg py-2">Sign In</Link>
              <Link to="/register" className="flex-1 text-center text-sm font-medium bg-blue-600 text-white rounded-lg py-2">Get Started</Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

function HeroWorkflowCard({ step, title, subtitle, color, icon: Icon, arrow }) {
  const colors = {
    blue: 'bg-blue-600 border-blue-200',
    emerald: 'bg-emerald-600 border-emerald-200',
    purple: 'bg-purple-600 border-purple-200',
  }
  return (
    <div className="flex items-center gap-3">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg p-5 w-44 hover:-translate-y-1 transition-transform duration-300">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${colors[color]}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div className={`text-xs font-bold uppercase tracking-wider mb-1 text-${color === 'blue' ? 'blue' : color === 'emerald' ? 'emerald' : 'purple'}-600`}>
          {step}
        </div>
        <div className="text-sm font-semibold text-slate-900">{title}</div>
        <div className="text-xs text-slate-400 mt-0.5">{subtitle}</div>
      </div>
      {arrow && <ArrowRight className="w-6 h-6 text-slate-300 flex-shrink-0" />}
    </div>
  )
}

function StepCard({ num, title, desc, icon: Icon }) {
  return (
    <div className="flex gap-5 items-start">
      <div className="flex-shrink-0 w-12 h-12 bg-blue-600 text-white rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg shadow-blue-200">
        {num}
      </div>
      <div>
        <div className="flex items-center gap-2 mb-1.5">
          <Icon className="w-5 h-5 text-blue-600" />
          <h3 className="font-semibold text-slate-900">{title}</h3>
        </div>
        <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
      </div>
    </div>
  )
}

function FeatureCard({ icon: Icon, title, desc, color = 'blue' }) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    purple: 'bg-purple-50 text-purple-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  }
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${colorMap[color]}`}>
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-semibold text-slate-900 mb-1.5">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
    </div>
  )
}

function RoleCard({ icon, title, subtitle, tagline, users, color }) {
  const colorMap = {
    blue: { border: 'border-blue-200', badge: 'bg-blue-600', badgeText: 'text-blue-700', light: 'bg-blue-50' },
    emerald: { border: 'border-emerald-200', badge: 'bg-emerald-600', badgeText: 'text-emerald-700', light: 'bg-emerald-50' },
    purple: { border: 'border-purple-200', badge: 'bg-purple-600', badgeText: 'text-purple-700', light: 'bg-purple-50' },
  }
  const c = colorMap[color]
  return (
    <div className={`bg-white rounded-2xl border-2 ${c.border} p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1`}>
      <div className="text-4xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <p className={`text-sm font-medium mt-1 ${c.badgeText}`}>{tagline}</p>
      <p className="text-sm text-slate-500 mt-3 leading-relaxed">{subtitle}</p>
      <div className={`mt-4 flex flex-wrap gap-1.5`}>
        {users.map(u => (
          <span key={u} className={`text-xs px-2.5 py-1 rounded-full font-medium ${c.light} ${c.badgeText}`}>{u}</span>
        ))}
      </div>
    </div>
  )
}

function FAQItem({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border border-slate-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-6 py-4 text-left bg-white hover:bg-slate-50 transition-colors"
      >
        <span className="font-medium text-slate-900 text-sm">{q}</span>
        <ChevronDown className={`w-5 h-5 text-slate-400 flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-6 pb-5 bg-white">
          <p className="text-sm text-slate-500 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  )
}

export default function Landing() {
  const faqs = [
    {
      q: "What is selective disclosure?",
      a: "Selective disclosure allows credential holders to share only specific claims from their credential — for example, proving they have a degree without revealing their date of birth or home address. Only the minimum necessary information is shared."
    },
    {
      q: "Are my credentials stored securely?",
      a: "Yes. Credentials are cryptographically signed by their issuers using digital signatures. Even ProofPass cannot alter credential contents. Holders maintain ownership of their credentials in their digital wallet."
    },
    {
      q: "How does QR code verification work?",
      a: "Verifiers can generate a QR code linked to a verification request. Holders scan the QR code (or visit the link), review what claims are requested, and choose what to share. The verifier then receives a cryptographic proof."
    },
    {
      q: "What happens if a credential is revoked?",
      a: "Issuers can revoke any credential they issued. When a verifier checks a revoked credential, the system flags it as invalid. This ensures compliance and prevents use of outdated or fraudulent credentials."
    },
    {
      q: "Who can issue credentials on ProofPass?",
      a: "Any registered organisation — such as a university, employer, or government agency — can register as an Issuer and begin issuing verifiable digital credentials. Each credential is signed with the issuer's cryptographic key."
    },
    {
      q: "Is ProofPass free to use?",
      a: "ProofPass offers a free tier for credential holders (recipients). Issuers and verifiers can access the platform during the beta period at no cost. Pricing plans for enterprise usage will be announced later."
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <NavBar />

      {/* Hero */}
      <section className="pt-24 pb-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
              <Zap className="w-3.5 h-3.5" />
              Privacy-First Digital Identity
            </div>
            <h1 className="text-5xl sm:text-6xl font-extrabold text-navy-900 leading-tight">
              Prove What Matters.<br />
              <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                Share Nothing Extra.
              </span>
            </h1>
            <p className="text-lg text-slate-500 mt-6 leading-relaxed max-w-2xl mx-auto">
              Verify your identity, qualifications, and credentials without exposing your entire personal document. Zero-knowledge proofs. Full control. Total privacy.
            </p>
            <div className="flex items-center justify-center gap-4 mt-8 flex-wrap">
              <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-7 py-3">
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#how-it-works" className="flex items-center gap-2 text-base px-7 py-3 border border-slate-200 rounded-lg font-medium text-slate-700 hover:bg-slate-50 transition-all">
                How It Works
              </a>
            </div>
          </div>

          {/* Workflow illustration */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-10">
            <HeroWorkflowCard step="Step 1" title="Issuer" subtitle="Issues credential" color="blue" icon={Building2} arrow />
            <HeroWorkflowCard step="Step 2" title="Holder" subtitle="Stores in wallet" color="emerald" icon={User} arrow />
            <HeroWorkflowCard step="Step 3" title="Verifier" subtitle="Receives proof" color="purple" icon={Briefcase} />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-14 bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { num: '73%', label: 'of people overshare personal data during verification' },
              { num: '10×', label: 'more data exposed than needed with traditional methods' },
              { num: '100%', label: 'privacy with ProofPass — only the minimum is shared' },
            ].map(s => (
              <div key={s.num}>
                <div className="text-4xl font-extrabold text-white">{s.num}</div>
                <div className="text-sm text-blue-200 mt-2 max-w-xs mx-auto">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">How ProofPass Works</h2>
            <p className="text-slate-500 mt-3 max-w-xl mx-auto">A simple three-party protocol that keeps you in control of your data</p>
          </div>
          <div className="max-w-2xl mx-auto space-y-10">
            <StepCard num="1" icon={Building2} title="Issuer creates a signed credential"
              desc="A university, employer, or authority issues a digitally signed credential to the holder's ProofPass wallet. The credential is cryptographically bound to the issuer's identity." />
            <StepCard num="2" icon={User} title="Holder receives it in their digital wallet"
              desc="The holder's wallet stores credentials securely. They can view all their credentials, see which organisations have requested proof, and decide what to share." />
            <StepCard num="3" icon={CheckCircle} title="Verifier sends a request → Holder selects what to share"
              desc="The verifier specifies what they need. The holder reviews the request, selects only the claims they want to disclose, and approves. The verifier receives a cryptographic proof — nothing more." />
          </div>
        </div>
      </section>

      {/* Three Roles */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Three User Roles, One Platform</h2>
            <p className="text-slate-500 mt-3">ProofPass unites issuers, holders, and verifiers in a seamless privacy-first ecosystem</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RoleCard icon="🏛️" title="Issuer" tagline="Issue trusted credentials" color="blue"
              subtitle="Organisations that create and sign verifiable credentials for their students, employees, or members."
              users={['Universities', 'Colleges', 'Employers', 'Government']} />
            <RoleCard icon="👤" title="Holder" tagline="Own your digital identity" color="emerald"
              subtitle="Individuals who receive credentials and choose what to share with verifiers — with full privacy control."
              users={['Students', 'Professionals', 'Citizens', 'Job seekers']} />
            <RoleCard icon="🏢" title="Verifier" tagline="Verify instantly, trust completely" color="purple"
              subtitle="Organisations that request credential proof from holders and receive cryptographically verified results."
              users={['Companies', 'Recruiters', 'Institutions', 'Service providers']} />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Key Features</h2>
            <p className="text-slate-500 mt-3">Built for privacy, security, and ease of use</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard icon={Eye} color="blue" title="Zero-Knowledge Privacy"
              desc="Share cryptographic proofs of your credentials without revealing the actual underlying data to verifiers." />
            <FeatureCard icon={Shield} color="emerald" title="Digital Signatures"
              desc="Every credential is cryptographically signed by its issuer, ensuring authenticity and tamper-proof integrity." />
            <FeatureCard icon={CheckCircle} color="purple" title="Selective Disclosure"
              desc="Choose exactly which claims to share from each credential — keep the rest completely private." />
            <FeatureCard icon={QrCode} color="amber" title="QR Code Verification"
              desc="Verifiers generate QR codes for instant on-site credential checks. Holders scan and approve with one tap." />
            <FeatureCard icon={RotateCcw} color="red" title="Credential Revocation"
              desc="Issuers can revoke credentials instantly. Verifiers always see the latest validity status in real time." />
            <FeatureCard icon={History} color="indigo" title="Audit History"
              desc="Holders see a complete history of who accessed their data, when, and which claims were disclosed." />
          </div>
        </div>
      </section>

      {/* Use Cases */}
      <section id="use-cases" className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Real-World Applications</h2>
            <p className="text-slate-500 mt-3">ProofPass powers privacy-preserving verification across industries</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: BookOpen, title: 'Education Verification', desc: 'Universities issue degrees; employers verify qualifications without seeing personal details.', color: 'bg-blue-50 text-blue-600' },
              { icon: Briefcase, title: 'Employment Screening', desc: 'Prove work history and qualifications to recruiters without exposing sensitive personal data.', color: 'bg-emerald-50 text-emerald-600' },
              { icon: IdCard, title: 'Age Verification', desc: 'Prove you meet an age requirement for a service without revealing your date of birth or ID number.', color: 'bg-amber-50 text-amber-600' },
              { icon: FileCheck, title: 'Professional Licensing', desc: 'Doctors, lawyers, and engineers verify active licences to regulators or clients instantly.', color: 'bg-purple-50 text-purple-600' },
            ].map(uc => (
              <div key={uc.title} className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md transition-shadow">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${uc.color}`}>
                  <uc.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-1.5">{uc.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{uc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="py-16 bg-navy-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-800/50 text-blue-200 text-xs font-semibold px-3 py-1.5 rounded-full mb-6">
            <Lock className="w-3.5 h-3.5" />
            Enterprise-grade Security
          </div>
          <h2 className="text-3xl font-bold text-white mb-6">Built on Cryptographic Trust</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              { icon: Shield, label: 'End-to-End Encryption' },
              { icon: Lock, label: 'RSA Digital Signatures' },
              { icon: CheckCircle, label: 'JWT-secured Sessions' },
              { icon: Globe, label: 'Open Standards' },
            ].map(b => (
              <div key={b.label} className="bg-white/10 rounded-xl p-5 flex flex-col items-center gap-3">
                <b.icon className="w-7 h-7 text-blue-300" />
                <span className="text-sm text-blue-100 font-medium">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-slate-900 text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-3">
            {faqs.map(faq => <FAQItem key={faq.q} q={faq.q} a={faq.a} />)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-blue-700">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to take control of your identity?</h2>
          <p className="text-blue-100 mb-8">Join thousands of users who trust ProofPass for privacy-first credential verification.</p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-blue-600 px-8 py-3.5 rounded-xl font-semibold hover:bg-blue-50 transition-colors shadow-lg">
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">ProofPass</span>
            </div>
            <p className="text-xs text-center">© 2024 ProofPass. Privacy-first digital identity verification.</p>
            <div className="flex gap-6 text-sm">
              <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="hover:text-white transition-colors">Register</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
