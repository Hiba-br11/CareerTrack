import { api } from './client.js'

export async function listCompanies(signal) {
  const res = await api.get('/companies', { signal })
  return Array.isArray(res) ? res : (res?.data ?? [])
}

export async function createCompany(body) {
  return api.post('/companies', body)
}

export async function updateCompany(id, body) {
  return api.patch(`/companies/${id}`, body)
}

export async function deleteCompany(id) {
  return api.delete(`/companies/${id}`)
}
