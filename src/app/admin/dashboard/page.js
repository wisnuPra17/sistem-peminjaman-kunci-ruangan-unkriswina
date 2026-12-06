import Link from 'next/link';
import {
  Users,
  DoorOpen,
  CheckCircle2,
  KeyRound,
  Clock,
  Activity,
  ArrowRight,
} from 'lucide-react';
import { auth } from '@/auth';
import { reportService } from '@/services/report.service';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatTanggal } from '@/lib/utils';

export default async function AdminDashboardPage() {
  const session = await auth();
  const { stats, pengajuanTerbaru, peminjamanAktif, pengembalianTerbaru } =
    await reportService.getAdminDashboardSummary();

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-card border border-slate-200/80 p-6 shadow-soft">
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-light text-brand-primary">
          Panel Administrasi Security / Petugas
        </span>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary mt-2">
          Dashboard Petugas — {session.user.nama}
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Ringkasan operasional peminjaman, penyerahan, dan ketersediaan kunci ruangan UNKRISWINA
          Sumba.
        </p>
      </div>

      {/* 6 Statistik Utama Sesuai Spesifikasi Admin Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          title="Total Pengguna Sistem"
          value={stats.totalUsers}
          subtitle="Mahasiswa, Dosen & Petugas"
          icon={Users}
          accent="purple"
        />
        <StatCard
          title="Total Ruangan / Kunci"
          value={stats.totalRooms}
          subtitle="Inventaris kunci terdaftar"
          icon={DoorOpen}
          accent="purple"
        />
        <StatCard
          title="Kunci Tersedia"
          value={stats.roomsTersedia}
          subtitle="Siap dipinjam"
          icon={CheckCircle2}
          accent="green"
        />
        <StatCard
          title="Kunci Sedang Dipinjam"
          value={stats.roomsDipinjam}
          subtitle="Sedang digunakan peminjam"
          icon={KeyRound}
          accent="amber"
        />
        <StatCard
          title="Menunggu Persetujuan"
          value={stats.menungguPersetujuan}
          subtitle="Pengajuan baru (Diajukan)"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Transaksi Aktif"
          value={stats.transaksiAktif}
          subtitle="Disetujui & sedang dipinjam"
          icon={Activity}
          accent="purple"
        />
      </div>

      {/* Ringkasan Aktivitas Operasional */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Pengajuan Terbaru */}
        <div className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-ink-primary">Pengajuan Menunggu</h2>
            <Link
              href="/admin/pengajuan"
              className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Proses</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {pengajuanTerbaru.length === 0 ? (
            <p className="text-xs text-ink-secondary py-4 text-center">Tidak ada pengajuan baru.</p>
          ) : (
            <div className="space-y-2.5">
              {pengajuanTerbaru.map((item) => (
                <div key={item.id_peminjaman} className="p-3 rounded-xl bg-slate-50 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-brand-primary">{item.kode_peminjaman}</span>
                    <StatusBadge status={item.status_peminjaman} />
                  </div>
                  <p className="font-semibold text-ink-primary mt-1">{item.pengguna.nama}</p>
                  <p className="text-ink-secondary">{item.ruangan.kode_ruangan}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Peminjaman Aktif */}
        <div className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-ink-primary">Peminjaman Berlangsung</h2>
            <Link
              href="/admin/pengembalian"
              className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Terima Kembali</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {peminjamanAktif.length === 0 ? (
            <p className="text-xs text-ink-secondary py-4 text-center">
              Tidak ada kunci sedang dipinjam.
            </p>
          ) : (
            <div className="space-y-2.5">
              {peminjamanAktif.map((item) => (
                <div key={item.id_peminjaman} className="p-3 rounded-xl bg-slate-50 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-brand-primary">{item.ruangan.kode_ruangan}</span>
                    <StatusBadge status={item.status_peminjaman} />
                  </div>
                  <p className="font-semibold text-ink-primary mt-1">{item.pengguna.nama}</p>
                  <p className="text-ink-secondary">{formatTanggal(item.tanggal_peminjaman)}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pengembalian Terbaru */}
        <div className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold text-ink-primary">Pengembalian Terbaru</h2>
            <Link
              href="/admin/riwayat"
              className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Riwayat</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {pengembalianTerbaru.length === 0 ? (
            <p className="text-xs text-ink-secondary py-4 text-center">
              Belum ada pengembalian tercatat.
            </p>
          ) : (
            <div className="space-y-2.5">
              {pengembalianTerbaru.map((item) => (
                <div key={item.id_peminjaman} className="p-3 rounded-xl bg-slate-50 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-brand-primary">{item.kode_peminjaman}</span>
                    <StatusBadge status={item.status_peminjaman} />
                  </div>
                  <p className="font-semibold text-ink-primary mt-1">
                    {item.ruangan.kode_ruangan} — {item.pengguna.nama}
                  </p>
                  <p className="text-ink-secondary">Kondisi: {item.kondisi_kunci}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
