import { z } from 'zod'

const blankToNull = (schema) => z.preprocess((v) => (v === '' ? null : v), schema.nullish())
const optionalString = (max) => blankToNull(z.string().trim().max(max))

export const createCompanySchema = z.object({
  name: z.string().trim().min(2, 'Le nom doit contenir au moins 2 caractères').max(120),
  sector: optionalString(120),
  website: blankToNull(
    z
      .string()
      .trim()
      .url('URL invalide')
      .max(500)
      .refine((v) => /^https?:\/\//i.test(v), { message: 'Le lien doit commencer par http:// ou https://' })
  ),
  address: optionalString(255),
  contactEmail: blankToNull(z.string().trim().email('Email invalide').max(255)),
  phone: blankToNull(z.string().trim().max(30).regex(/^[0-9+().\-\s]*$/, 'Numéro de téléphone invalide')),
})

export const updateCompanySchema = createCompanySchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, { message: 'Au moins un champ à modifier est requis' })

export const companyIdParamSchema = z.object({
  id: z.coerce.number().int().positive(),
})
