'use client';

import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';
import { formatTanggal, formatTanggalWaktu, formatKeterlambatan } from '@/lib/utils';

export default function AdminHistoryClient({ items }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        item.kode_peminjaman.toLowerCase().includes(search.toLowerCase()) ||
        item.pengguna.nama.toLowerCase().includes(search.toLowerCase()) ||
        item.ruangan.kode_ruangan.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || item.status_peminjaman === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [items, search, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. peminjaman, nama peminjam, atau kode ruangan..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white"
        >
          <option value="ALL">Semua Status Transaksi</option>
          <option value="DIAJUKAN">Diajukan</option>
          <option value="DISETUJUI">Disetujui</option>
          <option value="DITOLAK">Ditolak</option>
          <option value="DIPINJAM">Dipinjam</option>
          <option value="DIKEMBALIKAN">Dikembalikan</option>
        </select>
      </div>

      <div className="bg-white rounded-card border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
                <th className="py-3.5 px-4">No. Peminjaman</th>
                <th className="py-3.5 px-4">Peminjam</th>
                <th className="py-3.5 px-4">Ruangan</th>
                <th className="py-3.5 px-4">Penyerahan & Kembali</th>
                <th className="py-3.5 px-4">Kondisi & Keterlambatan</th>
                <th className="py-3.5 px-4">Petugas (Shift)</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((item) => (
                <tr key={item.id_peminjaman} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-bold text-brand-primary">
                    {item.kode_peminjaman}
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-ink-primary">{item.pengguna.nama}</p>
                    <p className="text-xs text-ink-secondary">{item.tujuan_peminjaman}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-ink-primary">{item.ruangan.kode_ruangan}</p>
                    <p className="text-xs text-ink-secondary">{item.ruangan.nama_ruangan}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    <p className="text-ink-primary">
                      Serah: {formatTanggalWaktu(item.waktu_penyerahan)}
                    </p>
                    <p className="text-ink-secondary">
                      Kembali: {formatTanggalWaktu(item.waktu_pengembalian)}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-xs space-y-1">
                    {item.kondisi_kunci ? <StatusBadge status={item.kondisi_kunci} /> : <span>-</span>}
                    {item.status_peminjaman === 'DIKEMBALIKAN' && (
                      <p
                        className={`font-medium ${
                          item.keterlambatan_menit > 0 ? 'text-red-600' : 'text-green-600'
                        }`}
                      >
                        {formatKeterlambatan(item.keterlambatan_menit)}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-ink-secondary">
                    {item.admin?.nama || '-'}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={item.status_peminjaman} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
