import { useEffect, useState } from 'react'
import { ApiError } from '../api/client.js'
import { createCompany, deleteCompany, listCompanies, updateCompany } from '../api/companies.js'
import CompanyForm from '../components/companies/CompanyForm.jsx'
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx'
import { btnDanger, btnPrimary, btnSecondary } from '../utils/styles.js'

const EMPTY = { name: '', sector: '', website: '', address: '', contactEmail: '', phone: '' }

function normalizePayload(values) {
  const out = {}
  for (const [k, v] of Object.entries(values)) out[k] = typeof v === 'string' ? v.trim() : v
  return out
}

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Le nom est requis'
  else if (values.name.trim().length < 2) errors.name = 'Le nom doit contenir au moins 2 caractères'
  if (values.website.trim() && !/^https?:\/\//i.test(values.website.trim())) errors.website = 'Le lien doit commencer par http:// ou https://'
  if (values.contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail.trim())) errors.contactEmail = 'Email invalide'
  if (values.phone.trim() && !/^[0-9+().\-\s]*$/.test(values.phone.trim())) errors.phone = 'Numéro de téléphone invalide'
  return errors
}

function companyToForm(company) {
  return {
    name: company.name ?? '',
    sector: company.sector ?? '',
    website: company.website ?? '',
    address: company.address ?? '',
    contactEmail: company.contactEmail ?? '',
    phone: company.phone ?? '',
  }
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(EMPTY)
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  async function load(signal) {
    setLoading(true)
    setError('')
    try {
      const data = await listCompanies(signal)
      setCompanies(data)
    } catch (err) {
      if (err?.name === 'AbortError') return
      setError(err instanceof ApiError ? err.message : 'Impossible de charger les entreprises.')
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
    return () => controller.abort()
  }, [])

  function openCreate() {
    setEditing(null)
    setValues(EMPTY)
    setFieldErrors({})
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  function openEdit(company) {
    setEditing(company)
    setValues(companyToForm(company))
    setFieldErrors({})
    setShowForm(true)
    setError('')
    setSuccess('')
  }

  function closeForm() {
    if (saving) return
    setShowForm(false)
    setEditing(null)
    setValues(EMPTY)
    setFieldErrors({})
  }

  function onChange(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess('')
    const nextErrors = validate(values)
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors)
      return
    }

    setSaving(true)
    try {
      const payload = normalizePayload(values)
      if (editing) {
        await updateCompany(editing.id, payload)
        setSuccess('Entreprise mise à jour.')
      } else {
        await createCompany(payload)
        setSuccess('Entreprise créée.')
      }
      closeForm()
      await load()
    } catch (err) {
      if (err instanceof ApiError && Array.isArray(err.errors)) {
        const apiErrors = {}
        for (const issue of err.errors) if (issue?.field) apiErrors[issue.field] = issue.message
        setFieldErrors(apiErrors)
      }
      setError(err instanceof ApiError ? err.message : "Impossible d'enregistrer l'entreprise.")
    } finally {
      setSaving(false)
    }
  }

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    setError('')
    setSuccess('')
    try {
      await deleteCompany(toDelete.id)
      setToDelete(null)
      setSuccess('Entreprise supprimée.')
      await load()
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Impossible de supprimer l'entreprise.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Entreprises</h1>
          <p className="mt-1 text-sm text-slate-600">Gérez les entreprises liées à vos candidatures.</p>
        </div>
        <button type="button" className={btnPrimary} onClick={openCreate}>
          Ajouter une entreprise
        </button>
      </div>

      {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
      {success && <p className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>}

      {showForm && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">{editing ? 'Modifier l’entreprise' : 'Nouvelle entreprise'}</h2>
          <CompanyForm
            values={values}
            errors={fieldErrors}
            loading={saving}
            submitLabel={editing ? 'Enregistrer' : 'Créer l’entreprise'}
            onChange={onChange}
            onSubmit={onSubmit}
            onCancel={closeForm}
          />
        </div>
      )}

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <p className="px-5 py-8 text-sm text-slate-500">Chargement des entreprises…</p>
        ) : companies.length === 0 ? (
          <div className="px-5 py-8">
            <p className="text-sm text-slate-600">Aucune entreprise pour le moment.</p>
            <button type="button" className={`${btnSecondary} mt-4`} onClick={openCreate}>Créer une entreprise</button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-medium">Nom</th>
                  <th className="px-4 py-3 font-medium">Secteur</th>
                  <th className="px-4 py-3 font-medium">Contact</th>
                  <th className="px-4 py-3 font-medium">Site web</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {companies.map((company) => (
                  <tr key={company.id}>
                    <td className="px-4 py-3 font-medium text-slate-900">{company.name}</td>
                    <td className="px-4 py-3 text-slate-600">{company.sector || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      <div>{company.contactEmail || '—'}</div>
                      <div className="text-xs text-slate-500">{company.phone || ''}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {company.website ? (
                        <a href={company.website} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline">
                          {company.website}
                        </a>
                      ) : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={btnSecondary} onClick={() => openEdit(company)}>Modifier</button>
                        <button type="button" className={btnDanger} onClick={() => { setError(''); setSuccess(''); setToDelete(company) }}>Supprimer</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!toDelete}
        title="Supprimer l’entreprise"
        message={toDelete ? `Confirmer la suppression de « ${toDelete.name} » ? Cette action est irréversible.` : ''}
        confirmLabel="Supprimer"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => { if (!deleting) setToDelete(null) }}
      />
    </section>
  )
}
