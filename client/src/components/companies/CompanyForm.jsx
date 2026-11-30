import FormField from '../ui/FormField.jsx'
import { btnPrimary, btnSecondary, inputClass } from '../../utils/styles.js'

export default function CompanyForm({ values, errors, loading, submitLabel, onChange, onSubmit, onCancel }) {
  const field = (name) => ({
    id: `company-${name}`,
    value: values[name] ?? '',
    onChange: (e) => onChange(name, e.target.value),
    className: inputClass,
    'aria-invalid': errors[name] ? 'true' : undefined,
    'aria-describedby': errors[name] ? `company-${name}-error` : undefined,
  })

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="company-name" label="Nom" required error={errors.name}>
          <input {...field('name')} maxLength={120} required />
        </FormField>
        <FormField id="company-sector" label="Secteur" error={errors.sector}>
          <input {...field('sector')} maxLength={120} />
        </FormField>
        <FormField id="company-website" label="Site web" error={errors.website}>
          <input {...field('website')} type="url" maxLength={500} placeholder="https://..." />
        </FormField>
        <FormField id="company-contactEmail" label="Email de contact" error={errors.contactEmail}>
          <input {...field('contactEmail')} type="email" maxLength={255} />
        </FormField>
        <FormField id="company-phone" label="Téléphone" error={errors.phone}>
          <input {...field('phone')} maxLength={30} />
        </FormField>
        <FormField id="company-address" label="Adresse" error={errors.address}>
          <input {...field('address')} maxLength={255} />
        </FormField>
      </div>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <button type="button" className={btnSecondary} onClick={onCancel} disabled={loading}>
            Annuler
          </button>
        )}
        <button type="submit" className={btnPrimary} disabled={loading}>
          {loading ? 'Enregistrement…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
