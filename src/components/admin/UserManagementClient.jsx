"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  Eye,
  EyeOff,
  UserCog,
  Mail,
  Phone,
  Hash,
  ShieldCheck,
  Calendar,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import {
  createUserAction,
  updateUserAction,
  deleteUserAction,
} from "@/actions/user.actions";
import ToastAlert from "@/components/ui/ToastAlert";
import { labelPeran } from "@/lib/utils";

function formatTanggalTerdaftar(dateValue) {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function UserManagementClient({ accounts = [] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [feedback, setFeedback] = useState(null);
  const [modalError, setModalError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    nama: "",
    email: "",
    username: "",
    password: "",
    no_hp: "",
    peran: "MAHASISWA",
  });

  const filtered = accounts.filter((a) => {
    const keyword = search.toLowerCase();
    const matchSearch =
      a.nama.toLowerCase().includes(keyword) ||
      a.username.toLowerCase().includes(keyword) ||
      a.email.toLowerCase().includes(keyword) ||
      String(a.uid || "")
        .toLowerCase()
        .includes(keyword);

    const matchRole = roleFilter === "ALL" || a.peran === roleFilter;
    return matchSearch && matchRole;
  });

  function openCreate() {
    setEditing(null);
    setModalError("");
    setShowPassword(false);
    setForm({
      nama: "",
      email: "",
      username: "",
      password: "",
      no_hp: "",
      peran: "MAHASISWA",
    });
    setModalOpen(true);
  }

  function openEdit(acc) {
    setEditing(acc);
    setModalError("");
    setShowPassword(false);
    setForm({
      nama: acc.nama || "",
      email: acc.email || "",
      username: acc.username || "",
      password: "",
      no_hp: !acc.no_hp || acc.no_hp === "-" ? "" : acc.no_hp,
      peran: acc.peran || "MAHASISWA",
    });
    setModalOpen(true);
  }
  /*
  Fungsi handleResetEdit() lama
  function handleResetEdit() {
    if (!editing) return;
    setModalError("");
    setForm({
      nama: editing.nama || "",
      email: editing.email || "",
      username: editing.username || "",
      password: "",
      no_hp: !editing.no_hp || editing.no_hp === "-" ? "" : editing.no_hp,
      peran: editing.peran || "MAHASISWA",
    });
  }*/
  function handleResetEdit() {
    setModalError("");
    setShowPassword(false);
    setForm((prev) => ({
      ...prev,
      nama: "",
      email: "",
      username: "",
      password: "",
      no_hp: "",
    }));
  }

  async function handleSave(e) {
    e.preventDefault();
    setModalError("");
    setFeedback(null);

    if (!form.nama.trim() || !form.username.trim() || !form.email.trim()) {
      setModalError("Nama lengkap, username, dan email kampus wajib diisi.");
      return;
    }

    if (form.password && form.password.length < 6) {
      setModalError("Password minimal terdiri dari 6 karakter.");
      return;
    }

    setLoading(true);

    const res = editing
      ? await updateUserAction({
          id: editing.numericId ?? editing.id,
          accountType: editing.accountType,
          nama: form.nama.trim(),
          email: form.email.trim(),
          username: form.username.trim(),
          no_hp: form.peran === "ADMIN" ? "" : form.no_hp.trim(),
          peran: form.peran,
          ...(form.password ? { password: form.password } : {}),
        })
      : await createUserAction({
          ...form,
          nama: form.nama.trim(),
          email: form.email.trim(),
          username: form.username.trim(),
          no_hp: form.no_hp.trim(),
        });

    setLoading(false);
    if (!res.success) {
      setModalError(res.message || "Gagal menyimpan perubahan data pengguna.");
      return;
    }

    setModalOpen(false);
    setEditing(null);
    setFeedback({ type: "success", message: res.message });
    router.refresh();
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setLoading(true);
    const res = await deleteUserAction(
      deleteTarget.accountType,
      deleteTarget.numericId ?? deleteTarget.id,
    );
    setLoading(false);
    setDeleteTarget(null);

    if (!res.success) {
      setFeedback({ type: "error", message: res.message });
      return;
    }
    setFeedback({ type: "success", message: res.message });
    router.refresh();
  }

  const tanggalTerdaftar = editing
    ? formatTanggalTerdaftar(editing.created_at)
    : null;

  return (
    <div className="space-y-5">
      <ToastAlert feedback={feedback} onClose={() => setFeedback(null)} />

      {/* Filter & Tambah Pengguna */}
      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft flex flex-col md:flex-row justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari ID, nama, username, atau email..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          >
            <option value="ALL">Semua Peran ({accounts.length})</option>
            <option value="MAHASISWA">Mahasiswa</option>
            <option value="DOSEN">Dosen</option>
            <option value="ADMIN">Petugas / Admin</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-sm font-semibold transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pengguna</span>
        </button>
      </div>

      {/* Tabel Data User */}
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
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 px-4 text-center text-sm text-ink-secondary"
                  >
                    Tidak ada data pengguna yang sesuai dengan pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((acc) => (
                  <tr
                    key={acc.uid}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-brand-primary">
                      {acc.uid}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-ink-primary">
                      {acc.nama}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">
                      @{acc.username}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">
                      {acc.email}
                    </td>
                    <td className="py-3.5 px-4 text-ink-secondary">
                      {acc.no_hp || "-"}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-light text-brand-primary">
                        {labelPeran(acc.peran)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(acc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-secondary/40 bg-brand-surface text-xs font-semibold text-brand-primary hover:bg-brand-light transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit Data</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(acc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Data User */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px] overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center">
                  <UserCog className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink-primary">
                    {editing ? "Edit Data Pengguna" : "Tambah Pengguna Baru"}
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    {editing
                      ? "Perbarui informasi identitas, kontak, dan kredensial akun user."
                      : "Lengkapi data pengguna untuk memberikan akses ke sistem."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-ink-primary hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Kartu Ringkasan Metadata User Saat Mode Edit */}
            {editing && (
              <div className="mb-4 p-3.5 rounded-xl bg-brand-surface border border-brand-light space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary">
                    <Hash className="w-3.5 h-3.5" />
                    ID Akun: {editing.uid}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-white border border-slate-200 text-ink-secondary">
                    <ShieldCheck className="w-3 h-3 text-brand-primary" />
                    {editing.accountType === "ADMIN"
                      ? "Tabel Administrator"
                      : "Tabel Pengguna Kampus"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-secondary">
                  <span>
                    Peran Awal:{" "}
                    <strong className="text-ink-primary">
                      {labelPeran(editing.peran)}
                    </strong>
                  </span>
                  {tanggalTerdaftar && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Terdaftar: {tanggalTerdaftar}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Pesan Error Validasi di Dalam Modal */}
            {modalError && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              {/* Bagian 1: Identitas & Kontak User */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                  Identitas & Kontak Pengguna
                </p>

                <div>
                  <label className="block font-semibold text-ink-primary mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    placeholder="Contoh: Umbu Rambu Konda"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-ink-primary mb-1">
                      Peran Akademik
                    </label>
                    <select
                      value={form.peran}
                      disabled={!!editing && editing.accountType === "ADMIN"}
                      onChange={(e) =>
                        setForm({ ...form, peran: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                    >
                      <option value="MAHASISWA">Mahasiswa</option>
                      <option value="DOSEN">Dosen</option>
                      {(!editing || editing.accountType === "ADMIN") && (
                        <option value="ADMIN">Petugas / Admin</option>
                      )}
                    </select>
                  </div>

                  {form.peran !== "ADMIN" ? (
                    <div>
                      <label className="block font-semibold text-ink-primary mb-1">
                        Nomor HP / WhatsApp
                      </label>
                      <div className="relative">
                        <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={form.no_hp}
                          onChange={(e) =>
                            setForm({ ...form, no_hp: e.target.value })
                          }
                          placeholder="0812xxxxxxxx"
                          className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-end">
                      <p className="text-xs text-ink-secondary bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-full">
                        Akun petugas keamanan tidak memerlukan nomor HP.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Bagian 2: Kredensial Akun Login */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                  Kredensial Akun Login
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-ink-primary mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={form.username}
                      onChange={(e) =>
                        setForm({ ...form, username: e.target.value })
                      }
                      placeholder="username.kampus"
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-ink-primary mb-1">
                      Email Kampus
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) =>
                          setForm({ ...form, email: e.target.value })
                        }
                        placeholder="nama@unkriswina.ac.id"
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-ink-primary mb-1">
                    {editing ? "Reset Password Baru (Opsional)" : "Password"}
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      required={!editing}
                      value={form.password}
                      onChange={(e) =>
                        setForm({ ...form, password: e.target.value })
                      }
                      placeholder={
                        editing
                          ? "Kosongkan jika tidak ingin mengganti password"
                          : "Minimal 6 karakter"
                      }
                      className="w-full pl-3.5 pr-10 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-ink-primary"
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Tombol Aksi Modal */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                {editing ? (
                  <button
                    type="button"
                    onClick={handleResetEdit}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-ink-secondary hover:text-ink-primary hover:bg-slate-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset Data</span>
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-ink-primary hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white text-xs font-semibold transition-colors"
                  >
                    {loading
                      ? "Menyimpan..."
                      : editing
                        ? "Simpan Perubahan"
                        : "Simpan Pengguna"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <h4 className="text-base font-bold text-ink-primary">
              Konfirmasi Penghapusan Akun
            </h4>
            <p className="text-xs text-ink-secondary mt-2 leading-relaxed">
              Apakah Anda yakin ingin menghapus akun{" "}
              <strong>{deleteTarget.nama}</strong> (@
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
                {loading ? "Menghapus..." : "Ya, Hapus Akun"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
