import { redirect } from "next/navigation";
import Link from 'next/link';
import {
  FilePlus2,
  ClipboardList,
  Clock,
  KeyRound,
  CheckCircle2,
  DoorOpen,
  ArrowRight,
} from 'lucide-react';
import { auth } from '@/auth';
import { reportService } from '@/services/report.service';
import StatCard from '@/components/ui/StatCard';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatTanggal, labelPeran } from '@/lib/utils';

export const dynamic = "force-dynamic";
export default async function PenggunaDashboardPage() {
  const session = await auth();
  const userId = Number(session?.user?.numericId ?? session?.user?.id);

  if (!session?.user || !Number.isInteger(userId) || userId <= 0) {
    redirect("/login");
  }

  const { stats, ruanganTersedia, aktivitasTerbaru } =
    await reportService.getPenggunaDashboardSummary(userId);

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div className="bg-white rounded-card border border-slate-200/80 p-6 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-light text-brand-primary">
            {labelPeran(session.user.peran)}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold text-ink-primary mt-2">
            Selamat Datang, {session.user.nama}
          </h1>
          <p className="text-sm text-ink-secondary mt-1">
            Kelola pengajuan peminjaman kunci ruang kelas maupun laboratorium kampus secara digital.
          </p>
        </div>
        <Link
          href="/peminjaman/ajukan"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-sm font-semibold shadow-sm shrink-0 transition-colors"
        >
          <FilePlus2 className="w-4 h-4" />
          <span>Ajukan Peminjaman</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Pengajuan"
          value={stats.total}
          subtitle="Seluruh riwayat Anda"
          icon={ClipboardList}
          accent="purple"
        />
        <StatCard
          title="Status Diajukan"
          value={stats.diajukan}
          subtitle="Menunggu verifikasi petugas"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Sedang Dipinjam"
          value={stats.dipinjam}
          subtitle="Kunci aktif di tangan Anda"
          icon={KeyRound}
          accent="amber"
        />
        <StatCard
          title="Telah Dikembalikan"
          value={stats.dikembalikan}
          subtitle="Transaksi selesai"
          icon={CheckCircle2}
          accent="green"
        />
      </div>

      {/* Dua Kolom: Ruangan Tersedia & Aktivitas Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink-primary">Kunci & Ruangan Tersedia</h2>
            <Link
              href="/ruangan"
              className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Lihat Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {ruanganTersedia.slice(0, 4).map((r) => (
              <div
                key={r.id_ruangan}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2 rounded-lg bg-brand-light text-brand-primary shrink-0">
                    <DoorOpen className="w-4 h-4" />
                  </div>
                  <div className="truncate">
                    <p className="text-sm font-bold text-ink-primary truncate">
                      {r.kode_ruangan} — {r.nama_ruangan}
                    </p>
                    <p className="text-xs text-ink-secondary truncate">{r.gedung}</p>
                  </div>
                </div>
                <StatusBadge status={r.status_ruangan} />
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-ink-primary">Aktivitas Peminjaman Terbaru</h2>
            <Link
              href="/peminjaman/status"
              className="text-xs font-semibold text-brand-primary hover:underline inline-flex items-center gap-1"
            >
              <span>Pantau Status</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {aktivitasTerbaru.length === 0 ? (
            <p className="text-sm text-ink-secondary py-6 text-center">
              Belum ada aktivitas peminjaman tercatat.
            </p>
          ) : (
            <div className="space-y-3">
              {aktivitasTerbaru.map((item) => (
                <div
                  key={item.id_peminjaman}
                  className="p-3.5 rounded-xl border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-brand-primary">{item.kode_peminjaman}</p>
                    <p className="text-sm font-semibold text-ink-primary truncate">
                      {item.ruangan.kode_ruangan} — {item.ruangan.nama_ruangan}
                    </p>
                    <p className="text-xs text-ink-secondary">
                      {formatTanggal(item.tanggal_peminjaman)} ({item.waktu_peminjaman})
                    </p>
                  </div>
                  <StatusBadge status={item.status_peminjaman} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
