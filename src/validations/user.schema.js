import { z } from 'zod';

export const createUserSchema = z.object({
  nama: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter.'),
  email: z.string().trim().email('Format email tidak valid.'),
  username: z
    .string()
    .trim()
    .min(4, 'Username minimal 4 karakter.')
    .regex(/^[a-zA-Z0-9._-]+$/, 'Username hanya boleh berisi huruf, angka, titik, atau garis bawah.'),
  password: z.string().min(6, 'Password minimal 6 karakter.'),
  no_hp: z.string().trim().min(9, 'Nomor HP minimal 9 digit.').optional().or(z.literal('')),
  peran: z.enum(['MAHASISWA', 'DOSEN', 'ADMIN'], {
    errorMap: () => ({ message: 'Peran pengguna tidak valid.' }),
  }),
});

export const updateUserSchema = z.object({
  id: z.coerce.number().int().positive(),
  accountType: z.enum(['PENGGUNA', 'ADMIN']),
  nama: z.string().trim().min(3, 'Nama lengkap minimal 3 karakter.'),
  email: z.string().trim().email('Format email tidak valid.'),
  username: z.string().trim().min(4, 'Username minimal 4 karakter.'),
  password: z.string().min(6, 'Password baru minimal 6 karakter.').optional().or(z.literal('')),
  no_hp: z.string().trim().optional().or(z.literal('')),
  peran: z.enum(['MAHASISWA', 'DOSEN', 'ADMIN']).optional(),
});
