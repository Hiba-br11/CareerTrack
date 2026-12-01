import { api } from './client.js'

export async function getReminders(signal) {
  return api.get('/reminders', { signal })
}
