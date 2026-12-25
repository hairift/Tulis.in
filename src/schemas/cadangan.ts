import { z } from "zod";

export const VERSI_CADANGAN = 1;

export const skemaCadangan = z.object({
  versi: z.literal(VERSI_CADANGAN),
  dieksporPada: z.string(),
  aplikasi: z.literal("Tulis.in"),
  workspace: z.array(
    z.object({
      id: z.string(),
      nama: z.string(),
      dibuatPada: z.string(),
      diubahPada: z.string(),
    }),
  ),
  halaman: z.array(
    z.object({
      id: z.string(),
      idWorkspace: z.string(),
      idInduk: z.string().nullable(),
      judul: z.string(),
      ikon: z.string(),
      sampul: z.string(),
      urutan: z.number(),
      favorit: z.boolean(),
      dipin: z.boolean(),
      diSampah: z.boolean(),
      dihapusPada: z.string().nullable(),
      kontenJson: z.string(),
      dibuatPada: z.string(),
      diubahPada: z.string(),
      terakhirDibukaPada: z.string().nullable(),
      terkunci: z.boolean().optional(),
    }),
  ),
  basisData: z.array(z.unknown()),
  preferensi: z.unknown().nullable(),
});

export type BerkasCadangan = z.infer<typeof skemaCadangan>;
