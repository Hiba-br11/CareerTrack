import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ApiError } from '../api/client.js'
import { getReminders } from '../api/reminders.js'
import { updateApplication } from '../api/applications.js'
import { STATUS_LABELS, TYPE_LABELS } from '../utils/constants.js'
import { formatDate, toDateInput } from '../utils/format.js'
import { btnPrimary, btnSecondary, inputClass } from '../utils/styles.js'

function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(y, m - 1, d + days)
  const yyyy = dt.getFullYear()
  const mm = String(dt.getMonth() + 1).padStart(2, '0')
  const dd = String(dt.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function Section({ title, count, empty, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">{count}</span>
      </div>
      {count === 0 ? <p className="text-sm text-slate-500">{empty}</p> : <ul className="space-y-4">{children}</ul>}
    </div>
  )
}

function ReminderItem({ item, todayKey, busyId, onSnooze }) {
  const [date, setDate] = useState(toDateInput(item.followUpDate))
  useEffect(() => { setDate(toDateInput(item.followUpDate)) }, [item.followUpDate])

  return (
    <li className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="font-medium text-slate-900">{item.jobTitle}</p>
          <p className="text-sm text-slate-600">{item.company?.name || '—'} · {STATUS_LABELS[item.status] || item.status} · {TYPE_LABELS[item.applicationType] || item.applicationType}</p>
          <p className="text-xs text-slate-500">Relance: {formatDate(item.followUpDate)}</p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
          <input
            type="date"
            className={`${inputClass} sm:w-44`}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label={`Nouvelle date de relance pour ${item.jobTitle}`}
          />
          <button type="button" className={btnSecondary} disabled={busyId === item.id || !date} onClick={() => onSnooze(item.id, date)}>
            {busyId === item.id ? 'Enregistrement…' : 'Mettre à jour'}
          </button>
          <button type="button" className={btnSecondary} disabled={busyId === item.id} onClick={() => onSnooze(item.id, addDays(todayKey, 1))}>
            +1 jour
          </button>
          <Link to={`/applications/${item.id}`} className={btnPrimary}>Voir la candidature</Link>
        </div>
      </div>
    </li>
  )
}

export default function RemindersPage() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busyId, setBusyId] = useState(null)

  async function load(signal) {
    setLoading(true)
    setError('')
    try {
      const res = await getReminders(signal)
      if (!signal?.aborted) setData(res)
    } catch (err) {
      if (err?.name === 'AbortError') return
      setError(err instanceof ApiError ? err.message : 'Impossible de charger les rappels.')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [])

  async function onSnooze(id, followUpDate) {
    setBusyId(id)
    setError('')
    setSuccess('')
    try {
      await updateApplication(id, { followUpDate })
      setSuccess('Date de relance mise à jour.')
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Impossible de mettre à jour la relance.')
    } finally {
      setBusyId(null)
    }
  }

  if (loading) return <p className="text-sm text-slate-500">Chargement des rappels…</p>

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Rappels</h1>
        <p className="mt-1 text-sm text-slate-600">Suivez vos relances et entretiens planifiés.</p>
      </div>

      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>}

      <div className="grid gap-6 xl:grid-cols-3">
        <Section title="En retard" count={data?.reminders.overdue.length ?? 0} empty="Aucune relance en retard.">
          {(data?.reminders.overdue ?? []).map((item) => (
            <ReminderItem key={item.id} item={item} todayKey={data.todayKey} busyId={busyId} onSnooze={onSnooze} />
          ))}
        </Section>
        <Section title="Aujourd’hui" count={data?.reminders.today.length ?? 0} empty="Aucune relance aujourd?hui.">
          {(data?.reminders.today ?? []).map((item) => (
            <ReminderItem key={item.id} item={item} todayKey={data.todayKey} busyId={busyId} onSnooze={onSnooze} />
          ))}
        </Section>
        <Section title="À venir" count={data?.reminders.upcoming.length ?? 0} empty="Aucune relance à venir.">
          {(data?.reminders.upcoming ?? []).map((item) => (
            <ReminderItem key={item.id} item={item} todayKey={data.todayKey} busyId={busyId} onSnooze={onSnooze} />
          ))}
        </Section>
      </div>

      <Section title="Entretiens planifiés" count={data?.scheduledInterviews.length ?? 0} empty="Aucun entretien planifié.">
        {(data?.scheduledInterviews ?? []).map((item) => (
          <li key={item.id} className="border-b border-slate-100 pb-4 last:border-0 last:pb-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="font-medium text-slate-900">{item.jobTitle}</p>
                <p className="text-sm text-slate-600">{item.company?.name || '—'} · {STATUS_LABELS[item.status] || item.status}</p>
                <p className="text-xs text-slate-500">
                  {item.followUpDate ? `Date de relance/entretien: ${formatDate(item.followUpDate)}` : 'Aucune date de relance renseignée'}
                </p>
              </div>
              <Link to={`/applications/${item.id}`} className={btnPrimary}>Voir la candidature</Link>
            </div>
          </li>
        ))}
      </Section>
    </section>
  )
}
