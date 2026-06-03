export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/40 z-40 flex items-center justify-center p-4 backdrop-blur-sm"
      onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-semibold text-gray-800">{title}</h2>
          <button onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400 transition-colors text-lg leading-none">×</button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  )
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <input {...props}
        className={`border rounded-lg px-3 py-2.5 text-sm outline-none transition-all
          focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500
          ${error ? 'border-red-400 bg-red-50' : 'border-gray-200 bg-gray-50 hover:border-gray-300 focus:bg-white'}
          ${className}`} />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}

export function Select({ label, children, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <select {...props}
        className="border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm outline-none
          transition-all hover:border-gray-300 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white">
        {children}
      </select>
    </div>
  )
}

export function Textarea({ label, ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-gray-700">{label}</label>}
      <textarea {...props}
        className="border border-gray-200 bg-gray-50 rounded-lg px-3 py-2.5 text-sm outline-none resize-none
          transition-all hover:border-gray-300 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white" />
    </div>
  )
}

export function Button({ variant = 'primary', loading = false, children, className = '', ...props }) {
  const variants = {
    primary: 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-sm shadow-indigo-200',
    danger:  'bg-red-500 hover:bg-red-600 active:bg-red-700 text-white shadow-sm shadow-red-200',
    ghost:   'bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700',
    outline: 'border border-gray-200 hover:bg-gray-50 active:bg-gray-100 text-gray-700',
  }
  return (
    <button
      className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
        transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer
        ${variants[variant] || variants.primary} ${className}`}
      disabled={loading || props.disabled}
      {...props}>
      {loading && <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {children}
    </button>
  )
}

export function Badge({ color = 'gray', children }) {
  const colors = {
    gray:   'bg-gray-100 text-gray-600',
    green:  'bg-emerald-100 text-emerald-700',
    red:    'bg-red-100 text-red-700',
    amber:  'bg-amber-100 text-amber-700',
    blue:   'bg-blue-100 text-blue-700',
    purple: 'bg-purple-100 text-purple-700',
    indigo: 'bg-indigo-100 text-indigo-700',
    pink:   'bg-pink-100 text-pink-700',
  }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[color] || colors.gray}`}>
      {children}
    </span>
  )
}

export function StatCard({ icon, label, value, sub, color = 'indigo' }) {
  const colors = {
    indigo: 'bg-indigo-50 text-indigo-600',
    green:  'bg-emerald-50 text-emerald-600',
    amber:  'bg-amber-50 text-amber-600',
    blue:   'bg-blue-50 text-blue-600',
    purple: 'bg-purple-50 text-purple-600',
    pink:   'bg-pink-50 text-pink-600',
  }
  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100 hover:border-gray-200 hover:shadow-md transition-all duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${colors[color]}`}>{icon}</div>
      </div>
      <p className="text-2xl font-bold text-gray-900 mb-0.5">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )
}

export function Table({ columns, data, renderRow, emptyMsg = 'No data found' }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100">
            {columns.map(c => (
              <th key={c} className="text-left text-xs font-semibold text-gray-400 uppercase tracking-wider px-4 py-3">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {!data?.length
            ? <tr><td colSpan={columns.length} className="text-center py-16 text-gray-400 text-sm">{emptyMsg}</td></tr>
            : data.map((row, i) => (
                <tr key={i} className="hover:bg-gray-50/80 transition-colors">{renderRow(row)}</tr>
              ))
          }
        </tbody>
      </table>
    </div>
  )
}

export function Spinner({ size = 'lg' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }
  return (
    <div className="flex items-center justify-center py-16">
      <div className={`${sizes[size]} border-3 border-indigo-100 border-t-indigo-600 rounded-full animate-spin`} />
    </div>
  )
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function ConfirmModal({ open, onClose, onConfirm, name, loading }) {
  return (
    <Modal open={open} onClose={onClose} title="Confirm delete">
      <div className="flex flex-col gap-4">
        <div className="flex gap-3 p-4 bg-red-50 rounded-xl border border-red-100">
          <span className="text-xl mt-0.5">⚠️</span>
          <p className="text-sm text-red-700 leading-relaxed">
            Are you sure you want to delete <strong className="font-semibold">{name}</strong>? This action cannot be undone.
          </p>
        </div>
        <div className="flex gap-2 justify-end">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="danger" loading={loading} onClick={onConfirm}>Yes, delete</Button>
        </div>
      </div>
    </Modal>
  )
}

export function EmptyState({ icon, title, desc, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-3">
      <div className="text-5xl mb-2">{icon}</div>
      <p className="text-base font-semibold text-gray-700">{title}</p>
      {desc && <p className="text-sm text-gray-400">{desc}</p>}
      {action}
    </div>
  )
}
