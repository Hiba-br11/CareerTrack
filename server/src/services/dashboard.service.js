import prisma from '../config/prisma.js'

const STATUS_ORDER = ['TO_APPLY', 'APPLIED', 'INTERVIEW', 'ACCEPTED', 'REJECTED']
const TYPE_ORDER = ['PFE', 'SUMMER_INTERNSHIP', 'EMPLOYMENT']

function monthKey(date) {
  const d = new Date(date)
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

function monthLabel(key) {
  const [y, m] = key.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, 1))
  return new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date)
}

function buildLastMonths(count = 6) {
  const now = new Date()
  const base = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  const months = []
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() - i, 1))
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`
    months.push({ key, label: monthLabel(key), count: 0 })
  }
  return months
}

export async function getDashboard(userId) {
  const [total, groupedStatus, groupedType, applications, upcomingFollowUps] = await Promise.all([
    prisma.application.count({ where: { userId } }),
    prisma.application.groupBy({ by: ['status'], where: { userId }, _count: { _all: true } }),
    prisma.application.groupBy({ by: ['applicationType'], where: { userId }, _count: { _all: true } }),
    prisma.application.findMany({
      where: { userId },
      select: { id: true, applicationDate: true, status: true, applicationType: true, jobTitle: true, updatedAt: true, company: { select: { name: true } } },
    }),
    prisma.application.findMany({
      where: { userId, followUpDate: { not: null } },
      orderBy: [{ followUpDate: 'asc' }, { id: 'asc' }],
      take: 5,
      select: {
        id: true,
        jobTitle: true,
        followUpDate: true,
        status: true,
        company: { select: { name: true } },
      },
    }),
  ])

  const statusCounts = Object.fromEntries(STATUS_ORDER.map((s) => [s, 0]))
  for (const row of groupedStatus) statusCounts[row.status] = row._count._all

  const typeCounts = Object.fromEntries(TYPE_ORDER.map((t) => [t, 0]))
  for (const row of groupedType) typeCounts[row.applicationType] = row._count._all

  const byMonth = buildLastMonths(6)
  const monthMap = new Map(byMonth.map((m) => [m.key, m]))
  for (const app of applications) {
    const key = monthKey(app.applicationDate)
    const bucket = monthMap.get(key)
    if (bucket) bucket.count += 1
  }

  const recentActivity = [...applications]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt) || b.id - a.id)
    .slice(0, 5)
    .map((app) => ({
      id: app.id,
      jobTitle: app.jobTitle,
      status: app.status,
      applicationType: app.applicationType,
      applicationDate: app.applicationDate,
      updatedAt: app.updatedAt,
      companyName: app.company?.name ?? '—',
    }))

  const acceptanceRate = total > 0 ? Number(((statusCounts.ACCEPTED / total) * 100).toFixed(1)) : 0

  return {
    summary: {
      total,
      byStatus: statusCounts,
      acceptanceRate,
    },
    charts: {
      byStatus: STATUS_ORDER.map((status) => ({ status, count: statusCounts[status] })),
      byMonth,
      byType: TYPE_ORDER.map((type) => ({ type, count: typeCounts[type] })),
    },
    recentActivity,
    upcomingFollowUps: upcomingFollowUps.map((app) => ({
      id: app.id,
      jobTitle: app.jobTitle,
      followUpDate: app.followUpDate,
      status: app.status,
      companyName: app.company?.name ?? '—',
    })),
  }
}
