import { z } from "zod/v4";

export const deckCardSchema = z.object({
  card_id: z.string().min(1),
  name: z.string().min(1),
  quantity: z.number().int().min(1).max(60),
  set_id: z.string().optional(),
  supertype: z.string().optional(),
  is_basic_energy: z.boolean().optional(),
});

export const createDeckSchema = z.object({
  deck_name: z
    .string()
    .min(1, "Le nom du deck est requis")
    .max(60, "60 caractères maximum"),
  format: z.enum(["standard", "expanded", "glc"]),
  archetype: z.string().max(50).optional().nullable(),
  card_language: z.enum(["fr", "en", "de", "es", "it", "ja"]).default("fr"),
  deck_list: z.array(deckCardSchema),
});

export const deckListTextSchema = z.object({
  text: z.string().min(10, "Liste de deck trop courte"),
  format: z.enum(["standard", "expanded", "glc"]),
  deck_name: z.string().min(1).max(60),
});

export type DeckCard = z.infer<typeof deckCardSchema>;
export type CreateDeckInput = z.infer<typeof createDeckSchema>;
