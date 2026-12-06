import { roomRepository } from '@/repositories/room.repository';

export const roomService = {
  getAllRooms() {
    return roomRepository.findAll();
  },

  getRoomById(id_ruangan) {
    return roomRepository.findById(id_ruangan);
  },

  async cekKetersediaan(id_ruangan) {
    const room = await roomRepository.findById(id_ruangan);
    if (!room) {
      return { tersedia: false, reason: 'Data ruangan atau kunci tidak ditemukan.' };
    }
    if (room.status_ruangan !== 'TERSEDIA') {
      return {
        tersedia: false,
        reason: `Kunci ruangan ${room.kode_ruangan} saat ini berstatus ${room.status_ruangan.replace('_', ' ')}.`,
      };
    }
    return { tersedia: true, room };
  },

  async tambah(data) {
    const existing = await roomRepository.findByKode(data.kode_ruangan);
    if (existing) {
      throw new Error(`Kode ruangan "${data.kode_ruangan}" sudah terdaftar.`);
    }
    return roomRepository.create(data);
  },

  async ubah(id_ruangan, data) {
    const existing = await roomRepository.findById(id_ruangan);
    if (!existing) {
      throw new Error('Data ruangan tidak ditemukan.');
    }
    return roomRepository.update(id_ruangan, data);
  },

  async ubahStatus(id_ruangan, status_ruangan) {
    const existing = await roomRepository.findById(id_ruangan);
    if (!existing) {
      throw new Error('Data ruangan tidak ditemukan.');
    }
    return roomRepository.updateStatus(id_ruangan, status_ruangan);
  },
};
