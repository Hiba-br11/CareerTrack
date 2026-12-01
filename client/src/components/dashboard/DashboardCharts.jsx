import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { STATUS_LABELS, STATUS_STYLES, TYPE_LABELS } from '../../utils/constants.js'

const COLORS = ['#64748b', '#3b82f6', '#f59e0b', '#22c55e', '#ef4444']

function ChartCard({ title, children }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-base font-semibold text-slate-900">{title}</h2>
      {children}
    </div>
  )
}

function EmptyChart() {
  return <p className="text-sm text-slate-500">Aucune donnée à afficher.</p>
}

export function StatusChart({ data = [] }) {
  const chartData = data.map((d) => ({ ...d, label: STATUS_LABELS[d.status] || d.status }))
  const hasData = chartData.some((d) => d.count > 0)
  return (
    <ChartCard title="Candidatures par statut">
      {hasData ? (
        <div className="h-72 w-full">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={chartData} dataKey="count" nameKey="label" outerRadius={95} label>
                {chartData.map((entry, index) => <Cell key={entry.status} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      ) : <EmptyChart />}
      <div className="mt-3 flex flex-wrap gap-2">
        {chartData.map((d) => (
          <span key={d.status} className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[d.status] || 'bg-slate-100 text-slate-700'}`}>
            {d.label}: {d.count}
          </span>
        ))}
      </div>
    </ChartCard>
  )
}

export function MonthChart({ data = [] }) {
  const hasData = data.some((d) => d.count > 0)
  return (
    <ChartCard title="Candidatures par mois">
      {hasData ? (
        <div className="h-72 w-full">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#4f46e5" name="Candidatures" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : <EmptyChart />}
    </ChartCard>
  )
}

export function TypeChart({ data = [] }) {
  const chartData = data.map((d) => ({ ...d, label: TYPE_LABELS[d.type] || d.type }))
  const hasData = chartData.some((d) => d.count > 0)
  return (
    <ChartCard title="Candidatures par type">
      {hasData ? (
        <div className="h-72 w-full">
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" name="Candidatures" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : <EmptyChart />}
    </ChartCard>
  )
}
