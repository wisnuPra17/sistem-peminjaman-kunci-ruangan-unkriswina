import { prisma } from '@/lib/prisma';

export const adminRepository = {
  findByUsername(username) {
    return prisma.admin.findUnique({
      where: { username },
    });
  },

  findById(id_admin) {
    return prisma.admin.findUnique({
      where: { id_admin: Number(id_admin) },
      select: {
        id_admin: true,
        nama: true,
        email: true,
        username: true,
        created_at: true,
      },
    });
  },

  findAll() {
    return prisma.admin.findMany({
      orderBy: { id_admin: 'asc' },
      select: {
        id_admin: true,
        nama: true,
        email: true,
        username: true,
        created_at: true,
      },
    });
  },

  create(data) {
    return prisma.admin.create({
      data,
      select: {
        id_admin: true,
        nama: true,
        email: true,
        username: true,
      },
    });
  },

  update(id_admin, data) {
    return prisma.admin.update({
      where: { id_admin: Number(id_admin) },
      data,
    });
  },

  delete(id_admin) {
    return prisma.admin.delete({
      where: { id_admin: Number(id_admin) },
    });
  },

  count() {
    return prisma.admin.count();
  },
};
