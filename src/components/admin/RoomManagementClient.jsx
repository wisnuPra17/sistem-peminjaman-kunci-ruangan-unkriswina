'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Search, X } from 'lucide-react';
import { createRoomAction, updateRoomAction } from '@/actions/room.actions';
import StatusBadge from '@/components/ui/StatusBadge';
import ToastAlert from '@/components/ui/ToastAlert';

export default function RoomManagementClient({ rooms }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    kode_ruangan: '',
    nama_ruangan: '',
    gedung: '',
    status_ruangan: 'TERSEDIA',
    keterangan: '',
  });

  const filtered = rooms.filter(
    (r) =>
      r.kode_ruangan.toLowerCase().includes(search.toLowerCase()) ||
      r.nama_ruangan.toLowerCase().includes(search.toLowerCase()) ||
      r.gedung.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setEditing(null);
    setForm({
      kode_ruangan: '',
      nama_ruangan: '',
      gedung: '',
      status_ruangan: 'TERSEDIA',
      keterangan: '',
    });
    setModalOpen(true);
  }

  function openEdit(room) {
    setEditing(room);
    setForm({
      kode_ruangan: room.kode_ruangan,
      nama_ruangan: room.nama_ruangan,
      gedung: room.gedung,
      status_ruangan: room.status_ruangan,
      keterangan: room.keterangan,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    const res = editing
      ? await updateRoomAction({ id_ruangan: editing.id_ruangan, ...form })
      : await createRoomAction(form);

    setLoading(false);
    if (!res.success) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }

    setModalOpen(false);
    setFeedback({ type: 'success', message: res.message });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      <ToastAlert feedback={feedback} onClose={() => setFeedback(null)} />

      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft flex flex-col sm:flex-row justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode ruangan, nama ruangan, atau gedung..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Ruangan</span>
        </button>
      </div>

      <div className="bg-white rounded-card border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Kode Ruangan</th>
                <th className="py-3.5 px-4">Nama & Gedung</th>
                <th className="py-3.5 px-4">Status Kunci</th>
                <th className="py-3.5 px-4">Keterangan</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((room) => (
                <tr key={room.id_ruangan} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 text-ink-secondary">#{room.id_ruangan}</td>
                  <td className="py-3.5 px-4 font-bold text-brand-primary">{room.kode_ruangan}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-ink-primary">{room.nama_ruangan}</p>
                    <p className="text-xs text-ink-secondary">{room.gedung}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={room.status_ruangan} />
                  </td>
                  <td className="py-3.5 px-4 text-xs text-ink-secondary max-w-xs truncate">
                    {room.keterangan}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openEdit(room)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-ink-primary hover:bg-slate-100"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Ruangan */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-ink-primary">
                {editing ? 'Ubah Data Ruangan & Kunci' : 'Tambah Ruangan & Kunci Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-primary mb-1">Kode Ruangan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: LAB-TI-03"
                    value={form.kode_ruangan}
                    onChange={(e) => setForm({ ...form, kode_ruangan: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-primary mb-1">Status Kunci</label>
                  <select
                    value={form.status_ruangan}
                    onChange={(e) => setForm({ ...form, status_ruangan: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="TERSEDIA">Tersedia</option>
                    <option value="DIPINJAM">Dipinjam</option>
                    <option value="TIDAK_TERSEDIA">Tidak Tersedia</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-ink-primary mb-1">Nama Ruangan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Laboratorium Kecerdasan Buatan"
                  value={form.nama_ruangan}
                  onChange={(e) => setForm({ ...form, nama_ruangan: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-ink-primary mb-1">Lokasi Gedung</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Gedung Fakultas Sains & Teknologi Lt. 2"
                  value={form.gedung}
                  onChange={(e) => setForm({ ...form, gedung: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div>
                <label className="block font-semibold text-ink-primary mb-1">
                  Keterangan & Fasilitas
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.keterangan}
                  onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold"
                >
                  {loading ? 'Menyimpan...' : 'Simpan Ruangan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
