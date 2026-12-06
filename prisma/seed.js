const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Memulai seeding basis data Sistem Peminjaman Kunci Ruangan Kampus UNKRISWINA Sumba...');

  const hashedPassword = await bcrypt.hash('123456', 10);

  // 1. Seed Pengguna (Mahasiswa & Dosen)
  const umbu = await prisma.pengguna.upsert({
    where: { username: 'umbu.mhs' },
    update: {},
    create: {
      nama: 'Umbu Rambu Konda',
      email: 'umbu.2124008@unkriswina.ac.id',
      username: 'umbu.mhs',
      password: hashedPassword,
      no_hp: '081234567801',
      peran: 'MAHASISWA',
    },
  });

  const rambu = await prisma.pengguna.upsert({
    where: { username: 'rambu.mhs' },
    update: {},
    create: {
      nama: 'Rambu Kareri Hara',
      email: 'rambu.2124015@unkriswina.ac.id',
      username: 'rambu.mhs',
      password: hashedPassword,
      no_hp: '081234567802',
      peran: 'MAHASISWA',
    },
  });

  const yulius = await prisma.pengguna.upsert({
    where: { username: 'yulius.dosen' },
    update: {},
    create: {
      nama: 'Yulius Ndapa Deda, S.Kom., M.Kom.',
      email: 'yulius.deda@unkriswina.ac.id',
      username: 'yulius.dosen',
      password: hashedPassword,
      no_hp: '081339112233',
      peran: 'DOSEN',
    },
  });

  const maria = await prisma.pengguna.upsert({
    where: { username: 'maria.dosen' },
    update: {},
    create: {
      nama: 'Maria Kurniati, S.T., M.T.',
      email: 'maria.kurniati@unkriswina.ac.id',
      username: 'maria.dosen',
      password: hashedPassword,
      no_hp: '081339445566',
      peran: 'DOSEN',
    },
  });

  // 2. Seed Admin / Petugas Security
  const lukas = await prisma.admin.upsert({
    where: { username: 'lukas.admin' },
    update: {},
    create: {
      nama: 'Lukas Ndilu (Petugas Security Shift Pagi)',
      email: 'lukas.security@unkriswina.ac.id',
      username: 'lukas.admin',
      password: hashedPassword,
    },
  });

  const petrus = await prisma.admin.upsert({
    where: { username: 'petrus.admin' },
    update: {},
    create: {
      nama: 'Petrus Wadu (Petugas Security Shift Siang)',
      email: 'petrus.security@unkriswina.ac.id',
      username: 'petrus.admin',
      password: hashedPassword,
    },
  });

  // 3. Seed Kunci & Ruangan Kampus
  const ruanganData = [
    {
      kode_ruangan: 'LAB-TI-01',
      nama_ruangan: 'Laboratorium Rekayasa Perangkat Lunak',
      gedung: 'Gedung Fakultas Sains & Teknologi Lt. 2',
      status_ruangan: 'TERSEDIA',
      keterangan: 'Kapasitas 40 unit PC, proyektor LCD, AC sentral, papan tulis kaca.',
    },
    {
      kode_ruangan: 'LAB-TI-02',
      nama_ruangan: 'Laboratorium Jaringan Komputer & IoT',
      gedung: 'Gedung Fakultas Sains & Teknologi Lt. 2',
      status_ruangan: 'DIPINJAM',
      keterangan: 'Kapasitas 35 mahasiswa, rak router/switch Cisco, perangkat mikro-kontroler.',
    },
    {
      kode_ruangan: 'R-KL-101',
      nama_ruangan: 'Ruang Kuliah 101',
      gedung: 'Gedung Perkuliahan Utama Lt. 1',
      status_ruangan: 'TERSEDIA',
      keterangan: 'Kapasitas 50 kursi kuliah, proyektor gantung, sound system standar.',
    },
    {
      kode_ruangan: 'R-KL-102',
      nama_ruangan: 'Ruang Kuliah 102',
      gedung: 'Gedung Perkuliahan Utama Lt. 1',
      status_ruangan: 'TERSEDIA',
      keterangan: 'Kapasitas 50 kursi kuliah, layar proyektor manual, papan tulis.',
    },
    {
      kode_ruangan: 'AULA-UTAMA',
      nama_ruangan: 'Aula Utama UNKRISWINA',
      gedung: 'Gedung Rektorat & Aula Lt. 1',
      status_ruangan: 'TERSEDIA',
      keterangan: 'Kapasitas 300 orang, panggung seminar, tata suara lengkap, ruang VIP.',
    },
    {
      kode_ruangan: 'R-SEM-201',
      nama_ruangan: 'Ruang Seminar & Sidang Skripsi',
      gedung: 'Gedung Rektorat & Aula Lt. 2',
      status_ruangan: 'TIDAK_TERSEDIA',
      keterangan: 'Dalam pemeliharaan rutin AC dan perangkat audio visual.',
    },
  ];

  const rooms = {};
  for (const r of ruanganData) {
    rooms[r.kode_ruangan] = await prisma.kunciRuangan.upsert({
      where: { kode_ruangan: r.kode_ruangan },
      update: {
        nama_ruangan: r.nama_ruangan,
        gedung: r.gedung,
        status_ruangan: r.status_ruangan,
        keterangan: r.keterangan,
      },
      create: r,
    });
  }

  // 4. Seed Contoh Transaksi Peminjaman (Seluruh 5 Status: DIAJUKAN, DISETUJUI, DITOLAK, DIPINJAM, DIKEMBALIKAN)
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 0, 0);
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 16, 0, 0);
  const yesterdayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 9, 0, 0);
  const yesterdayPlanEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12, 0, 0);
  const yesterdayActualEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1, 12, 25, 0); // terlambat 25 menit

  await prisma.peminjaman.upsert({
    where: { kode_peminjaman: 'PJM-2026-001' },
    update: {},
    create: {
      kode_peminjaman: 'PJM-2026-001',
      id_pengguna: rambu.id_pengguna,
      id_ruangan: rooms['R-KL-101'].id_ruangan,
      id_admin: lukas.id_admin,
      tanggal_peminjaman: yesterdayStart,
      waktu_peminjaman: '09:00',
      rencana_pengembalian: yesterdayPlanEnd,
      waktu_penyerahan: yesterdayStart,
      waktu_pengembalian: yesterdayActualEnd,
      tujuan_peminjaman: 'Rapat Koordinasi Panitia Pekan Kreativitas Mahasiswa Teknik Informatika',
      status_peminjaman: 'DIKEMBALIKAN',
      kondisi_kunci: 'BAIK',
      keterlambatan_menit: 25,
      catatan_pengembalian: 'Kunci dikembalikan lengkap beserta gantungan nomor ruang.',
    },
  });

  await prisma.peminjaman.upsert({
    where: { kode_peminjaman: 'PJM-2026-002' },
    update: {},
    create: {
      kode_peminjaman: 'PJM-2026-002',
      id_pengguna: yulius.id_pengguna,
      id_ruangan: rooms['LAB-TI-02'].id_ruangan,
      id_admin: lukas.id_admin,
      tanggal_peminjaman: todayStart,
      waktu_peminjaman: '08:00',
      rencana_pengembalian: todayEnd,
      waktu_penyerahan: todayStart,
      tujuan_peminjaman: 'Praktikum Mata Kuliah Jaringan Komputer & Keamanan Sistem Kelas A',
      status_peminjaman: 'DIPINJAM',
    },
  });

  await prisma.peminjaman.upsert({
    where: { kode_peminjaman: 'PJM-2026-003' },
    update: {},
    create: {
      kode_peminjaman: 'PJM-2026-003',
      id_pengguna: maria.id_pengguna,
      id_ruangan: rooms['AULA-UTAMA'].id_ruangan,
      id_admin: petrus.id_admin,
      tanggal_peminjaman: todayStart,
      waktu_peminjaman: '13:00',
      rencana_pengembalian: todayEnd,
      tujuan_peminjaman: 'Kuliah Umum & Sosialisasi Program Merdeka Belajar Kampus Merdeka',
      status_peminjaman: 'DISETUJUI',
    },
  });

  await prisma.peminjaman.upsert({
    where: { kode_peminjaman: 'PJM-2026-004' },
    update: {},
    create: {
      kode_peminjaman: 'PJM-2026-004',
      id_pengguna: umbu.id_pengguna,
      id_ruangan: rooms['LAB-TI-01'].id_ruangan,
      id_admin: null,
      tanggal_peminjaman: todayStart,
      waktu_peminjaman: '14:00',
      rencana_pengembalian: todayEnd,
      tujuan_peminjaman: 'Latihan Persiapan Lomba Pemrograman Kompetitif Himpunan Mahasiswa',
      status_peminjaman: 'DIAJUKAN',
    },
  });

  await prisma.peminjaman.upsert({
    where: { kode_peminjaman: 'PJM-2026-005' },
    update: {},
    create: {
      kode_peminjaman: 'PJM-2026-005',
      id_pengguna: rambu.id_pengguna,
      id_ruangan: rooms['R-SEM-201'].id_ruangan,
      id_admin: lukas.id_admin,
      tanggal_peminjaman: yesterdayStart,
      waktu_peminjaman: '10:00',
      rencana_pengembalian: yesterdayPlanEnd,
      tujuan_peminjaman: 'Simulasi Presentasi Proposal Tugas Akhir',
      status_peminjaman: 'DITOLAK',
      alasan_penolakan: 'Ruang Seminar 201 sedang dalam jadwal pemeliharaan perangkat AC dan audio.',
    },
  });

  console.log('Seeding selesai! Password default semua akun demo adalah: 123456');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
