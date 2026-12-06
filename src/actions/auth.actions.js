'use server';

import { AuthError } from 'next-auth';
import { signIn, signOut } from '@/auth';
import { loginSchema } from '@/validations/auth.schema';

export async function loginAction(formData) {
  const raw = {
    username: formData.get('username'),
    password: formData.get('password'),
  };

  const parsed = loginSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || 'Username dan password wajib diisi.',
    };
  }

  try {
    await signIn('credentials', {
      username: parsed.data.username,
      password: parsed.data.password,
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: 'Username atau password yang Anda masukkan tidak valid.',
      };
    }
    return {
      success: false,
      message: 'Terjadi kesalahan saat memproses autentikasi.',
    };
  }
}

export async function logoutAction() {
  await signOut({ redirectTo: '/login' });
}
