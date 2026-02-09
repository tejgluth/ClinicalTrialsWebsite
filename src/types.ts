import { z } from 'zod'

export const profileSchema = z.object({
  age: z.coerce.number().min(1).max(120),
  primaryCancerType: z.string().min(1, 'Primary cancer type is required'),
  country: z.string().min(1),
  recruitingOnly: z.boolean(),
  notes: z.string(),
})

export type TrialProfile = z.infer<typeof profileSchema>

export const STORAGE_KEY = 'bm_trial_profile_v1'
