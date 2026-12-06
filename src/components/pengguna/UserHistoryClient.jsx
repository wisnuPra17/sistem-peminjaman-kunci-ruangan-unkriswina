'use client';

import { useState, useMemo } from 'react';
import { Search, Eye, X, AlertTriangle } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatTanggal, formatTanggalWaktu, formatKeterlambatan } from '@/lib/utils';

export default function UserHistoryClient({ items }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [detailItem, setDetailItem] = useState(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        item.kode_peminjaman.toLowerCase().includes(search.toLowerCase()) ||
        item.ruangan.nama_ruangan.toLowerCase().includes(search.toLowerCase()) ||
        item.ruangan.kode_ruangan.toLowerCase().includes(search.toLowerCase()) ||
        item.tujuan_peminjaman.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || item.status_peminjaman === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [items, search, statusFilter]);

  return (
    <div className="space-y-5">
      {/* Filter Controls */}
      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor peminjaman, ruangan, atau tujuan..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
        >
          <option value="ALL">Semua Status</option>
          <option value="DIAJUKAN">Diajukan</option>
          <option value="DISETUJUI">Disetujui</option>
          <option value="DITOLAK">Ditolak</option>
          <option value="DIPINJAM">Dipinjam</option>
          <option value="DIKEMBALIKAN">Dikembalikan</option>
        </select>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-card border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
                <th className="py-3.5 px-4">No. Peminjaman</th>
                <th className="py-3.5 px-4">Ruangan</th>
                <th className="py-3.5 px-4">Tujuan</th>
                <th className="py-3.5 px-4">Waktu Pinjam</th>
                <th className="py-3.5 px-4">Rencana Kembali</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-secondary">
                    Belum ada data peminjaman yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id_peminjaman} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-brand-primary">
                      {item.kode_peminjaman}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-ink-primary">{item.ruangan.kode_ruangan}</p>
                      <p className="text-xs text-ink-secondary">{item.ruangan.nama_ruangan}</p>
                    </td>
                    <td className="py-3.5 px-4 max-w-xs truncate text-ink-secondary">
                      {item.tujuan_peminjaman}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-primary">
                      {formatTanggal(item.tanggal_peminjaman)} ({item.waktu_peminjaman})
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-primary">
                      {formatTanggalWaktu(item.rencana_pengembalian)}
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status_peminjaman} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setDetailItem(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-ink-primary hover:bg-slate-100"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Card List */}
      <div className="md:hidden space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id_peminjaman}
            className="bg-white rounded-card border border-slate-200 p-4 shadow-soft space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-brand-primary">{item.kode_peminjaman}</span>
              <StatusBadge status={item.status_peminjaman} />
            </div>
            <p className="text-sm font-bold text-ink-primary">
              {item.ruangan.kode_ruangan} — {item.ruangan.nama_ruangan}
            </p>
            <p className="text-xs text-ink-secondary line-clamp-2">{item.tujuan_peminjaman}</p>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-ink-secondary">{formatTanggal(item.tanggal_peminjaman)}</span>
              <button
                type="button"
                onClick={() => setDetailItem(item)}
                className="font-semibold text-brand-primary"
              >
                Lihat Detail →
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Detail Transaksi */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-bold text-brand-primary">{detailItem.kode_peminjaman}</p>
                <h4 className="text-base font-bold text-ink-primary">
                  Detail Transaksi Peminjaman
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailItem.status_peminjaman === 'DITOLAK' && detailItem.alasan_penolakan && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Alasan Penolakan Petugas:</p>
                  <p className="mt-0.5">{detailItem.alasan_penolakan}</p>
                </div>
              </div>
            )}

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-ink-secondary">Status Peminjaman</span>
                <StatusBadge status={detailItem.status_peminjaman} />
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-ink-secondary">Ruangan</span>
                <span className="font-semibold text-ink-primary">
                  {detailItem.ruangan.kode_ruangan} — {detailItem.ruangan.nama_ruangan}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-ink-secondary">Jadwal Mulai</span>
                <span className="font-medium text-ink-primary">
                  {formatTanggal(detailItem.tanggal_peminjaman)} ({detailItem.waktu_peminjaman})
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-ink-secondary">Rencana Kembali</span>
                <span className="font-medium text-ink-primary">
                  {formatTanggalWaktu(detailItem.rencana_pengembalian)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-ink-secondary">Waktu Penyerahan Kunci</span>
                <span className="font-medium text-ink-primary">
                  {formatTanggalWaktu(detailItem.waktu_penyerahan)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-ink-secondary">Waktu Pengembalian Aktual</span>
                <span className="font-medium text-ink-primary">
                  {formatTanggalWaktu(detailItem.waktu_pengembalian)}
                </span>
              </div>
              {detailItem.status_peminjaman === 'DIKEMBALIKAN' && (
                <>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-ink-secondary">Kondisi Kunci</span>
                    <StatusBadge status={detailItem.kondisi_kunci} />
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-ink-secondary">Ketepatan Waktu</span>
                    <span className="font-semibold text-ink-primary">
                      {formatKeterlambatan(detailItem.keterlambatan_menit)}
                    </span>
                  </div>
                </>
              )}
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-ink-secondary">Petugas Pemroses</span>
                <span className="font-medium text-ink-primary">
                  {detailItem.admin?.nama || 'Belum diproses petugas'}
                </span>
              </div>
              <div className="pt-1">
                <p className="text-ink-secondary mb-1">Tujuan Peminjaman</p>
                <p className="p-3 rounded-xl bg-slate-50 text-ink-primary">
                  {detailItem.tujuan_peminjaman}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
