import React from 'react'

export default function LoadingSpinner({ size = 'md', color = 'blue' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' }
  const colors = { blue: 'border-blue-600', white: 'border-white', slate: 'border-slate-400' }

  return (
    <div className="flex items-center justify-center">
      <div
        className={`${sizes[size]} rounded-full border-2 ${colors[color]} border-t-transparent animate-spin`}
      />
    </div>
  )
}
