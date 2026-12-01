import * as service from '../services/companies.service.js'

export async function list(req, res) {
  res.json(await service.listCompanies(req.user.id))
}

export async function getOne(req, res) {
  res.json(await service.getCompany(req.user.id, req.valid.params.id))
}

export async function create(req, res) {
  const company = await service.createCompany(req.user.id, req.valid.body)
  res.status(201).json(company)
}

export async function update(req, res) {
  res.json(await service.updateCompany(req.user.id, req.valid.params.id, req.valid.body))
}

export async function remove(req, res) {
  await service.deleteCompany(req.user.id, req.valid.params.id)
  res.status(204).send()
}
