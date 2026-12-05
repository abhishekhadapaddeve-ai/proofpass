import React, { useState, useEffect } from 'react'
import { BarChart2, FileCheck, Clock, XCircle, TrendingUp, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line
} from 'recharts'
import Sidebar from '../../components/Sidebar'
import Navbar from '../../components/Navbar'
import StatCard from '../../components/StatCard'
import LoadingSpinner from '../../components/LoadingSpinner'
import { verificationAPI } from '../../api/verification'

function StatusBadge({ status }) {
  const map = {
    verified: 'badge-success',
    pending: 'badge-warning',
    failed: 'badge-error',
    expired: 'badge-warning',
    revoked: 'badge-error',
  }
  return <span className={`${map[status] || 'badge-info'} capitalize`}>{status}</span>
}

export default function VerifierDashboard() {
  const [stats, setStats] = useState(null)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [chartData, setChartData] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const [sRes, rRes] = await Promise.all([
          verificationAPI.getStats(),
          verificationAPI.getResults({ limit: 5 }),
        ])
        setStats(sRes.data)
        const rows = rRes.data?.results || rRes.data || []
        setResults(rows)
        const days = Array.from({ length: 7 }, (_, i) => {
          const date = new Date(); date.setDate(date.getDate() - (6 - i))
          const label = date.toLocaleDateString('en', { weekday: 'short' })
          const count = rows.filter(row => {
            const created = new Date(row.verifiedAt || row.createdAt)
            return created.toDateString() === date.toDateString()
          }).length
          return { name: label, verifications: count }
        })
        setChartData(days)
      } catch {
        setStats({ total: 0, successful: 0, pending: 0, failed: 0 })
        setResults([])
      } finally { setLoading(false) }
    }
    load()
  }, [])

  return (
    <div className="flex h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Verifier Dashboard" />
        <main className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                <StatCard title="Total Requests" value={stats?.total ?? 0} icon={FileCheck} color="blue" change="15" />
                <StatCard title="Successful" value={stats?.successful ?? 0} icon={TrendingUp} color="emerald" change="10" />
                <StatCard title="Pending" value={stats?.pending ?? 0} icon={Clock} color="amber" />
                <StatCard title="Failed" value={stats?.failed ?? 0} icon={XCircle} color="red" change="-5" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* Chart */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-5">
                  <h3 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-blue-600" /> Verifications This Week
                  </h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 8, border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Bar dataKey="verifications" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-5">
                  <h3 className="font-semibold text-slate-900 mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Link to="/verifier/create-request"
                      className="flex items-center justify-between p-3.5 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors group">
                      <div>
                        <p className="text-sm font-semibold text-blue-900">Create Verification Request</p>
                        <p className="text-xs text-blue-600 mt-0.5">Request credential proof</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-blue-500 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link to="/verifier/qr-verify"
                      className="flex items-center justify-between p-3.5 bg-purple-50 rounded-xl hover:bg-purple-100 transition-colors group">
                      <div>
                        <p className="text-sm font-semibold text-purple-900">QR Code Verification</p>
                        <p className="text-xs text-purple-600 mt-0.5">Verify instantly with QR</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-purple-500 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link to="/verifier/results"
                      className="flex items-center justify-between p-3.5 bg-emerald-50 rounded-xl hover:bg-emerald-100 transition-colors group">
                      <div>
                        <p className="text-sm font-semibold text-emerald-900">View Results</p>
                        <p className="text-xs text-emerald-600 mt-0.5">See all presentations</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-emerald-500 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Recent results */}
              <div className="bg-white rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Recent Verification Results</h3>
                  <Link to="/verifier/results" className="text-sm text-blue-600 flex items-center gap-1 font-medium">
                    View all <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
                {results.length === 0 ? (
                  <div className="py-16 text-center">
                    <FileCheck className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    <p className="text-slate-400 text-sm">No verification results yet</p>
                    <Link to="/verifier/create-request" className="btn-primary mt-4 inline-flex items-center gap-2 text-sm">
                      Create First Request
                    </Link>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100">
                          {['Holder', 'Credential Type', 'Date', 'Status'].map(h => (
                            <th key={h} className="px-5 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {results.map(r => (
                          <tr key={r._id || r.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-5 py-4 font-medium text-slate-900">{r.holderName || r.holderEmail || '—'}</td>
                            <td className="px-5 py-4 text-slate-600 capitalize">{r.credentialType?.replace('_', ' ') || '—'}</td>
                            <td className="px-5 py-4 text-slate-500">{r.verifiedAt ? new Date(r.verifiedAt).toLocaleDateString() : '—'}</td>
                            <td className="px-5 py-4"><StatusBadge status={r.status || 'pending'} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
