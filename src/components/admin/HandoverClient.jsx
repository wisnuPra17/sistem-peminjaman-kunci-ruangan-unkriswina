'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound, ShieldCheck, Search } from 'lucide-react';
import { serahkanKunciAction } from '@/actions/borrowing.actions';
import StatusBadge from '@/components/ui/StatusBadge';
import ToastAlert from '@/components/ui/ToastAlert';
import { formatTanggal, formatTanggalWaktu } from '@/lib/utils';

export default function HandoverClient({ approvedList }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [verifiedMap, setVerifiedMap] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const filtered = approvedList.filter(
    (b) =>
      b.kode_peminjaman.toLowerCase().includes(search.toLowerCase()) ||
      b.pengguna.nama.toLowerCase().includes(search.toLowerCase()) ||
      b.ruangan.kode_ruangan.toLowerCase().includes(search.toLowerCase())
  );

  async function handleHandover(item) {
    setLoadingId(item.id_peminjaman);
    setFeedback(null);

    const res = await serahkanKunciAction({
      id_peminjaman: item.id_peminjaman,
      verifikasi_identitas: !!verifiedMap[item.id_peminjaman],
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
          Tidak ada peminjaman berstatus <strong>Disetujui</strong> yang menunggu penyerahan kunci.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((item) => {
            const isChecked = !!verifiedMap[item.id_peminjaman];
            const roomAvailable = item.ruangan.status_ruangan === 'TERSEDIA';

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
                    <h3 className="text-base font-bold text-ink-primary">{item.pengguna.nama}</h3>
                    <p className="text-xs text-ink-secondary">
                      Username: @{item.pengguna.username} • HP: {item.pengguna.no_hp}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Ruangan / Kunci:</span>
                      <span className="font-bold text-ink-primary">
                        {item.ruangan.kode_ruangan} ({item.ruangan.nama_ruangan})
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Status Fisik Kunci:</span>
                      <StatusBadge status={item.ruangan.status_ruangan} />
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-secondary">Rencana Kembali:</span>
                      <span className="font-medium text-ink-primary">
                        {formatTanggalWaktu(item.rencana_pengembalian)}
                      </span>
                    </div>
                  </div>

                  {/* Checklist Verifikasi Identitas Sesuai SD-03 */}
                  <label className="flex items-start gap-2.5 p-3 rounded-xl bg-brand-surface border border-purple-100 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) =>
                        setVerifiedMap((prev) => ({
                          ...prev,
                          [item.id_peminjaman]: e.target.checked,
                        }))
                      }
                      className="mt-0.5 rounded border-slate-300 text-brand-primary focus:ring-brand-primary"
                    />
                    <span className="text-xs text-ink-primary leading-relaxed">
                      Saya telah memverifikasi kartu identitas kampus (KTM / NIDN) milik{' '}
                      <strong>{item.pengguna.nama}</strong> dan kunci fisik siap diserahkan.
                    </span>
                  </label>
                </div>

                <button
                  type="button"
                  disabled={!isChecked || !roomAvailable || loadingId === item.id_peminjaman}
                  onClick={() => handleHandover(item)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-50 text-white text-xs font-semibold transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>
                    {loadingId === item.id_peminjaman
                      ? 'Mencatat Transaksi...'
                      : 'Konfirmasi Penyerahan Kunci'}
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
