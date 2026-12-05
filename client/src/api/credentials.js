import api from './axios'

export const credentialsAPI = {
  issue: async (data) => {
    const claims = data.claims || {
      holderName: data.holderName,
      holderEmail: data.holderEmail,
      institution: data.institution,
      qualification: data.qualification,
      graduationYear: Number(data.graduationYear),
    }
    const res = await api.post('/issuer/credentials', {
      holderEmail: data.holderEmail,
      type: data.type || data.credentialType || 'credential',
      title: data.title || data.qualification || data.type || 'Credential',
      claims,
      expiresAt: data.expiresAt || data.expiryDate || undefined,
      documentId: data.documentId || undefined,
    })
    return { ...res, data: { ...res.data, credential: { ...res.data.credential, holderEmail: data.holderEmail, holderName: data.holderName, institution: data.institution, qualification: data.qualification, expiryDate: data.expiryDate } } }
  },

  getAll: async (params) => {
    const res = await api.get('/issuer/credentials', { params })
    return { ...res, data: { ...res.data, credentials: (res.data.items || res.data.credentials || []).map(c => ({ ...c, holderName: c.holder?.fullName, holderEmail: c.holder?.email, institution: c.holder?.organization || c.issuer?.organization, qualification: c.title, expiryDate: c.expiresAt, id: c.id || c._id })) } }
  },

  getById: (id) => api.get(`/holder/requests/${id}`),

  revoke: (id, reason = 'Revoked by issuer') => api.post(`/issuer/credentials/${id}/revoke`, { reason }),

  getMyCredentials: async () => {
    const res = await api.get('/holder/wallet')
    return { ...res, data: { ...res.data, credentials: (res.data.items || res.data.credentials || []).map(c => ({ ...c, ...(c.claims || {}), id: c.id || c._id, institution: c.claims?.institution || c.issuer?.organization || c.issuer?.fullName, qualification: c.claims?.qualification || c.title, expiryDate: c.expiresAt, status: c.status === 'issued' ? 'active' : c.status })) } }
  },

  getStats: async () => {
    const res = await api.get('/issuer/dashboard')
    return { ...res, data: { total: res.data.stats?.issued || 0, active: Math.max(0, (res.data.stats?.issued || 0) - (res.data.stats?.revoked || 0)), revoked: res.data.stats?.revoked || 0, verificationRequests: res.data.stats?.verificationRequests || 0 } }
  },
}
