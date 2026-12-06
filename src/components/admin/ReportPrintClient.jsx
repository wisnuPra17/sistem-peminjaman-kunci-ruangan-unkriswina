'use client';

import { Printer } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatTanggal, formatKeterlambatan } from '@/lib/utils';

export default function ReportPrintClient({ items }) {
  return (
    <div className="space-y-5">
      <div className="flex justify-end print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-sm font-semibold shadow-sm"
        >
          <Printer className="w-4 h-4" />
          <span>Cetak Laporan Transaksi</span>
        </button>
      </div>

      <div className="bg-white rounded-card border border-slate-200/80 p-6 shadow-soft">
        <div className="border-b border-slate-200 pb-4 mb-5">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-primary">
            Universitas Kristen Wira Wacana Sumba
          </p>
          <h2 className="text-lg font-bold text-ink-primary mt-0.5">
            Laporan Rekapitulasi Peminjaman & Pengembalian Kunci Ruangan
          </h2>
          <p className="text-xs text-ink-secondary mt-1">
            Total Transaksi Tercatat: {items.length} transaksi
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-ink-secondary uppercase">
                <th className="py-3 px-3">No. Peminjaman</th>
                <th className="py-3 px-3">Tanggal</th>
                <th className="py-3 px-3">Peminjam</th>
                <th className="py-3 px-3">Ruangan</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3">Kondisi & Keterlambatan</th>
                <th className="py-3 px-3">Petugas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item) => (
                <tr key={item.id_peminjaman}>
                  <td className="py-3 px-3 font-bold text-brand-primary">{item.kode_peminjaman}</td>
                  <td className="py-3 px-3">{formatTanggal(item.tanggal_peminjaman)}</td>
                  <td className="py-3 px-3 font-medium text-ink-primary">{item.pengguna.nama}</td>
                  <td className="py-3 px-3">{item.ruangan.kode_ruangan}</td>
                  <td className="py-3 px-3">
                    <StatusBadge status={item.status_peminjaman} />
                  </td>
                  <td className="py-3 px-3">
                    {item.status_peminjaman === 'DIKEMBALIKAN'
                      ? `${item.kondisi_kunci} (${formatKeterlambatan(item.keterlambatan_menit)})`
                      : '-'}
                  </td>
                  <td className="py-3 px-3 text-ink-secondary">{item.admin?.nama || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
