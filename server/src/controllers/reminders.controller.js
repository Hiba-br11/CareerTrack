import * as service from '../services/reminders.service.js'

export async function getReminders(req, res) {
  res.json(await service.getReminders(req.user.id))
}
