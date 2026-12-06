import { prisma } from '@/lib/prisma';

export const penggunaRepository = {
  findByUsername(username) {
    return prisma.pengguna.findUnique({
      where: { username },
    });
  },

  findById(id_pengguna) {
    return prisma.pengguna.findUnique({
      where: { id_pengguna: Number(id_pengguna) },
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        username: true,
        no_hp: true,
        peran: true,
        created_at: true,
      },
    });
  },

  findAll() {
    return prisma.pengguna.findMany({
      orderBy: { id_pengguna: 'asc' },
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        username: true,
        no_hp: true,
        peran: true,
        created_at: true,
      },
    });
  },

  create(data) {
    return prisma.pengguna.create({
      data,
      select: {
        id_pengguna: true,
        nama: true,
        email: true,
        username: true,
        no_hp: true,
        peran: true,
      },
    });
  },

  update(id_pengguna, data) {
    return prisma.pengguna.update({
      where: { id_pengguna: Number(id_pengguna) },
      data,
    });
  },

  delete(id_pengguna) {
    return prisma.pengguna.delete({
      where: { id_pengguna: Number(id_pengguna) },
    });
  },

  count() {
    return prisma.pengguna.count();
  },
};
