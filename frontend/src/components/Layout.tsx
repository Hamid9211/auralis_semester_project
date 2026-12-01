import { NavLink, Outlet } from 'react-router'
import { cn } from '../lib/cn'
import { HealthDot } from './HealthDot'

const NAV_ITEMS = [
  { to: '/glucose', label: 'Glucose' },
  { to: '/trends', label: 'Trends' },
  { to: '/meals', label: 'Meals' },
  { to: '/reports', label: 'Lab reports' },
]

export function Layout() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-6">
            <NavLink to="/" className="text-lg font-semibold tracking-tight text-teal-700">
              Auralis
            </NavLink>
            <nav aria-label="Main" className="flex flex-wrap gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                      isActive ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
          </div>
          <HealthDot />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
