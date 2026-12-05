import React from 'react'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

const COLOR_MAP = {
  blue: { bg: 'bg-blue-100', text: 'text-blue-600', gradient: 'from-blue-500 to-blue-600' },
  emerald: { bg: 'bg-emerald-100', text: 'text-emerald-600', gradient: 'from-emerald-500 to-emerald-600' },
  amber: { bg: 'bg-amber-100', text: 'text-amber-600', gradient: 'from-amber-500 to-amber-600' },
  red: { bg: 'bg-red-100', text: 'text-red-600', gradient: 'from-red-500 to-red-600' },
  purple: { bg: 'bg-purple-100', text: 'text-purple-600', gradient: 'from-purple-500 to-purple-600' },
}

export default function StatCard({ title, value, icon: Icon, change, color = 'blue', subtitle }) {
  const c = COLOR_MAP[color] || COLOR_MAP.blue
  const changeNum = parseFloat(change)
  const isPositive = changeNum > 0
  const isNegative = changeNum < 0

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-500 font-medium">{title}</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{value ?? '—'}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.bg}`}>
          {Icon && <Icon className={`w-6 h-6 ${c.text}`} />}
        </div>
      </div>
      {change !== undefined && (
        <div className="mt-4 flex items-center gap-1.5">
          {isPositive ? <TrendingUp className="w-4 h-4 text-emerald-500" /> :
           isNegative ? <TrendingDown className="w-4 h-4 text-red-500" /> :
           <Minus className="w-4 h-4 text-slate-400" />}
          <span className={`text-sm font-medium ${isPositive ? 'text-emerald-600' : isNegative ? 'text-red-600' : 'text-slate-500'}`}>
            {Math.abs(changeNum)}% vs last month
          </span>
        </div>
      )}
    </div>
  )
}
