import { z } from 'zod';

export const createRoomSchema = z.object({
  kode_ruangan: z
    .string()
    .trim()
    .min(2, 'Kode ruangan minimal 2 karakter.')
    .max(30, 'Kode ruangan maksimal 30 karakter.'),
  nama_ruangan: z.string().trim().min(3, 'Nama ruangan minimal 3 karakter.'),
  gedung: z.string().trim().min(3, 'Lokasi gedung wajib diisi.'),
  status_ruangan: z.enum(['TERSEDIA', 'DIPINJAM', 'TIDAK_TERSEDIA']).default('TERSEDIA'),
  keterangan: z.string().trim().min(3, 'Keterangan ruangan wajib diisi.'),
});

export const updateRoomSchema = createRoomSchema.extend({
  id_ruangan: z.coerce.number().int().positive('ID ruangan tidak valid.'),
});
