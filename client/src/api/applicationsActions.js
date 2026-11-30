import { api } from './client.js'

export async function patchApplication(id, body) {
  return api.patch(`/applications/${id}`, body)
}
