import { useEffect, useState } from 'react'
import { getDashboard } from '../api/dashboard.js'
import { ApiError } from '../api/client.js'
import { STATUS_LABELS, TYPE_LABELS } from '../utils/constants.js'
import { formatDate } from '../utils/format.js'
import { MonthChart, StatusChart, TypeChart } from '../components/dashboard/DashboardCharts.jsx'

function StatCard({ label, value, detail }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
      {detail && <p className="mt-2 text-sm text-slate-600">{detail}</p>}
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    getDashboard(controller.signal)
      .then(setData)
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setError(err instanceof ApiError ? err.message : 'Impossible de charger le tableau de bord.')
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    return () => controller.abort()
  }, [])

  if (loading) return <p className="text-sm text-slate-500">Chargement du tableau de bord…</p>
  if (error) return <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
  if (!data) return null

  const { summary, charts, recentActivity, upcomingFollowUps } = data

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Tableau de bord</h1>
        <p className="mt-1 text-sm text-slate-600">Vue d’ensemble de vos candidatures.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total candidatures" value={summary.total} />
        <StatCard label="À postuler" value={summary.byStatus.TO_APPLY ?? 0} />
        <StatCard label="Postulée" value={summary.byStatus.APPLIED ?? 0} />
        <StatCard label="Taux d’acceptation" value={`${summary.acceptanceRate}%`} detail={`Acceptée: ${summary.byStatus.ACCEPTED ?? 0} / Refusée: ${summary.byStatus.REJECTED ?? 0}`} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <StatCard label="Entretien planifié" value={summary.byStatus.INTERVIEW ?? 0} />
        <StatCard label="Acceptée" value={summary.byStatus.ACCEPTED ?? 0} />
        <StatCard label="Refusée" value={summary.byStatus.REJECTED ?? 0} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <StatusChart data={charts.byStatus} />
        <TypeChart data={charts.byType} />
      </div>
      <MonthChart data={charts.byMonth} />

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Activité récente</h2>
          {recentActivity.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune activité récente.</p>
          ) : (
            <ul className="space-y-3">
              {recentActivity.map((item) => (
                <li key={item.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <p className="font-medium text-slate-900">{item.jobTitle}</p>
                  <p className="text-sm text-slate-600">{item.companyName} · {STATUS_LABELS[item.status] || item.status} · {TYPE_LABELS[item.applicationType] || item.applicationType}</p>
                  <p className="text-xs text-slate-500">Mise à jour: {formatDate(item.updatedAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-semibold text-slate-900">Prochaines relances</h2>
          {upcomingFollowUps.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune relance planifiée.</p>
          ) : (
            <ul className="space-y-3">
              {upcomingFollowUps.map((item) => (
                <li key={item.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <p className="font-medium text-slate-900">{item.jobTitle}</p>
                  <p className="text-sm text-slate-600">{item.companyName} · {STATUS_LABELS[item.status] || item.status}</p>
                  <p className="text-xs text-slate-500">Relance: {formatDate(item.followUpDate)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
