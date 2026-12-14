import { z } from "zod";

export const NpcIdSchema = z.enum(["quirk", "dray", "ottavia", "vera"]);
export type NpcId = z.infer<typeof NpcIdSchema>;

export const LocationIdSchema = z.enum([
  "studio",
  "cucina_ingresso",
  "gufo_blu",
  "molo_9",
  "ufficio_cantieri",
  "commissariato_obitorio",
]);
export type LocationId = z.infer<typeof LocationIdSchema>;

export const ClueIdSchema = z.enum([
  "referto_digitale",
  "bottiglia_residuo",
  "bicchiere_impronte",
  "porta_chiusa_interno",
  "telegramma_dray",
  "lettera_revisore",
  "registro_contraffatto",
  "estratto_conto_ammanchi",
  "giacca_bagnata",
  "flaconcino_vuoto",
  "testimonianza_custode_gufo",
  "biglietto_molo",
  "testimonianza_portuale",
  "lettera_addio_non_spedita",
  "oggetti_personali_brandt",
]);
export type ClueId = z.infer<typeof ClueIdSchema>;

export const PlayerActionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("ask"), topic: z.string().min(1).max(160) }),
  z.object({ kind: z.literal("present"), clueId: ClueIdSchema }),
  z.object({ kind: z.literal("empathize") }),
  z.object({ kind: z.literal("threaten") }),
  z.object({ kind: z.literal("flatter") }),
  z.object({
    kind: z.literal("accuse"),
    npcId: NpcIdSchema,
    evidence: z.array(ClueIdSchema).min(1),
  }),
  z.object({ kind: z.literal("other") }),
]);
export type PlayerAction = z.infer<typeof PlayerActionSchema>;

export const ExtractedClaimSchema = z.object({
  subject: z.string().min(1).max(120),
  predicate: z.string().min(1).max(240),
  time: z.string().max(40).optional(),
  place: z.string().max(80).optional(),
});
export type ExtractedClaim = z.infer<typeof ExtractedClaimSchema>;

export const ClassifierOutputSchema = z.object({
  action: PlayerActionSchema,
  extractedClaims: z.array(ExtractedClaimSchema).max(3).default([]),
});
export type ClassifierOutput = z.infer<typeof ClassifierOutputSchema>;