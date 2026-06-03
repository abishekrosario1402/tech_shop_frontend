import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'

const nav = [
  { to: '/',           icon: '⚡', label: 'Dashboard'  },
  { to: '/categories', icon: '📂', label: 'Categories' },
  { to: '/users',      icon: '👥', label: 'Users'      },
  { to: '/products',   icon: '📦', label: 'Products'   },
  { to: '/orders',     icon: '🧾', label: 'Orders'     },
  { to: '/posts',      icon: '📝', label: 'Posts'      },
]

export default function Layout({ children }) {
  const [open, setOpen] = useState(true)
  const location = useLocation()
  const current = nav.find(n => n.to === location.pathname)

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">

      {/* ── Sidebar ── */}
      <aside className={`flex flex-col bg-white border-r border-gray-100 transition-all duration-300 ease-in-out flex-shrink-0
        ${open ? 'w-56' : 'w-16'}`}>

        {/* Logo */}
        <div className="flex items-center gap-3 px-4 h-16 border-b border-gray-100 flex-shrink-0">
          <div className="w-8 h-8 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">T</div>
          {open && <span className="font-bold text-gray-900 text-base tracking-tight">TechShop</span>}
        </div>

        {/* Nav links */}
        <nav className="flex-1 py-3 px-2 flex flex-col gap-0.5 overflow-y-auto">
          {nav.map(item => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                ${isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'}`
              }>
              <span className="text-base flex-shrink-0 w-5 text-center">{item.icon}</span>
              {open && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button onClick={() => setOpen(!open)}
          className="mx-2 mb-3 px-3 py-2 rounded-xl text-xs text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors flex items-center gap-2">
          <span className="text-sm">{open ? '◀' : '▶'}</span>
          {open && <span>Collapse</span>}
        </button>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Top bar */}
        <header className="h-16 bg-white border-b border-gray-100 px-6 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="text-base font-semibold text-gray-800 capitalize">
              {current?.label || 'TechShop'}
            </h2>
            <p className="text-xs text-gray-400">localhost:3000 · MySQL</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
              API connected
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  )
}
