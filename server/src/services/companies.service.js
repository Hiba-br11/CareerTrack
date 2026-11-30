import prisma from '../config/prisma.js'
import { HttpError } from '../utils/httpError.js'

export async function listCompanies(userId) {
  return prisma.company.findMany({
    where: { userId },
    orderBy: [{ name: 'asc' }, { id: 'desc' }],
  })
}

export async function getCompany(userId, id) {
  const company = await prisma.company.findFirst({ where: { id, userId } })
  if (!company) throw new HttpError(404, 'Entreprise introuvable')
  return company
}

export async function createCompany(userId, data) {
  return prisma.company.create({ data: { ...data, userId } })
}

export async function updateCompany(userId, id, data) {
  const existing = await prisma.company.findFirst({ where: { id, userId }, select: { id: true } })
  if (!existing) throw new HttpError(404, 'Entreprise introuvable')
  return prisma.company.update({ where: { id }, data })
}

export async function deleteCompany(userId, id) {
  const company = await prisma.company.findFirst({ where: { id, userId }, select: { id: true } })
  if (!company) throw new HttpError(404, 'Entreprise introuvable')

  const linkedApplications = await prisma.application.count({ where: { companyId: id, userId } })
  if (linkedApplications > 0) {
    throw new HttpError(409, 'Impossible de supprimer cette entreprise : des candidatures y sont associées.')
  }

  await prisma.company.delete({ where: { id } })
}
