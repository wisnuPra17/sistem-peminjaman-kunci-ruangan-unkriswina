import { borrowingRepository } from '@/repositories/borrowing.repository';
import { roomService } from '@/services/room.service';

export const borrowingService = {
  // Menghitung keterlambatan dalam menit (Tabel 4.1: Peminjaman.hitungKeterlambatan())
  hitungKeterlambatan(rencanaPengembalian, waktuPengembalianAktual = new Date()) {
    const rencana = new Date(rencanaPengembalian);
    const aktual = new Date(waktuPengembalianAktual);
    const diffMs = aktual.getTime() - rencana.getTime();
    if (diffMs <= 0) return 0;
    return Math.ceil(diffMs / 60000);
  },

  // Alur SD-02: Pengguna mengajukan peminjaman kunci ruangan
  async ajukan({
    id_pengguna,
    id_ruangan,
    tujuan_peminjaman,
    tanggal_peminjaman,
    waktu_peminjaman,
    rencana_tanggal_pengembalian,
    rencana_waktu_pengembalian,
  }) {
    // 1. Aturan Bisnis Tabel 4.1: Satu pengguna hanya boleh memiliki 1 peminjaman aktif pada satu waktu
    const activeUserBorrowing = await borrowingRepository.findActiveByPengguna(id_pengguna);
    if (activeUserBorrowing) {
      throw new Error(
        `Anda masih memiliki pengajuan/peminjaman aktif (${activeUserBorrowing.kode_peminjaman} - ${activeUserBorrowing.ruangan.kode_ruangan}). Selesaikan terlebih dahulu.`
      );
    }

    // 2. Cek ketersediaan status ruangan saat ini
    const availability = await roomService.cekKetersediaan(id_ruangan);
    if (!availability.tersedia) {
      throw new Error(availability.reason);
    }

    // 3. Cek bentrok waktu peminjaman aktif pada ruangan yang sama
    const startDateTime = new Date(`${tanggal_peminjaman}T${waktu_peminjaman}`);
    const endDateTime = new Date(`${rencana_tanggal_pengembalian}T${rencana_waktu_pengembalian}`);

    if (endDateTime <= startDateTime) {
      throw new Error('Rencana waktu pengembalian harus lebih akhir dari waktu peminjaman.');
    }

    const overlap = await borrowingRepository.findOverlappingByRuangan(
      id_ruangan,
      startDateTime,
      endDateTime
    );
    if (overlap) {
      throw new Error(
        'Ruangan sudah memiliki pengajuan atau jadwal peminjaman aktif pada rentang waktu tersebut.'
      );
    }

    const kode_peminjaman = await borrowingRepository.generateNextKode();

    return borrowingRepository.create({
      kode_peminjaman,
      id_pengguna: Number(id_pengguna),
      id_ruangan: Number(id_ruangan),
      id_admin: null, // Belum diproses admin (Tabel 6.1)
      tanggal_peminjaman: startDateTime,
      waktu_peminjaman,
      rencana_pengembalian: endDateTime,
      tujuan_peminjaman,
      status_peminjaman: 'DIAJUKAN',
    });
  },

  // Alur SD-02: Petugas menyetujui pengajuan
  async setuju(id_peminjaman, id_admin) {
    const borrowing = await borrowingRepository.findById(id_peminjaman);
    if (!borrowing) {
      throw new Error('Data pengajuan peminjaman tidak ditemukan.');
    }
    if (borrowing.status_peminjaman !== 'DIAJUKAN') {
      throw new Error('Hanya pengajuan dengan status DIAJUKAN yang dapat disetujui.');
    }

    const availability = await roomService.cekKetersediaan(borrowing.id_ruangan);
    if (!availability.tersedia) {
      throw new Error(
        `Pengajuan tidak dapat disetujui karena kunci ruangan berstatus ${borrowing.ruangan.status_ruangan}.`
      );
    }

    return borrowingRepository.update(id_peminjaman, {
      status_peminjaman: 'DISETUJUI',
      id_admin: Number(id_admin),
    });
  },

  // Alur SD-02: Petugas menolak pengajuan dengan alasan wajib
  async tolak(id_peminjaman, id_admin, alasan_penolakan) {
    const borrowing = await borrowingRepository.findById(id_peminjaman);
    if (!borrowing) {
      throw new Error('Data pengajuan peminjaman tidak ditemukan.');
    }
    if (borrowing.status_peminjaman !== 'DIAJUKAN') {
      throw new Error('Hanya pengajuan dengan status DIAJUKAN yang dapat ditolak.');
    }

    return borrowingRepository.update(id_peminjaman, {
      status_peminjaman: 'DITOLAK',
      alasan_penolakan,
      id_admin: Number(id_admin),
    });
  },

  // Alur SD-03 & AD-07: Petugas mencatat penyerahan kunci secara atomik & bersyarat
  async catatPenyerahan(id_peminjaman, id_admin) {
    const borrowing = await borrowingRepository.findById(id_peminjaman);
    if (!borrowing) {
      throw new Error('Data peminjaman tidak ditemukan.');
    }
    if (borrowing.status_peminjaman !== 'DISETUJUI') {
      throw new Error('Penyerahan hanya dapat dilakukan untuk pengajuan berstatus DISETUJUI.');
    }

    return borrowingRepository.executeHandoverTransaction({
      id_peminjaman: borrowing.id_peminjaman,
      id_ruangan: borrowing.id_ruangan,
      id_admin,
      waktu_penyerahan: new Date(),
    });
  },

  // Alur SD-04 & AD-08: Petugas mencatat pengembalian kunci & memperbarui status kunci
  async catatPengembalian({ id_peminjaman, id_admin, kondisi_kunci, catatan_pengembalian }) {
    const borrowing = await borrowingRepository.findById(id_peminjaman);
    if (!borrowing) {
      throw new Error('Data peminjaman tidak ditemukan.');
    }
    if (borrowing.status_peminjaman !== 'DIPINJAM') {
      throw new Error('Pengembalian hanya dapat diproses untuk kunci yang berstatus DIPINJAM.');
    }

    const waktuAktual = new Date();
    const keterlambatan_menit = this.hitungKeterlambatan(
      borrowing.rencana_pengembalian,
      waktuAktual
    );

    // Aturan Bisnis: Kondisi BAIK -> TERSEDIA; RUSAK / HILANG -> TIDAK_TERSEDIA
    const status_ruangan_baru = kondisi_kunci === 'BAIK' ? 'TERSEDIA' : 'TIDAK_TERSEDIA';

    return borrowingRepository.executeReturnTransaction({
      id_peminjaman: borrowing.id_peminjaman,
      id_ruangan: borrowing.id_ruangan,
      id_admin,
      waktu_pengembalian: waktuAktual,
      kondisi_kunci,
      keterlambatan_menit,
      catatan_pengembalian,
      status_ruangan_baru,
    });
  },
};
