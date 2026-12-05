import React from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Download, Copy } from 'lucide-react'

export default function QRCodeDisplay({ value, title, subtitle, size = 180 }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(value)
  }

  const handleDownload = () => {
    const svg = document.getElementById('qr-svg')
    if (!svg) return
    const data = new XMLSerializer().serializeToString(svg)
    const blob = new Blob([data], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'proofpass-qr.svg'
    a.click()
    URL.revokeObjectURL(url)
  }

  if (!value) return null

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-white rounded-xl border border-slate-100 shadow-sm">
      {title && <h3 className="text-base font-semibold text-slate-900">{title}</h3>}
      <div className="p-4 bg-white rounded-xl border-2 border-blue-100">
        <QRCodeSVG id="qr-svg" value={value} size={size} level="H" includeMargin />
      </div>
      {subtitle && <p className="text-xs text-slate-500 text-center max-w-xs">{subtitle}</p>}
      <div className="flex items-center gap-2">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />Copy Token
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />Download QR
        </button>
      </div>
    </div>
  )
}
