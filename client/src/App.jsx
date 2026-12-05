import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'

// Public pages
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'

// Issuer pages
import IssuerDashboard from './pages/issuer/Dashboard'
import IssueCredential from './pages/issuer/IssueCredential'
import ManageCredentials from './pages/issuer/ManageCredentials'
import IssuerProfile from './pages/issuer/Profile'

// Holder pages
import HolderDashboard from './pages/holder/Dashboard'
import HolderWallet from './pages/holder/Wallet'
import VerificationRequests from './pages/holder/VerificationRequests'
import SharingHistory from './pages/holder/SharingHistory'
import SelectiveDisclosure from './pages/holder/SelectiveDisclosure'
import HolderDocuments from './pages/holder/Documents'

// Verifier pages
import VerifierDashboard from './pages/verifier/Dashboard'
import CreateRequest from './pages/verifier/CreateRequest'
import VerificationResults from './pages/verifier/VerificationResults'
import QRVerification from './pages/verifier/QRVerification'

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* Issuer */}
      <Route path="/issuer/dashboard" element={<ProtectedRoute role="issuer"><IssuerDashboard /></ProtectedRoute>} />
      <Route path="/issuer/issue" element={<ProtectedRoute role="issuer"><IssueCredential /></ProtectedRoute>} />
      <Route path="/issuer/credentials" element={<ProtectedRoute role="issuer"><ManageCredentials /></ProtectedRoute>} />
      <Route path="/issuer/profile" element={<ProtectedRoute role="issuer"><IssuerProfile /></ProtectedRoute>} />

      {/* Holder */}
      <Route path="/holder/dashboard" element={<ProtectedRoute role="holder"><HolderDashboard /></ProtectedRoute>} />
      <Route path="/holder/wallet" element={<ProtectedRoute role="holder"><HolderWallet /></ProtectedRoute>} />
  <Route path="/holder/documents" element={<ProtectedRoute role="holder"><HolderDocuments /></ProtectedRoute>} />
      <Route path="/holder/requests" element={<ProtectedRoute role="holder"><VerificationRequests /></ProtectedRoute>} />
      <Route path="/holder/history" element={<ProtectedRoute role="holder"><SharingHistory /></ProtectedRoute>} />
      <Route path="/holder/disclose/:requestId" element={<ProtectedRoute role="holder"><SelectiveDisclosure /></ProtectedRoute>} />

      {/* Verifier */}
      <Route path="/verifier/dashboard" element={<ProtectedRoute role="verifier"><VerifierDashboard /></ProtectedRoute>} />
      <Route path="/verifier/create-request" element={<ProtectedRoute role="verifier"><CreateRequest /></ProtectedRoute>} />
      <Route path="/verifier/results" element={<ProtectedRoute role="verifier"><VerificationResults /></ProtectedRoute>} />
      <Route path="/verifier/qr-verify" element={<ProtectedRoute role="verifier"><QRVerification /></ProtectedRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
