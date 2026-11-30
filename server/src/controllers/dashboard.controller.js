import * as service from '../services/dashboard.service.js'

export async function getDashboard(req, res) {
  res.json(await service.getDashboard(req.user.id))
}
