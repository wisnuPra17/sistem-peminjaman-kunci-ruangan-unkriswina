import bcrypt from 'bcryptjs';
import { penggunaRepository } from '@/repositories/pengguna.repository';
import { adminRepository } from '@/repositories/admin.repository';

export const authService = {
  // Tabel 4.2 & 5.2: Mencari akun pada tabel pengguna atau tabel admin dan memverifikasi hash password
  async authenticate(username, password) {
    const cleanUsername = username.trim();

    // 1. Cek pada tabel pengguna (Mahasiswa / Dosen)
    const pengguna = await penggunaRepository.findByUsername(cleanUsername);
    if (pengguna) {
      const valid = await bcrypt.compare(password, pengguna.password);
      if (!valid) return null;

      return {
        id: String(pengguna.id_pengguna),
        numericId: pengguna.id_pengguna,
        accountType: 'PENGGUNA',
        peran: pengguna.peran, // MAHASISWA | DOSEN
        nama: pengguna.nama,
        email: pengguna.email,
        username: pengguna.username,
        no_hp: pengguna.no_hp,
      };
    }

    // 2. Cek pada tabel admin (Petugas / Security)
    const admin = await adminRepository.findByUsername(cleanUsername);
    if (admin) {
      const valid = await bcrypt.compare(password, admin.password);
      if (!valid) return null;

      return {
        id: String(admin.id_admin),
        numericId: admin.id_admin,
        accountType: 'ADMIN',
        peran: 'ADMIN',
        nama: admin.nama,
        email: admin.email,
        username: admin.username,
        no_hp: '-',
      };
    }

    return null;
  },

  async getAllAccounts() {
    const [penggunaList, adminList] = await Promise.all([
      penggunaRepository.findAll(),
      adminRepository.findAll(),
    ]);

    const mappedPengguna = penggunaList.map((u) => ({
      uid: `USR-${u.id_pengguna}`,
      numericId: u.id_pengguna,
      accountType: 'PENGGUNA',
      nama: u.nama,
      email: u.email,
      username: u.username,
      no_hp: u.no_hp,
      peran: u.peran,
      created_at: u.created_at,
    }));

    const mappedAdmin = adminList.map((a) => ({
      uid: `ADM-${a.id_admin}`,
      numericId: a.id_admin,
      accountType: 'ADMIN',
      nama: a.nama,
      email: a.email,
      username: a.username,
      no_hp: '-',
      peran: 'ADMIN',
      created_at: a.created_at,
    }));

    return [...mappedAdmin, ...mappedPengguna];
  },

  async createAccount(input) {
    const hashedPassword = await bcrypt.hash(input.password, 10);

    // Pastikan username & email unik lintas kedua tabel
    const [existingPengguna, existingAdmin] = await Promise.all([
      penggunaRepository.findByUsername(input.username),
      adminRepository.findByUsername(input.username),
    ]);
    if (existingPengguna || existingAdmin) {
      throw new Error(`Username "${input.username}" sudah digunakan.`);
    }

    if (input.peran === 'ADMIN') {
      return adminRepository.create({
        nama: input.nama,
        email: input.email,
        username: input.username,
        password: hashedPassword,
      });
    }

    return penggunaRepository.create({
      nama: input.nama,
      email: input.email,
      username: input.username,
      password: hashedPassword,
      no_hp: input.no_hp || '-',
      peran: input.peran,
    });
  },

  async updateAccount(input) {
    const updatePayload = {
      nama: input.nama,
      email: input.email,
      username: input.username,
    };

    if (input.password && input.password.trim().length > 0) {
      updatePayload.password = await bcrypt.hash(input.password, 10);
    }

    if (input.accountType === 'ADMIN') {
      return adminRepository.update(input.id, updatePayload);
    }

    updatePayload.no_hp = input.no_hp || '-';
    if (input.peran && (input.peran === 'MAHASISWA' || input.peran === 'DOSEN')) {
      updatePayload.peran = input.peran;
    }

    return penggunaRepository.update(input.id, updatePayload);
  },

  async deleteAccount(accountType, id, currentAdminId) {
    if (accountType === 'ADMIN' && Number(id) === Number(currentAdminId)) {
      throw new Error('Tidak dapat menghapus akun Petugas/Admin yang sedang aktif login.');
    }

    try {
      if (accountType === 'ADMIN') {
        return await adminRepository.delete(id);
      }
      return await penggunaRepository.delete(id);
    } catch {
      throw new Error(
        'Akun tidak dapat dihapus karena masih memiliki riwayat transaksi peminjaman tercatat.'
      );
    }
  },
};
