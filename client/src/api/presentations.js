import api from './axios'

export const presentationsAPI = {
  getIncoming: () =>
    api.get('/holder/requests').then(res => ({ ...res, data: { requests: (res.data.items || res.data.requests || []).map(r => ({ ...r, organisation: r.verifier?.organization || r.verifier?.fullName, verifierName: r.verifier?.fullName, verifierEmail: r.verifier?.email, credentialType: r.credential?.type, requiredClaims: r.requestedClaims, requestExpiry: r.expiresAt })) } })),

  approve: (requestId, data) =>
    api.post(`/holder/requests/${requestId}/approve`, { approvedClaims: data.disclosedClaims || data.approvedClaims || [] }),

  reject: (requestId) =>
    api.post(`/holder/requests/${requestId}/reject`),

  getHistory: (params) => api.get('/holder/requests', { params }).then(res => ({ ...res, data: { history: (res.data.items || []).filter(r => r.status !== 'pending').map(r => ({ ...r, organisation: r.verifier?.organization || r.verifier?.fullName, verifierName: r.verifier?.fullName, credentialType: r.credential?.type, disclosedClaims: r.approvedClaims || [], claimsShared: r.approvedClaims || [] })) } })),

  getById: (id) => api.get(`/holder/requests/${id}`),
}
