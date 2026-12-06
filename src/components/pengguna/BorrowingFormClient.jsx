'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ajukanPeminjamanAction } from '@/actions/borrowing.actions';
import StatusBadge from '@/components/ui/StatusBadge';
import ToastAlert from '@/components/ui/ToastAlert';

export default function BorrowingFormClient({ rooms, defaultRoomId }) {
  const router = useRouter();
  const todayStr = new Date().toISOString().split('T')[0];

  const [selectedRoomId, setSelectedRoomId] = useState(
    defaultRoomId ? String(defaultRoomId) : ''
  );
  const [tujuan, setTujuan] = useState('');
  const [tanggalPinjam, setTanggalPinjam] = useState(todayStr);
  const [waktuPinjam, setWaktuPinjam] = useState('08:00');
  const [tanggalKembali, setTanggalKembali] = useState(todayStr);
  const [waktuKembali, setWaktuKembali] = useState('12:00');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const selectedRoom = rooms.find((r) => String(r.id_ruangan) === String(selectedRoomId));
  const canSubmit = selectedRoom && selectedRoom.status_ruangan === 'TERSEDIA' && !loading;

  async function handleSubmit(e) {
    e.preventDefault();
    setFeedback(null);
    setLoading(true);

    const res = await ajukanPeminjamanAction({
      id_ruangan: selectedRoomId,
      tujuan_peminjaman: tujuan,
      tanggal_peminjaman: tanggalPinjam,
      waktu_peminjaman: waktuPinjam,
      rencana_tanggal_pengembalian: tanggalKembali,
      rencana_waktu_pengembalian: waktuKembali,
    });

    setLoading(false);

    if (!res.success) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }

    setFeedback({ type: 'success', message: res.message });
    setTimeout(() => {
      router.push('/peminjaman/status');
      router.refresh();
    }, 1000);
  }

  return (
    <div className="max-w-2xl bg-white rounded-card border border-slate-200/80 p-6 sm:p-8 shadow-soft">
      <ToastAlert feedback={feedback} onClose={() => setFeedback(null)} />

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-semibold text-ink-primary mb-1.5">
            Pilih Ruangan / Kunci <span className="text-red-600">*</span>
          </label>
          <select
            value={selectedRoomId}
            onChange={(e) => setSelectedRoomId(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          >
            <option value="">-- Pilih Ruangan Kampus --</option>
            {rooms.map((r) => (
              <option key={r.id_ruangan} value={r.id_ruangan}>
                {r.kode_ruangan} — {r.nama_ruangan} ({r.status_ruangan.replace('_', ' ')})
              </option>
            ))}
          </select>

          {selectedRoom && (
            <div className="mt-2.5 p-3.5 rounded-xl bg-brand-surface border border-purple-100 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-ink-primary">{selectedRoom.gedung}</p>
                <p className="text-xs text-ink-secondary mt-0.5">{selectedRoom.keterangan}</p>
              </div>
              <StatusBadge status={selectedRoom.status_ruangan} />
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-ink-primary mb-1.5">
            Tujuan Peminjaman <span className="text-red-600">*</span>
          </label>
          <textarea
            rows={3}
            value={tujuan}
            onChange={(e) => setTujuan(e.target.value)}
            placeholder="Contoh: Praktikum Pemrograman Web / Rapat Himpunan Mahasiswa Teknik Informatika"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-ink-primary mb-1.5">
              Tanggal Peminjaman <span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              value={tanggalPinjam}
              onChange={(e) => {
                setTanggalPinjam(e.target.value);
                if (tanggalKembali < e.target.value) setTanggalKembali(e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-primary mb-1.5">
              Waktu Peminjaman <span className="text-red-600">*</span>
            </label>
            <input
              type="time"
              value={waktuPinjam}
              onChange={(e) => setWaktuPinjam(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-ink-primary mb-1.5">
              Rencana Tanggal Pengembalian <span className="text-red-600">*</span>
            </label>
            <input
              type="date"
              value={tanggalKembali}
              min={tanggalPinjam}
              onChange={(e) => setTanggalKembali(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-ink-primary mb-1.5">
              Rencana Waktu Pengembalian <span className="text-red-600">*</span>
            </label>
            <input
              type="time"
              value={waktuKembali}
              onChange={(e) => setWaktuKembali(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>
        </div>

        <div className="pt-3 flex items-center justify-end gap-3">
          <Link
            href="/ruangan"
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-ink-primary hover:bg-slate-50"
          >
            Batal
          </Link>
          <button
            type="submit"
            disabled={!canSubmit}
            className="px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-50 text-white text-sm font-semibold transition-colors"
          >
            {loading ? 'Mengirim Pengajuan...' : 'Ajukan Peminjaman'}
          </button>
        </div>
      </form>
    </div>
  );
}
