'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import { createUserSchema, updateUserSchema } from '@/validations/user.schema';
import { authService } from '@/services/auth.service';

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.accountType !== 'ADMIN') {
    throw new Error('Akses ditolak: Hanya Petugas/Admin yang berwenang.');
  }
  return session.user;
}

export async function createUserAction(payload) {
  try {
    await requireAdmin();
    const parsed = createUserSchema.safeParse(payload);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0]?.message || 'Data pengguna tidak valid.' };
    }

    await authService.createAccount(parsed.data);
    revalidatePath('/admin/pengguna');
    revalidatePath('/admin/dashboard');
    return { success: true, message: 'Data pengguna berhasil ditambahkan.' };
  } catch (error) {
    return { success: false, message: error.message || 'Gagal menambahkan data pengguna.' };
  }
}

export async function updateUserAction(payload) {
  try {
    await requireAdmin();
    const parsed = updateUserSchema.safeParse(payload);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0]?.message || 'Data pembaruan tidak valid.' };
    }

    await authService.updateAccount(parsed.data);
    revalidatePath('/admin/pengguna');
    return { success: true, message: 'Data pengguna berhasil diperbarui.' };
  } catch (error) {
    return { success: false, message: error.message || 'Gagal memperbarui data pengguna.' };
  }
}

export async function deleteUserAction(accountType, id) {
  try {
    const admin = await requireAdmin();
    await authService.deleteAccount(accountType, id, admin.numericId);
    revalidatePath('/admin/pengguna');
    revalidatePath('/admin/dashboard');
    return { success: true, message: 'Akun pengguna berhasil dihapus.' };
  } catch (error) {
    return { success: false, message: error.message || 'Gagal menghapus data pengguna.' };
  }
}
