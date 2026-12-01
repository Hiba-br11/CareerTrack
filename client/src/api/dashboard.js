import { api } from './client.js'

export async function getDashboard(signal) {
  return api.get('/dashboard', { signal })
}
