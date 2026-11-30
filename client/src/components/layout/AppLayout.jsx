import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="md:hidden border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-indigo-700">CareerTrack</p>
            <p className="text-xs text-slate-500">Suivi de candidatures</p>
          </div>
          <button
            type="button"
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? 'Fermer' : 'Menu'}
          </button>
        </div>
        {menuOpen && (
          <div id="mobile-menu" className="mt-3 rounded-lg border border-slate-200 bg-white">
            <Sidebar mobile onNavigate={() => setMenuOpen(false)} />
          </div>
        )}
      </div>

      <div className="mx-auto flex w-full max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:block md:min-h-screen">
          <div className="px-6 py-5 border-b border-slate-200">
            <p className="text-lg font-semibold text-indigo-700">CareerTrack</p>
            <p className="text-sm text-slate-500">Suivi de candidatures</p>
          </div>
          <Sidebar />
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
