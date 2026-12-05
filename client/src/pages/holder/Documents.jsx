import React, { useEffect, useState } from 'react'
import { Download, FileText, Trash2, UploadCloud } from 'lucide-react'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import LoadingSpinner from '../../components/LoadingSpinner'
import api from '../../api/axios'

export default function HolderDocuments() {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/documents')
      setDocuments(data.items || [])
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load your documents')
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const upload = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    const body = new FormData()
    body.append('file', file)
    setUploading(true); setError(''); setNotice('')
    try {
      await api.post('/documents/upload', body)
      setNotice('Document uploaded and stored privately.')
      await load()
    } catch (err) {
      setError(err.response?.data?.message || 'Document upload failed')
    } finally { setUploading(false); e.target.value = '' }
  }

  const download = async doc => {
    try {
      const { data } = await api.get(`/documents/${doc.id}/download`, { responseType: 'blob' })
      const url = URL.createObjectURL(data)
      const link = document.createElement('a')
      link.href = url; link.download = doc.originalName; link.click()
      URL.revokeObjectURL(url)
    } catch (err) { setError(err.response?.data?.message || 'Could not download this document') }
  }

  const remove = async doc => {
    try {
      await api.delete(`/documents/${doc.id}`)
      setDocuments(current => current.filter(item => item.id !== doc.id))
      setNotice('Document deleted.')
    } catch (err) { setError(err.response?.data?.message || 'Could not delete this document') }
  }

  return <div className="flex h-screen bg-slate-50"><Sidebar/><div className="flex-1 flex flex-col overflow-hidden"><Navbar title="My Documents"/><main className="flex-1 overflow-y-auto p-6"><div className="max-w-4xl mx-auto space-y-5">
    <div className="bg-white rounded-xl border border-slate-100 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"><div><h2 className="font-semibold text-slate-900">Private documents</h2><p className="text-sm text-slate-500 mt-1">Files are only available to you unless you explicitly share access.</p></div><label className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 cursor-pointer"><UploadCloud className="w-4 h-4"/>{uploading?'Uploading…':'Upload document'}<input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={upload} disabled={uploading} className="sr-only"/></label></div>
    {notice&&<div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}{error&&<div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
    <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">{loading?<div className="py-16 flex justify-center"><LoadingSpinner/></div>:documents.length===0?<div className="py-16 text-center"><FileText className="w-10 h-10 text-slate-200 mx-auto mb-3"/><h3 className="text-slate-700 font-semibold">No documents uploaded</h3><p className="text-slate-400 text-sm mt-1">Supported formats: PDF, JPG, JPEG, PNG</p></div>:<div className="divide-y divide-slate-100">{documents.map(doc=><article key={doc.id} className="flex items-center gap-3 px-5 py-4"><span className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center"><FileText className="w-5 h-5 text-blue-600"/></span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-slate-800 truncate">{doc.originalName}</p><p className="text-xs text-slate-400 mt-1">{(doc.size/1024).toFixed(0)} KB · Uploaded {new Date(doc.createdAt).toLocaleDateString()}</p></div><button onClick={()=>download(doc)} aria-label="Download document" className="p-2 text-slate-500 hover:text-blue-600"><Download className="w-4 h-4"/></button><button onClick={()=>remove(doc)} aria-label="Delete document" className="p-2 text-slate-500 hover:text-red-600"><Trash2 className="w-4 h-4"/></button></article>)}</div>}</div>
    <p className="text-xs text-slate-400">Uploading a file does not prove that its contents are authentic. ProofPass checks file type and ownership.</p>
  </div></main></div></div>
}
