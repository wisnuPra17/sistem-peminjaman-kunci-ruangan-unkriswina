import { borrowingRepository } from '@/repositories/borrowing.repository';
import { roomRepository } from '@/repositories/room.repository';
import { penggunaRepository } from '@/repositories/pengguna.repository';
import { adminRepository } from '@/repositories/admin.repository';

export const reportService = {
  // Tabel 4.3: Pengguna hanya membaca riwayat miliknya sendiri
  getRiwayatPengguna(id_pengguna) {
    return borrowingRepository.findByPengguna(id_pengguna);
  },

  // Tabel 4.3: Petugas/Admin membaca seluruh riwayat
  getAllRiwayat() {
    return borrowingRepository.findAll();
  },

  async getPenggunaDashboardSummary(id_pengguna) {
    const [riwayat, ruanganList] = await Promise.all([
      borrowingRepository.findByPengguna(id_pengguna),
      roomRepository.findAll(),
    ]);

    const stats = {
      total: riwayat.length,
      diajukan: riwayat.filter((r) => r.status_peminjaman === 'DIAJUKAN').length,
      disetujui: riwayat.filter((r) => r.status_peminjaman === 'DISETUJUI').length,
      dipinjam: riwayat.filter((r) => r.status_peminjaman === 'DIPINJAM').length,
      dikembalikan: riwayat.filter((r) => r.status_peminjaman === 'DIKEMBALIKAN').length,
    };

    const ruanganTersedia = ruanganList.filter((r) => r.status_ruangan === 'TERSEDIA');

    return {
      stats,
      ruanganTersedia,
      aktivitasTerbaru: riwayat.slice(0, 5),
    };
  },

  async getAdminDashboardSummary() {
    const [allBorrowings, rooms, totalPengguna, totalAdmin] = await Promise.all([
      borrowingRepository.findAll(),
      roomRepository.findAll(),
      penggunaRepository.count(),
      adminRepository.count(),
    ]);

    const stats = {
      totalUsers: totalPengguna + totalAdmin,
      totalRooms: rooms.length,
      roomsTersedia: rooms.filter((r) => r.status_ruangan === 'TERSEDIA').length,
      roomsDipinjam: rooms.filter((r) => r.status_ruangan === 'DIPINJAM').length,
      roomsTidakTersedia: rooms.filter((r) => r.status_ruangan === 'TIDAK_TERSEDIA').length,
      menungguPersetujuan: allBorrowings.filter((b) => b.status_peminjaman === 'DIAJUKAN').length,
      transaksiAktif: allBorrowings.filter((b) =>
        ['DISETUJUI', 'DIPINJAM'].includes(b.status_peminjaman)
      ).length,
    };

    return {
      stats,
      rooms,
      pengajuanTerbaru: allBorrowings.filter((b) => b.status_peminjaman === 'DIAJUKAN').slice(0, 5),
      peminjamanAktif: allBorrowings.filter((b) => b.status_peminjaman === 'DIPINJAM').slice(0, 5),
      pengembalianTerbaru: allBorrowings
        .filter((b) => b.status_peminjaman === 'DIKEMBALIKAN')
        .slice(0, 5),
    };
  },
};
