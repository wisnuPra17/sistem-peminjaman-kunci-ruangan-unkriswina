'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, X } from 'lucide-react';
import { setujuiPengajuanAction, tolakPengajuanAction } from '@/actions/borrowing.actions';
import StatusBadge from '@/components/ui/StatusBadge';
import ToastAlert from '@/components/ui/ToastAlert';
import { formatTanggal, formatTanggalWaktu, labelPeran } from '@/lib/utils';

export default function ApprovalQueueClient({ borrowings }) {
  const router = useRouter();
  const [feedback, setFeedback] = useState(null);
  const [loadingId, setLoadingId] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [alasan, setAlasan] = useState('');

  async function handleApprove(id) {
    setLoadingId(id);
    setFeedback(null);
    const res = await setujuiPengajuanAction(id);
    setLoadingId(null);

    if (!res.success) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }
    setFeedback({ type: 'success', message: res.message });
    router.refresh();
  }

  async function handleRejectSubmit(e) {
    e.preventDefault();
    if (!rejectTarget) return;
    setLoadingId(rejectTarget.id_peminjaman);
    setFeedback(null);

    const res = await tolakPengajuanAction({
      id_peminjaman: rejectTarget.id_peminjaman,
      alasan_penolakan: alasan,
    });

    setLoadingId(null);
    if (!res.success) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }

    setRejectTarget(null);
    setAlasan('');
    setFeedback({ type: 'success', message: res.message });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <ToastAlert feedback={feedback} onClose={() => setFeedback(null)} />

      <div className="bg-white rounded-card border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
                <th className="py-3.5 px-4">No. Peminjaman</th>
                <th className="py-3.5 px-4">Peminjam</th>
                <th className="py-3.5 px-4">Ruangan</th>
                <th className="py-3.5 px-4">Tujuan</th>
                <th className="py-3.5 px-4">Jadwal</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {borrowings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-ink-secondary">
                    Belum ada data pengajuan peminjaman.
                  </td>
                </tr>
              ) : (
                borrowings.map((item) => (
                  <tr key={item.id_peminjaman} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-bold text-brand-primary">
                      {item.kode_peminjaman}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-ink-primary">{item.pengguna.nama}</p>
                      <p className="text-xs text-ink-secondary">
                        {labelPeran(item.pengguna.peran)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-ink-primary">{item.ruangan.kode_ruangan}</p>
                      <p className="text-xs text-ink-secondary">{item.ruangan.nama_ruangan}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-secondary max-w-xs">
                      {item.tujuan_peminjaman}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-primary">
                      <p>
                        {formatTanggal(item.tanggal_peminjaman)} ({item.waktu_peminjaman})
                      </p>
                      <p className="text-ink-secondary">
                        s/d {formatTanggalWaktu(item.rencana_pengembalian)}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={item.status_peminjaman} />
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {item.status_peminjaman === 'DIAJUKAN' ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={loadingId === item.id_peminjaman}
                            onClick={() => handleApprove(item.id_peminjaman)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-xs font-semibold"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Setujui</span>
                          </button>
                          <button
                            type="button"
                            disabled={loadingId === item.id_peminjaman}
                            onClick={() => {
                              setRejectTarget(item);
                              setAlasan('');
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Tolak</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-ink-secondary">
                          {item.admin?.nama ? `Oleh ${item.admin.nama.split(' ')[0]}` : 'Selesai'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Alasan Penolakan */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <h3 className="text-base font-bold text-ink-primary">Tolak Pengajuan Peminjaman</h3>
            <p className="text-xs text-ink-secondary mt-1">
              Pengajuan <strong>{rejectTarget.kode_peminjaman}</strong> oleh{' '}
              <strong>{rejectTarget.pengguna.nama}</strong>. Masukkan alasan penolakan yang jelas:
            </p>
            <form onSubmit={handleRejectSubmit} className="mt-4 space-y-4">
              <textarea
                rows={3}
                required
                value={alasan}
                onChange={(e) => setAlasan(e.target.value)}
                placeholder="Contoh: Ruangan sedang digunakan untuk ujian tengah semester terjadwal."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-red-500/30 focus:border-red-600"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loadingId === rejectTarget.id_peminjaman}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
                >
                  Konfirmasi Penolakan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
