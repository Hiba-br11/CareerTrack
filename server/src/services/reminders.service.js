import prisma from '../config/prisma.js'

function startOfLocalDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function toDayKey(date) {
  const d = new Date(date)
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
}

function isSameUtcDay(a, b) {
  return toDayKey(a) === toDayKey(b)
}

export async function getReminders(userId) {
  const now = new Date()
  const todayStart = startOfLocalDay(now)
  const tomorrowStart = new Date(todayStart)
  tomorrowStart.setDate(tomorrowStart.getDate() + 1)

  const todayKey = `${todayStart.getFullYear()}-${String(todayStart.getMonth() + 1).padStart(2, '0')}-${String(todayStart.getDate()).padStart(2, '0')}`

  const [followUps, interviews] = await Promise.all([
    prisma.application.findMany({
      where: { userId, followUpDate: { not: null } },
      orderBy: [{ followUpDate: 'asc' }, { id: 'asc' }],
      select: {
        id: true,
        jobTitle: true,
        status: true,
        followUpDate: true,
        applicationType: true,
        company: { select: { id: true, name: true } },
      },
    }),
    prisma.application.findMany({
      where: { userId, status: 'INTERVIEW' },
      orderBy: [{ followUpDate: 'asc' }, { updatedAt: 'desc' }],
      select: {
        id: true,
        jobTitle: true,
        status: true,
        followUpDate: true,
        applicationType: true,
        updatedAt: true,
        company: { select: { id: true, name: true } },
      },
    }),
  ])

  const buckets = { overdue: [], today: [], upcoming: [] }
  for (const app of followUps) {
    if (!app.followUpDate) continue
    const key = toDayKey(app.followUpDate)
    const item = {
      id: app.id,
      jobTitle: app.jobTitle,
      status: app.status,
      followUpDate: app.followUpDate,
      applicationType: app.applicationType,
      company: app.company,
    }
    if (key < todayKey) buckets.overdue.push(item)
    else if (key === todayKey) buckets.today.push(item)
    else buckets.upcoming.push(item)
  }

  return {
    todayKey,
    reminders: buckets,
    scheduledInterviews: interviews.map((app) => ({
      id: app.id,
      jobTitle: app.jobTitle,
      status: app.status,
      followUpDate: app.followUpDate,
      applicationType: app.applicationType,
      updatedAt: app.updatedAt,
      company: app.company,
    })),
  }
}
