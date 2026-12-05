import api from './axios'

export const verificationAPI = {
  createRequest: (data) => api.post('/verifier/requests', {
    holderEmail: data.holderEmail || data.applicantEmail,
    credentialType: data.credentialType || data.type,
    requestedClaims: data.requestedClaims || data.requiredClaims || [],
    purpose: data.purpose,
    expiresAt: data.requestExpiry || undefined,
  }),

  getRequests: (params) => api.get('/verifier/requests', { params }).then(res => ({ ...res, data: { requests: (res.data.items || []).map(r => ({ ...r, applicantEmail: r.holder?.email, holderEmail: r.holder?.email, holderName: r.holder?.fullName, credentialType: r.credential?.type, requiredClaims: r.requestedClaims })) } })),

  getRequestById: (id) =>
    api.get(`/holder/requests/${id}`),

  verifyToken: (token) => {
    const verificationId = String(token).trim().replace(/\/$/, '').split('/').pop()
    return api.post('/verify/qr', { verificationId }).then(res => ({ ...res, data: { ...res.data, disclosedClaims: res.data.claims, issuerName: res.data.issuer, credentialType: res.data.type, message: res.data.status } }))
  },

  getResults: (params) => api.get('/verifier/history', { params }).then(res => ({ ...res, data: { results: (res.data.items || []).map(r => ({ ...r, holderName: r.holder?.fullName, holderEmail: r.holder?.email, credentialType: r.credential?.type, disclosedClaims: r.approvedClaims || [], signatureValid: r.result?.signatureVerified, issuerName: r.credential?.issuer?.organization || r.credential?.issuer?.fullName })) } })),

  getStats: () => api.get('/verifier/dashboard').then(res => ({ ...res, data: { total: res.data.stats?.requests || 0, successful: res.data.stats?.verified || 0, pending: Math.max(0, (res.data.stats?.requests || 0) - (res.data.stats?.verified || 0)), failed: 0 } })),
}
