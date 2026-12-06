'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/auth';
import {
  ajukanPeminjamanSchema,
  tolakPeminjamanSchema,
  penyerahanKunciSchema,
  pengembalianKunciSchema,
} from '@/validations/borrowing.schema';
import { borrowingService } from '@/services/borrowing.service';

export async function ajukanPeminjamanAction(payload) {
  try {
    const session = await auth();
    if (!session?.user || session.user.accountType !== 'PENGGUNA') {
      return {
        success: false,
        message: 'Akses ditolak: Hanya Mahasiswa dan Dosen terautentikasi yang dapat mengajukan peminjaman.',
      };
    }

    const parsed = ajukanPeminjamanSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Formulir pengajuan belum lengkap atau tidak valid.',
      };
    }

    await borrowingService.ajukan({
      id_pengguna: session.user.numericId,
      ...parsed.data,
    });

    revalidatePath('/dashboard');
    revalidatePath('/peminjaman/status');
    revalidatePath('/riwayat');
    revalidatePath('/admin/pengajuan');
    revalidatePath('/admin/dashboard');

    return {
      success: true,
      message: 'Pengajuan peminjaman berhasil dikirim dan menunggu persetujuan petugas.',
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || 'Gagal mengajukan peminjaman kunci ruangan.',
    };
  }
}

export async function setujuiPengajuanAction(id_peminjaman) {
  try {
    const session = await auth();
    if (!session?.user || session.user.accountType !== 'ADMIN') {
      return { success: false, message: 'Akses ditolak: Hanya Petugas/Admin yang berwenang.' };
    }

    await borrowingService.setuju(id_peminjaman, session.user.numericId);

    revalidatePath('/admin/pengajuan');
    revalidatePath('/admin/penyerahan');
    revalidatePath('/admin/dashboard');
    revalidatePath('/peminjaman/status');
    revalidatePath('/dashboard');

    return { success: true, message: 'Pengajuan peminjaman berhasil disetujui.' };
  } catch (error) {
    return { success: false, message: error.message || 'Gagal menyetujui pengajuan.' };
  }
}

export async function tolakPengajuanAction(payload) {
  try {
    const session = await auth();
    if (!session?.user || session.user.accountType !== 'ADMIN') {
      return { success: false, message: 'Akses ditolak: Hanya Petugas/Admin yang berwenang.' };
    }

    const parsed = tolakPeminjamanSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Alasan penolakan wajib diisi.',
      };
    }

    await borrowingService.tolak(
      parsed.data.id_peminjaman,
      session.user.numericId,
      parsed.data.alasan_penolakan
    );

    revalidatePath('/admin/pengajuan');
    revalidatePath('/admin/dashboard');
    revalidatePath('/peminjaman/status');
    revalidatePath('/riwayat');

    return { success: true, message: 'Pengajuan peminjaman telah ditolak dengan alasan tercatat.' };
  } catch (error) {
    return { success: false, message: error.message || 'Gagal menolak pengajuan.' };
  }
}

export async function serahkanKunciAction(payload) {
  try {
    const session = await auth();
    if (!session?.user || session.user.accountType !== 'ADMIN') {
      return { success: false, message: 'Akses ditolak: Hanya Petugas/Admin yang berwenang.' };
    }

    const parsed = penyerahanKunciSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Konfirmasi verifikasi identitas wajib dicentang.',
      };
    }

    await borrowingService.catatPenyerahan(parsed.data.id_peminjaman, session.user.numericId);

    revalidatePath('/admin/penyerahan');
    revalidatePath('/admin/pengembalian');
    revalidatePath('/admin/ruangan');
    revalidatePath('/admin/dashboard');
    revalidatePath('/ruangan');
    revalidatePath('/peminjaman/status');
    revalidatePath('/dashboard');

    return {
      success: true,
      message: 'Penyerahan kunci berhasil dicatat. Status kunci dan peminjaman kini DIPINJAM.',
    };
  } catch (error) {
    return { success: false, message: error.message || 'Gagal mencatat penyerahan kunci.' };
  }
}

export async function kembalikanKunciAction(payload) {
  try {
    const session = await auth();
    if (!session?.user || session.user.accountType !== 'ADMIN') {
      return { success: false, message: 'Akses ditolak: Hanya Petugas/Admin yang berwenang.' };
    }

    const parsed = pengembalianKunciSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || 'Data pengembalian kunci tidak valid.',
      };
    }

    await borrowingService.catatPengembalian({
      id_peminjaman: parsed.data.id_peminjaman,
      id_admin: session.user.numericId,
      kondisi_kunci: parsed.data.kondisi_kunci,
      catatan_pengembalian: parsed.data.catatan_pengembalian,
    });

    revalidatePath('/admin/pengembalian');
    revalidatePath('/admin/ruangan');
    revalidatePath('/admin/riwayat');
    revalidatePath('/admin/laporan');
    revalidatePath('/admin/dashboard');
    revalidatePath('/ruangan');
    revalidatePath('/peminjaman/status');
    revalidatePath('/riwayat');
    revalidatePath('/dashboard');

    return {
      success: true,
      message: 'Pengembalian kunci berhasil dicatat dan status ketersediaan kunci diperbarui.',
    };
  } catch (error) {
    return { success: false, message: error.message || 'Gagal mencatat pengembalian kunci.' };
  }
}
