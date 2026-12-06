'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Undo2, Search, Clock } from 'lucide-react';
import { kembalikanKunciAction } from '@/actions/borrowing.actions';
import StatusBadge from '@/components/ui/StatusBadge';
import ToastAlert from '@/components/ui/ToastAlert';
import { formatTanggalWaktu, formatKeterlambatan } from '@/lib/utils';

export default function ReturnClient({ activeList }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [kondisiMap, setKondisiMap] = useState({});
  const [catatanMap, setCatatanMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const filtered = activeList.filter(
    (b) =>
      b.kode_peminjaman.toLowerCase().includes(search.toLowerCase()) ||
      b.pengguna.nama.toLowerCase().includes(search.toLowerCase()) ||
      b.ruangan.kode_ruangan.toLowerCase().includes(search.toLowerCase())
  );

  function estimateDelayMinutes(rencanaPengembalian) {
    const diff = Date.now() - new Date(rencanaPengembalian).getTime();
    return diff > 0 ? Math.ceil(diff / 60000) : 0;
  }

  async function handleReturn(item) {
    const kondisi = kondisiMap[item.id_peminjaman] || 'BAIK';
    const catatan = catatanMap[item.id_peminjaman] || '';

    setLoadingId(item.id_peminjaman);
    setFeedback(null);

    const res = await kembalikanKunciAction({
      id_peminjaman: item.id_peminjaman,
      kondisi_kunci: kondisi,
      catatan_pengembalian: catatan,
    });

    setLoadingId(null);
    if (!res.success) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }

    setFeedback({ type: 'success', message: res.message });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <ToastAlert feedback={feedback} onClose={() => setFeedback(null)} />

      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nomor peminjaman, nama peminjam, atau kode ruang..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-card border border-slate-200 p-10 text-center text-sm text-ink-secondary">
          Tidak ada kunci ruangan yang sedang dipinjam saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => {
            const delayMin = estimateDelayMinutes(item.rencana_pengembalian);
            const selectedKondisi = kondisiMap[item.id_peminjaman] || 'BAIK';

            return (
              <div
                key={item.id_peminjaman}
                className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-brand-primary bg-brand-light px-2.5 py-1 rounded-lg">
                      {item.kode_peminjaman}
                    </span>
                    <StatusBadge status={item.status_peminjaman} />
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-ink-primary">
                      {item.ruangan.kode_ruangan} — {item.ruangan.nama_ruangan}
                    </h3>
                    <p className="text-xs text-ink-secondary mt-0.5">
                      Peminjam: <strong>{item.pengguna.nama}</strong>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Waktu Penyerahan:</span>
                      <span className="font-medium text-ink-primary">
                        {formatTanggalWaktu(item.waktu_penyerahan)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Batas Rencana Kembali:</span>
                      <span className="font-medium text-ink-primary">
                        {formatTanggalWaktu(item.rencana_pengembalian)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-1 border-t border-slate-200/70">
                      <span className="text-ink-secondary flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Status Waktu:
                      </span>
                      <span
                        className={`font-bold ${
                          delayMin > 0 ? 'text-red-600' : 'text-green-600'
                        }`}
                      >
                        {formatKeterlambatan(delayMin)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div>
                      <label className="block text-xs font-semibold text-ink-primary mb-1">
                        Kondisi Kunci Saat Dikembalikan
                      </label>
                      <select
                        value={selectedKondisi}
                        onChange={(e) =>
                          setKondisiMap((prev) => ({
                            ...prev,
                            [item.id_peminjaman]: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-medium"
                      >
                        <option value="BAIK">Baik (Status Ruangan → Tersedia)</option>
                        <option value="RUSAK">Rusak (Status Ruangan → Tidak Tersedia)</option>
                        <option value="HILANG">Hilang (Status Ruangan → Tidak Tersedia)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-ink-primary mb-1">
                        Catatan Pengembalian (Opsional)
                      </label>
                      <input
                        type="text"
                        value={catatanMap[item.id_peminjaman] || ''}
                        onChange={(e) =>
                          setCatatanMap((prev) => ({
                            ...prev,
                            [item.id_peminjaman]: e.target.value,
                          }))
                        }
                        placeholder="Catatan kondisi kunci atau ruangan..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={loadingId === item.id_peminjaman}
                  onClick={() => handleReturn(item)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                >
                  <Undo2 className="w-4 h-4" />
                  <span>
                    {loadingId === item.id_peminjaman
                      ? 'Menyimpan Pengembalian...'
                      : 'Konfirmasi Pengembalian Kunci'}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
