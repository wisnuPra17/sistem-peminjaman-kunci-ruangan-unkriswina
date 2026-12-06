-- CreateTable
CREATE TABLE `pengguna` (
    `id_pengguna` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(120) NOT NULL,
    `email` VARCHAR(120) NOT NULL,
    `username` VARCHAR(60) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `no_hp` VARCHAR(25) NOT NULL,
    `peran` ENUM('MAHASISWA', 'DOSEN') NOT NULL DEFAULT 'MAHASISWA',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `pengguna_email_key`(`email`),
    UNIQUE INDEX `pengguna_username_key`(`username`),
    PRIMARY KEY (`id_pengguna`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admin` (
    `id_admin` INTEGER NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(120) NOT NULL,
    `email` VARCHAR(120) NOT NULL,
    `username` VARCHAR(60) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `admin_email_key`(`email`),
    UNIQUE INDEX `admin_username_key`(`username`),
    PRIMARY KEY (`id_admin`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kunci_ruangan` (
    `id_ruangan` INTEGER NOT NULL AUTO_INCREMENT,
    `kode_ruangan` VARCHAR(30) NOT NULL,
    `nama_ruangan` VARCHAR(120) NOT NULL,
    `gedung` VARCHAR(100) NOT NULL,
    `status_ruangan` ENUM('TERSEDIA', 'DIPINJAM', 'TIDAK_TERSEDIA') NOT NULL DEFAULT 'TERSEDIA',
    `keterangan` TEXT NOT NULL,

    UNIQUE INDEX `kunci_ruangan_kode_ruangan_key`(`kode_ruangan`),
    PRIMARY KEY (`id_ruangan`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `peminjaman` (
    `id_peminjaman` INTEGER NOT NULL AUTO_INCREMENT,
    `kode_peminjaman` VARCHAR(30) NOT NULL,
    `id_pengguna` INTEGER NOT NULL,
    `id_ruangan` INTEGER NOT NULL,
    `id_admin` INTEGER NULL,
    `tanggal_peminjaman` DATETIME(3) NOT NULL,
    `waktu_peminjaman` VARCHAR(10) NOT NULL,
    `rencana_pengembalian` DATETIME(3) NOT NULL,
    `waktu_penyerahan` DATETIME(3) NULL,
    `waktu_pengembalian` DATETIME(3) NULL,
    `tujuan_peminjaman` TEXT NOT NULL,
    `status_peminjaman` ENUM('DIAJUKAN', 'DISETUJUI', 'DITOLAK', 'DIPINJAM', 'DIKEMBALIKAN') NOT NULL DEFAULT 'DIAJUKAN',
    `alasan_penolakan` TEXT NULL,
    `kondisi_kunci` ENUM('BAIK', 'RUSAK', 'HILANG') NULL,
    `keterlambatan_menit` INTEGER NOT NULL DEFAULT 0,
    `catatan_pengembalian` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `peminjaman_kode_peminjaman_key`(`kode_peminjaman`),
    INDEX `peminjaman_id_pengguna_idx`(`id_pengguna`),
    INDEX `peminjaman_id_ruangan_idx`(`id_ruangan`),
    INDEX `peminjaman_id_admin_idx`(`id_admin`),
    INDEX `peminjaman_status_peminjaman_idx`(`status_peminjaman`),
    PRIMARY KEY (`id_peminjaman`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `peminjaman` ADD CONSTRAINT `peminjaman_id_pengguna_fkey` FOREIGN KEY (`id_pengguna`) REFERENCES `pengguna`(`id_pengguna`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `peminjaman` ADD CONSTRAINT `peminjaman_id_ruangan_fkey` FOREIGN KEY (`id_ruangan`) REFERENCES `kunci_ruangan`(`id_ruangan`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `peminjaman` ADD CONSTRAINT `peminjaman_id_admin_fkey` FOREIGN KEY (`id_admin`) REFERENCES `admin`(`id_admin`) ON DELETE SET NULL ON UPDATE CASCADE;
