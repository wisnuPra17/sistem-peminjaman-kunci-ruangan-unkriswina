import { z } from 'zod';

export const loginSchema = z.object({
  username: z
    .string({ required_error: 'Username wajib diisi.' })
    .trim()
    .min(1, 'Username wajib diisi.'),
  password: z
    .string({ required_error: 'Password wajib diisi.' })
    .min(1, 'Password wajib diisi.'),
});
