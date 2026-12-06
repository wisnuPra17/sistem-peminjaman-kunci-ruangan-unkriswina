'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Pencil, Trash2, Search, X } from 'lucide-react';
import { createUserAction, updateUserAction, deleteUserAction } from '@/actions/user.actions';
import ToastAlert from '@/components/ui/ToastAlert';
import { labelPeran } from '@/lib/utils';

export default function UserManagementClient({ accounts }) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    nama: '',
    email: '',
    username: '',
    password: '',
    no_hp: '',
    peran: 'MAHASISWA',
  });

  const filtered = accounts.filter(
    (a) =>
      a.nama.toLowerCase().includes(search.toLowerCase()) ||
      a.username.toLowerCase().includes(search.toLowerCase()) ||
      a.email.toLowerCase().includes(search.toLowerCase())
  );

  function openCreate() {
    setEditing(null);
    setForm({ nama: '', email: '', username: '', password: '', no_hp: '', peran: 'MAHASISWA' });
    setModalOpen(true);
  }

  function openEdit(acc) {
    setEditing(acc);
    setForm({
      nama: acc.nama,
      email: acc.email,
      username: acc.username,
      password: '',
      no_hp: acc.no_hp === '-' ? '' : acc.no_hp,
      peran: acc.peran,
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    const res = editing
      ? await updateUserAction({
          id: editing.numericId,
          accountType: editing.accountType,
          ...form,
        })
      : await createUserAction(form);

    setLoading(false);
    if (!res.success) {
      setFeedback({ type: 'error', message: res.message });
      return;
    }

    setModalOpen(false);
    setFeedback({ type: 'success', message: res.message });
    router.refresh();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setLoading(true);
    const res = await deleteUserAction(deleteTarget.accountType, deleteTarget.numericId);
    setLoading(false);
    setDeleteTarget(null);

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

      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft flex flex-col sm:flex-row justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, username, atau email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-sm font-semibold transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pengguna</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-card border border-slate-200/80 shadow-soft overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-ink-secondary uppercase tracking-wider">
                <th className="py-3.5 px-4">ID</th>
                <th className="py-3.5 px-4">Nama Lengkap</th>
                <th className="py-3.5 px-4">Username</th>
                <th className="py-3.5 px-4">Email</th>
                <th className="py-3.5 px-4">No. HP</th>
                <th className="py-3.5 px-4">Peran</th>
                <th className="py-3.5 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((acc) => (
                <tr key={acc.uid} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4 font-semibold text-brand-primary">{acc.uid}</td>
                  <td className="py-3.5 px-4 font-semibold text-ink-primary">{acc.nama}</td>
                  <td className="py-3.5 px-4 text-ink-secondary">@{acc.username}</td>
                  <td className="py-3.5 px-4 text-ink-secondary">{acc.email}</td>
                  <td className="py-3.5 px-4 text-ink-secondary">{acc.no_hp}</td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-light text-brand-primary">
                      {labelPeran(acc.peran)}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(acc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-ink-primary hover:bg-slate-100"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(acc)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Pengguna */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-ink-primary">
                {editing ? 'Ubah Data Pengguna' : 'Tambah Pengguna Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-sm">
              <div>
                <label className="block font-semibold text-ink-primary mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-ink-primary mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-ink-primary mb-1">Peran</label>
                  <select
                    value={form.peran}
                    disabled={!!editing && editing.accountType === 'ADMIN'}
                    onChange={(e) => setForm({ ...form, peran: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white"
                  >
                    <option value="MAHASISWA">Mahasiswa</option>
                    <option value="DOSEN">Dosen</option>
                    <option value="ADMIN">Petugas / Admin</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-ink-primary mb-1">Email Kampus</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                />
              </div>
              {form.peran !== 'ADMIN' && (
                <div>
                  <label className="block font-semibold text-ink-primary mb-1">Nomor HP</label>
                  <input
                    type="text"
                    value={form.no_hp}
                    onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              )}
              <div>
                <label className="block font-semibold text-ink-primary mb-1">
                  {editing ? 'Password Baru (Kosongkan jika tetap)' : 'Password'}
                </label>
                <input
                  type="password"
                  required={!editing}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimal 6 karakter"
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
                  {loading ? 'Menyimpan...' : 'Simpan Data'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <h4 className="text-base font-bold text-ink-primary">Konfirmasi Penghapusan Akun</h4>
            <p className="text-xs text-ink-secondary mt-2 leading-relaxed">
              Apakah Anda yakin ingin menghapus akun <strong>{deleteTarget.nama}</strong> (@
              {deleteTarget.username})? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
              >
                {loading ? 'Menghapus...' : 'Ya, Hapus Akun'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
