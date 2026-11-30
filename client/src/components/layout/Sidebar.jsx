import { NavLink } from 'react-router-dom'

const linkBase = 'block rounded-md px-3 py-2 text-sm font-medium transition-colors'
const linkClass = ({ isActive }) =>
  `${linkBase} ${isActive ? 'bg-indigo-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`

export default function Sidebar({ mobile = false, onNavigate }) {
  return (
    <nav aria-label="Navigation principale" className={mobile ? 'space-y-1 p-4' : 'space-y-1 p-4'}>
      <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">CareerTrack</p>
      <NavLink to="/dashboard" className={linkClass} onClick={onNavigate}>
        Tableau de bord
      </NavLink>
      <NavLink to="/applications" className={linkClass} onClick={onNavigate}>
        Candidatures
      </NavLink>
      <NavLink to="/companies" className={linkClass} onClick={onNavigate}>
        Entreprises
      </NavLink>
      <NavLink to="/reminders" className={linkClass} onClick={onNavigate}>
        Rappels
      </NavLink>
    </nav>
  )
}
