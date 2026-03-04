import { z } from "zod/v4";

export const createMatchSchema = z.object({
  format: z.enum(["standard", "expanded", "glc"]),
  match_type: z.enum(["ranked", "casual"]).default("ranked"),
  deck_id: z.string().uuid("Deck invalide"),
});

export const joinMatchSchema = z.object({
  lobby_code: z
    .string()
    .length(6, "Le code doit contenir 6 chiffres")
    .regex(/^\d{6}$/, "Le code doit contenir uniquement des chiffres"),
  deck_id: z.string().uuid("Deck invalide"),
});

export const confirmMatchSchema = z.object({
  match_id: z.string().uuid(),
  reported_winner_id: z.string().uuid(),
});

export type CreateMatchInput = z.infer<typeof createMatchSchema>;
export type JoinMatchInput = z.infer<typeof joinMatchSchema>;
export type ConfirmMatchInput = z.infer<typeof confirmMatchSchema>;
