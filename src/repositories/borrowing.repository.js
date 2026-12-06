import { prisma } from "@/lib/prisma";

const defaultInclude = {
  pengguna: {
    select: {
      id_pengguna: true,
      nama: true,
      email: true,
      username: true,
      no_hp: true,
      peran: true,
    },
  },
  ruangan: true,
  admin: {
    select: {
      id_admin: true,
      nama: true,
      username: true,
    },
  },
};

function toValidId(value) {
  const numericId = Number(value);
  return Number.isInteger(numericId) && numericId > 0 ? numericId : null;
}

export const borrowingRepository = {
  findAll() {
    return prisma.peminjaman.findMany({
      include: defaultInclude,
      orderBy: { created_at: "desc" },
    });
  },

  findByPengguna(id_pengguna) {
    const validUserId = toValidId(id_pengguna);
    if (!validUserId) {
      return Promise.resolve([]);
    }

    return prisma.peminjaman.findMany({
      where: { id_pengguna: validUserId },
      include: defaultInclude,
      orderBy: { created_at: "desc" },
    });
  },

  findById(id_peminjaman) {
    const validId = toValidId(id_peminjaman);
    if (!validId) {
      return Promise.resolve(null);
    }

    return prisma.peminjaman.findUnique({
      where: { id_peminjaman: validId },
      include: defaultInclude,
    });
  },

  // Aturan bisnis Tabel 4.1: Memastikan setiap pengguna hanya memiliki satu peminjaman aktif pada satu waktu
  findActiveByPengguna(id_pengguna) {
    const validUserId = toValidId(id_pengguna);
    if (!validUserId) {
      return Promise.resolve(null);
    }

    return prisma.peminjaman.findFirst({
      where: {
        id_pengguna: validUserId,
        status_peminjaman: {
          in: ["DIAJUKAN", "DISETUJUI", "DIPINJAM"],
        },
      },
      include: { ruangan: true },
    });
  },

  // Aturan bisnis Bab II & V: Mencegah jadwal bertumpang tindih pada ruangan yang sama
  findOverlappingByRuangan(id_ruangan, startDate, endDate) {
    const validRoomId = toValidId(id_ruangan);
    if (!validRoomId) {
      return Promise.resolve(null);
    }

    return prisma.peminjaman.findFirst({
      where: {
        id_ruangan: validRoomId,
        status_peminjaman: {
          in: ["DIAJUKAN", "DISETUJUI", "DIPINJAM"],
        },
        AND: [
          { tanggal_peminjaman: { lt: endDate } },
          { rencana_pengembalian: { gt: startDate } },
        ],
      },
    });
  },

  async generateNextKode() {
    const total = await prisma.peminjaman.count();
    const year = new Date().getFullYear();
    const seq = String(total + 1).padStart(3, "0");
    return `PJM-${year}-${seq}-${Math.floor(10 + Math.random() * 89)}`;
  },

  create(data) {
    return prisma.peminjaman.create({
      data,
      include: defaultInclude,
    });
  },

  update(id_peminjaman, data) {
    const validId = toValidId(id_peminjaman);
    if (!validId) {
      return Promise.reject(new Error("ID peminjaman tidak valid."));
    }

    return prisma.peminjaman.update({
      where: { id_peminjaman: validId },
      data,
      include: defaultInclude,
    });
  },

  // AD-07: Transaksi atomik dengan pembaruan bersyarat (hanya jika status_ruangan masih TERSEDIA)
  executeHandoverTransaction({
    id_peminjaman,
    id_ruangan,
    id_admin,
    waktu_penyerahan,
  }) {
    const validPeminjamanId = toValidId(id_peminjaman);
    const validRuanganId = toValidId(id_ruangan);
    const validAdminId = toValidId(id_admin);

    if (!validPeminjamanId || !validRuanganId || !validAdminId) {
      return Promise.reject(
        new Error("Parameter transaksi penyerahan kunci tidak valid."),
      );
    }

    return prisma.$transaction(async (tx) => {
      const updatedRoom = await tx.kunciRuangan.updateMany({
        where: {
          id_ruangan: validRuanganId,
          status_ruangan: "TERSEDIA",
        },
        data: {
          status_ruangan: "DIPINJAM",
        },
      });

      if (updatedRoom.count === 0) {
        throw new Error(
          "Penyerahan dibatalkan: Kunci ruangan sudah tidak tersedia (sedang dipinjam atau tidak aktif).",
        );
      }

      const updatedBorrowing = await tx.peminjaman.update({
        where: { id_peminjaman: validPeminjamanId },
        data: {
          status_peminjaman: "DIPINJAM",
          waktu_penyerahan,
          id_admin: validAdminId,
        },
        include: defaultInclude,
      });

      return updatedBorrowing;
    });
  },

  // Bab V: Transaksi atomik pengembalian kunci & pembaruan status ruangan
  executeReturnTransaction({
    id_peminjaman,
    id_ruangan,
    id_admin,
    waktu_pengembalian,
    kondisi_kunci,
    keterlambatan_menit,
    catatan_pengembalian,
    status_ruangan_baru,
  }) {
    const validPeminjamanId = toValidId(id_peminjaman);
    const validRuanganId = toValidId(id_ruangan);
    const validAdminId = toValidId(id_admin);

    if (!validPeminjamanId || !validRuanganId || !validAdminId) {
      return Promise.reject(
        new Error("Parameter transaksi pengembalian kunci tidak valid."),
      );
    }

    return prisma.$transaction(async (tx) => {
      const updatedBorrowing = await tx.peminjaman.update({
        where: { id_peminjaman: validPeminjamanId },
        data: {
          status_peminjaman: "DIKEMBALIKAN",
          waktu_pengembalian,
          kondisi_kunci,
          keterlambatan_menit,
          catatan_pengembalian: catatan_pengembalian || null,
          id_admin: validAdminId,
        },
        include: defaultInclude,
      });

      await tx.kunciRuangan.update({
        where: { id_ruangan: validRuanganId },
        data: {
          status_ruangan: status_ruangan_baru,
        },
      });

      return updatedBorrowing;
    });
  },
};
