"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { createRoomSchema, updateRoomSchema } from "@/validations/room.schema";
import { roomService } from "@/services/room.service";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.accountType !== "ADMIN") {
    throw new Error(
      "Akses ditolak: Hanya Petugas/Admin yang berwenang mengelola ruangan.",
    );
  }
  return session.user;
}

export async function createRoomAction(payload) {
  try {
    await requireAdmin();
    const parsed = createRoomSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message || "Input ruangan tidak valid.",
      };
    }

    await roomService.tambah(parsed.data);
    revalidatePath("/admin/ruangan");
    revalidatePath("/admin/dashboard");
    revalidatePath("/ruangan");
    return {
      success: true,
      message: "Data ruangan dan kunci berhasil ditambahkan.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Gagal menambahkan data ruangan.",
    };
  }
}

export async function updateRoomAction(payload) {
  try {
    await requireAdmin();
    const parsed = updateRoomSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message || "Input ruangan tidak valid.",
      };
    }

    const { id_ruangan, ...data } = parsed.data;
    await roomService.ubah(id_ruangan, data);
    revalidatePath("/admin/ruangan");
    revalidatePath("/admin/dashboard");
    revalidatePath("/ruangan");
    return { success: true, message: "Data ruangan berhasil diperbarui." };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Gagal memperbarui data ruangan.",
    };
  }
}

export async function updateRoomStatusAction(id_ruangan, status_ruangan) {
  try {
    await requireAdmin();
    await roomService.ubahStatus(id_ruangan, status_ruangan);
    revalidatePath("/admin/ruangan");
    revalidatePath("/admin/dashboard");
    revalidatePath("/ruangan");
    return {
      success: true,
      message: "Status ketersediaan kunci ruangan berhasil diperbarui.",
    };
  } catch (error) {
    return {
      success: false,
      message: error.message || "Gagal memperbarui status ruangan.",
    };
  }
}
export async function deleteRoomAction(id_ruangan) {
  try {
    const roomId = Number(id_ruangan);
    if (!Number.isInteger(roomId) || roomId <= 0) {
      return { success: false, message: "ID ruangan tidak valid." };
    }

    const room = await prisma.kunciRuangan.findUnique({
      where: { id_ruangan: roomId },
      include: { _count: { select: { peminjaman: true } } },
    });

    if (!room) {
      return { success: false, message: "Data ruangan tidak ditemukan." };
    }

    if (room.status_ruangan === "DIPINJAM") {
      return {
        success: false,
        message: "Ruangan tidak dapat dihapus karena kuncinya sedang dipinjam.",
      };
    }

    if (room._count.peminjaman > 0) {
      return {
        success: false,
        message:
          "Ruangan memiliki riwayat transaksi peminjaman. Ubah status menjadi Tidak Tersedia jika ruangan dinonaktifkan.",
      };
    }

    await prisma.kunciRuangan.delete({
      where: { id_ruangan: roomId },
    });

    revalidatePath("/admin/ruangan");
    revalidatePath("/admin/dashboard");
    return {
      success: true,
      message: `Data ruangan ${room.kode_ruangan} berhasil dihapus.`,
    };
  } catch (error) {
    return {
      success: false,
      message:
        error.message || "Terjadi kesalahan saat menghapus data ruangan.",
    };
  }
}