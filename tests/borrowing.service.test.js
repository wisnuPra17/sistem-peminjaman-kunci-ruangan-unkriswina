import { describe, it, expect, vi, beforeEach } from 'vitest';
import { borrowingService } from '@/services/borrowing.service';
import { borrowingRepository } from '@/repositories/borrowing.repository';
import { roomService } from '@/services/room.service';

vi.mock('@/repositories/borrowing.repository', () => ({
  borrowingRepository: {
    findActiveByPengguna: vi.fn(),
    findOverlappingByRuangan: vi.fn(),
    generateNextKode: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
    update: vi.fn(),
    executeHandoverTransaction: vi.fn(),
    executeReturnTransaction: vi.fn(),
  },
}));

vi.mock('@/services/room.service', () => ({
  roomService: {
    cekKetersediaan: vi.fn(),
  },
}));

describe('BorrowingService — Aturan Bisnis SAD Evaluasi 3', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('menghitung keterlambatan 0 menit jika dikembalikan tepat waktu atau lebih awal', () => {
    const rencana = new Date('2026-12-04T12:00:00Z');
    const aktual = new Date('2026-12-04T11:55:00Z');
    expect(borrowingService.hitungKeterlambatan(rencana, aktual)).toBe(0);
  });

  it('menghitung keterlambatan dalam menit secara akurat jika melewati batas rencana pengembalian', () => {
    const rencana = new Date('2026-12-04T12:00:00Z');
    const aktual = new Date('2026-12-04T12:25:00Z');
    expect(borrowingService.hitungKeterlambatan(rencana, aktual)).toBe(25);
  });

  it('menolak pengajuan baru apabila pengguna masih memiliki peminjaman aktif (Aturan Tabel 4.1)', async () => {
    borrowingRepository.findActiveByPengguna.mockResolvedValue({
      kode_peminjaman: 'PJM-2026-002',
      ruangan: { kode_ruangan: 'LAB-TI-02' },
    });

    await expect(
      borrowingService.ajukan({
        id_pengguna: 1,
        id_ruangan: 2,
        tujuan_peminjaman: 'Praktikum',
        tanggal_peminjaman: '2026-12-05',
        waktu_peminjaman: '08:00',
        rencana_tanggal_pengembalian: '2026-12-05',
        rencana_waktu_pengembalian: '10:00',
      })
    ).rejects.toThrow(/masih memiliki pengajuan\/peminjaman aktif/i);
  });

  it('memperbarui status ruangan menjadi TERSEDIA saat kunci dikembalikan dalam kondisi BAIK', async () => {
    borrowingRepository.findById.mockResolvedValue({
      id_peminjaman: 2,
      id_ruangan: 10,
      status_peminjaman: 'DIPINJAM',
      rencana_pengembalian: new Date('2026-12-05T12:00:00Z'),
    });
    borrowingRepository.executeReturnTransaction.mockResolvedValue({
      status_peminjaman: 'DIKEMBALIKAN',
    });

    await borrowingService.catatPengembalian({
      id_peminjaman: 2,
      id_admin: 1,
      kondisi_kunci: 'BAIK',
      catatan_pengembalian: 'Lengkap',
    });

    expect(borrowingRepository.executeReturnTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        status_ruangan_baru: 'TERSEDIA',
        kondisi_kunci: 'BAIK',
      })
    );
  });

  it('memperbarui status ruangan menjadi TIDAK_TERSEDIA saat kunci RUSAK atau HILANG', async () => {
    borrowingRepository.findById.mockResolvedValue({
      id_peminjaman: 2,
      id_ruangan: 10,
      status_peminjaman: 'DIPINJAM',
      rencana_pengembalian: new Date('2026-12-05T12:00:00Z'),
    });
    borrowingRepository.executeReturnTransaction.mockResolvedValue({
      status_peminjaman: 'DIKEMBALIKAN',
    });

    await borrowingService.catatPengembalian({
      id_peminjaman: 2,
      id_admin: 1,
      kondisi_kunci: 'RUSAK',
      catatan_pengembalian: 'Anak kunci patah',
    });

    expect(borrowingRepository.executeReturnTransaction).toHaveBeenCalledWith(
      expect.objectContaining({
        status_ruangan_baru: 'TIDAK_TERSEDIA',
        kondisi_kunci: 'RUSAK',
      })
    );
  });
});
