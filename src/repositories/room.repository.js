import { prisma } from '@/lib/prisma';

export const roomRepository = {
  findAll() {
    return prisma.kunciRuangan.findMany({
      orderBy: { kode_ruangan: 'asc' },
    });
  },

  findById(id_ruangan) {
    return prisma.kunciRuangan.findUnique({
      where: { id_ruangan: Number(id_ruangan) },
    });
  },

  findByKode(kode_ruangan) {
    return prisma.kunciRuangan.findUnique({
      where: { kode_ruangan },
    });
  },

  create(data) {
    return prisma.kunciRuangan.create({ data });
  },

  update(id_ruangan, data) {
    return prisma.kunciRuangan.update({
      where: { id_ruangan: Number(id_ruangan) },
      data,
    });
  },

  updateStatus(id_ruangan, status_ruangan) {
    return prisma.kunciRuangan.update({
      where: { id_ruangan: Number(id_ruangan) },
      data: { status_ruangan },
    });
  },

  delete(id_ruangan) {
    return prisma.kunciRuangan.delete({
      where: { id_ruangan: Number(id_ruangan) },
    });
  },
};
