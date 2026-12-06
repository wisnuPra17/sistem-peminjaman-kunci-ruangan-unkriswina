import { z } from 'zod';

export const ajukanPeminjamanSchema = z
  .object({
    id_ruangan: z.coerce.number().int().positive('Silakan pilih ruangan/kunci terlebih dahulu.'),
    tujuan_peminjaman: z
      .string()
      .trim()
      .min(5, 'Tujuan peminjaman wajib diisi minimal 5 karakter.'),
    tanggal_peminjaman: z.string().min(1, 'Tanggal peminjaman wajib diisi.'),
    waktu_peminjaman: z.string().min(1, 'Waktu peminjaman wajib diisi.'),
    rencana_tanggal_pengembalian: z.string().min(1, 'Rencana tanggal pengembalian wajib diisi.'),
    rencana_waktu_pengembalian: z.string().min(1, 'Rencana waktu pengembalian wajib diisi.'),
  })
  .refine(
    (data) => {
      const start = new Date(`${data.tanggal_peminjaman}T${data.waktu_peminjaman}`);
      const end = new Date(`${data.rencana_tanggal_pengembalian}T${data.rencana_waktu_pengembalian}`);
      return !isNaN(start.getTime()) && !isNaN(end.getTime()) && end > start;
    },
    {
      message: 'Waktu rencana pengembalian harus lebih akhir dari waktu peminjaman.',
      path: ['rencana_waktu_pengembalian'],
    }
  );

export const tolakPeminjamanSchema = z.object({
  id_peminjaman: z.coerce.number().int().positive(),
  alasan_penolakan: z
    .string()
    .trim()
    .min(5, 'Alasan penolakan wajib diisi minimal 5 karakter.'),
});

export const penyerahanKunciSchema = z.object({
  id_peminjaman: z.coerce.number().int().positive(),
  verifikasi_identitas: z.literal(true, {
    errorMap: () => ({
      message: 'Petugas wajib memverifikasi identitas peminjam sebelum menyerahkan kunci.',
    }),
  }),
});

export const pengembalianKunciSchema = z.object({
  id_peminjaman: z.coerce.number().int().positive(),
  kondisi_kunci: z.enum(['BAIK', 'RUSAK', 'HILANG'], {
    errorMap: () => ({ message: 'Kondisi kunci wajib dipilih (Baik, Rusak, atau Hilang).' }),
  }),
  catatan_pengembalian: z.string().trim().optional().or(z.literal('')),
});
