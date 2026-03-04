import { z } from "zod/v4";

export const updateProfileSchema = z.object({
  display_name: z
    .string()
    .max(50, "50 caractères maximum")
    .optional()
    .nullable(),
  bio: z.string().max(500, "500 caractères maximum").optional().nullable(),
  country_code: z.string().length(2).optional(),
  region: z.string().max(100).optional().nullable(),
  city: z.string().max(100).optional().nullable(),
  preferred_language: z.enum(["fr", "en", "de"]).optional(),
  deck_language: z.enum(["fr", "en", "de", "es", "it", "ja"]).optional(),
  profile_visibility: z.enum(["public", "private"]).optional(),
  voice_enabled: z.boolean().optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
