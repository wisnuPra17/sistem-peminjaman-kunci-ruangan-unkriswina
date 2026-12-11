"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  X,
  KeyRound,
  Building2,
  DoorOpen,
  Hash,
  Calendar,
  RotateCcw,
  AlertCircle,
  Info,
} from "lucide-react";
import {
  createRoomAction,
  updateRoomAction,
  deleteRoomAction,
} from "@/actions/room.actions";
import StatusBadge from "@/components/ui/StatusBadge";
import ToastAlert from "@/components/ui/ToastAlert";

function formatTanggal(dateValue) {
  if (!dateValue) return null;
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

export default function RoomManagementClient({ rooms = [] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [feedback, setFeedback] = useState(null);
  const [modalError, setModalError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    kode_ruangan: "",
    nama_ruangan: "",
    gedung: "",
    status_ruangan: "TERSEDIA",
    keterangan: "",
  });

  const filtered = rooms.filter((r) => {
    const keyword = search.toLowerCase();
    const matchSearch =
      r.kode_ruangan.toLowerCase().includes(keyword) ||
      r.nama_ruangan.toLowerCase().includes(keyword) ||
      r.gedung.toLowerCase().includes(keyword) ||
      (r.keterangan || "").toLowerCase().includes(keyword) ||
      `#${r.id_ruangan}`.includes(keyword);

    const matchStatus =
      statusFilter === "ALL" || r.status_ruangan === statusFilter;
    return matchSearch && matchStatus;
  });

  function openCreate() {
    setEditing(null);
    setModalError("");
    setForm({
      kode_ruangan: "",
      nama_ruangan: "",
      gedung: "",
      status_ruangan: "TERSEDIA",
      keterangan: "",
    });
    setModalOpen(true);
  }

  function openEdit(room) {
    setEditing(room);
    setModalError("");
    setForm({
      kode_ruangan: room.kode_ruangan || "",
      nama_ruangan: room.nama_ruangan || "",
      gedung: room.gedung || "",
      status_ruangan: room.status_ruangan || "TERSEDIA",
      keterangan: room.keterangan || "",
    });
    setModalOpen(true);
  }

  /*
  Fungsi handleResetEdit() lama
  function handleResetEdit() {
    if (!editing) return;
    setModalError("");
    setForm({
      kode_ruangan: editing.kode_ruangan || "",
      nama_ruangan: editing.nama_ruangan || "",
      gedung: editing.gedung || "",
      status_ruangan: editing.status_ruangan || "TERSEDIA",
      keterangan: editing.keterangan || "",
    });
  }
*/
function handleResetEdit() {
  setModalError("");
  setForm((prev) => ({
    ...prev,
    kode_ruangan: "",
    nama_ruangan: "",
    gedung: "",
    keterangan: "",
  }));
}
  async function handleSubmit(e) {
    e.preventDefault();
    setModalError("");
    setFeedback(null);

    if (
      !form.kode_ruangan.trim() ||
      !form.nama_ruangan.trim() ||
      !form.gedung.trim() ||
      !form.keterangan.trim()
    ) {
      setModalError(
        "Kode ruangan, nama ruangan, lokasi gedung, dan keterangan kunci wajib diisi.",
      );
      return;
    }

    setLoading(true);

    const payload = {
      kode_ruangan: form.kode_ruangan.trim(),
      nama_ruangan: form.nama_ruangan.trim(),
      gedung: form.gedung.trim(),
      status_ruangan: form.status_ruangan,
      keterangan: form.keterangan.trim(),
    };

    const res = editing
      ? await updateRoomAction({ id_ruangan: editing.id_ruangan, ...payload })
      : await createRoomAction(payload);

    setLoading(false);
    if (!res.success) {
      setModalError(res.message || "Gagal menyimpan data ruangan dan kunci.");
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
    setFeedback(null);

    const res = await deleteRoomAction(deleteTarget.id_ruangan);
    setLoading(false);
    setDeleteTarget(null);

    if (!res.success) {
      setFeedback({
        type: "error",
        message: res.message || "Gagal menghapus data ruangan.",
      });
      return;
    }

    setFeedback({ type: "success", message: res.message });
    router.refresh();
  }

  const tanggalDibuat = editing ? formatTanggal(editing.created_at) : null;

  return (
    <div className="space-y-5">
      <ToastAlert feedback={feedback} onClose={() => setFeedback(null)} />

      {/* Filter & Tambah Ruangan */}
      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft flex flex-col md:flex-row justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kode, nama ruangan, gedung, atau keterangan..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          >
            <option value="ALL">Semua Status ({rooms.length})</option>
            <option value="TERSEDIA">Tersedia</option>
            <option value="DIPINJAM">Dipinjam</option>
            <option value="TIDAK_TERSEDIA">Tidak Tersedia</option>
          </select>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-sm font-semibold transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Ruangan</span>
        </button>
      </div>

      {/* Tabel Data Ruangan & Kunci */}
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
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-8 px-4 text-center text-sm text-ink-secondary"
                  >
                    Tidak ada data ruangan atau kunci yang sesuai dengan
                    pencarian.
                  </td>
                </tr>
              ) : (
                filtered.map((room) => (
                  <tr
                    key={room.id_ruangan}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-4 text-ink-secondary">
                      #{room.id_ruangan}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-brand-primary">
                      {room.kode_ruangan}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-ink-primary">
                        {room.nama_ruangan}
                      </p>
                      <p className="text-xs text-ink-secondary">
                        {room.gedung}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={room.status_ruangan} />
                    </td>
                    <td className="py-3.5 px-4 text-xs text-ink-secondary max-w-xs truncate">
                      {room.keterangan}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(room)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-secondary/40 bg-brand-surface text-xs font-semibold text-brand-primary hover:bg-brand-light transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit Data</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(room)}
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

      {/* Modal Tambah / Edit Data Kunci & Ruangan */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px] overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-brand-light text-brand-primary flex items-center justify-center">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink-primary">
                    {editing
                      ? "Ubah Data Kunci & Ruangan"
                      : "Tambah Ruangan & Kunci Baru"}
                  </h3>
                  <p className="text-xs text-ink-secondary">
                    {editing
                      ? "Perbarui identitas ruangan, lokasi gedung, status ketersediaan, dan detail kunci."
                      : "Daftarkan data ruangan dan kunci fisik baru ke dalam inventaris kampus."}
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

            {/* Kartu Ringkasan Metadata Ruangan Saat Mode Edit */}
            {editing && (
              <div className="mb-4 p-3.5 rounded-xl bg-brand-surface border border-brand-light space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary">
                    <Hash className="w-3.5 h-3.5" />
                    ID Ruangan: #{editing.id_ruangan} ({editing.kode_ruangan})
                  </span>
                  <StatusBadge status={editing.status_ruangan} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-ink-secondary">
                  <span>
                    Lokasi:{" "}
                    <strong className="text-ink-primary">
                      {editing.gedung}
                    </strong>
                  </span>
                  {tanggalDibuat && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Terdaftar: {tanggalDibuat}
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

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              {/* Bagian 1: Identitas & Lokasi Ruangan */}
              <div className="space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                  Identitas & Lokasi Ruangan
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-ink-primary mb-1">
                      Kode Ruangan
                    </label>
                    <div className="relative">
                      <DoorOpen className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="Contoh: LAB-TI-03"
                        value={form.kode_ruangan}
                        onChange={(e) =>
                          setForm({ ...form, kode_ruangan: e.target.value })
                        }
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-ink-primary mb-1">
                      Lokasi Gedung
                    </label>
                    <div className="relative">
                      <Building2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Gedung FST Lt. 2"
                        value={form.gedung}
                        onChange={(e) =>
                          setForm({ ...form, gedung: e.target.value })
                        }
                        className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-ink-primary mb-1">
                    Nama Ruangan
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Laboratorium Kecerdasan Buatan"
                    value={form.nama_ruangan}
                    onChange={(e) =>
                      setForm({ ...form, nama_ruangan: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                  />
                </div>
              </div>

              {/* Bagian 2: Status & Detail Kunci Ruangan */}
              <div className="space-y-3 pt-3 border-t border-slate-100">
                <p className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                  Status & Keterangan Kunci Ruangan
                </p>

                <div>
                  <label className="block font-semibold text-ink-primary mb-1">
                    Status Ketersediaan Kunci
                  </label>
                  <select
                    value={form.status_ruangan}
                    onChange={(e) =>
                      setForm({ ...form, status_ruangan: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                  >
                    <option value="TERSEDIA">Tersedia (Siap Dipinjam)</option>
                    <option value="DIPINJAM">
                      Dipinjam (Sedang Digunakan)
                    </option>
                    <option value="TIDAK_TERSEDIA">
                      Tidak Tersedia (Perbaikan / Kunci Rusak / Hilang)
                    </option>
                  </select>

                  {editing &&
                    editing.status_ruangan === "DIPINJAM" &&
                    form.status_ruangan !== "DIPINJAM" && (
                      <p className="mt-1.5 text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                        <span>
                          Kunci ini tercatat sedang dipinjam. Pastikan transaksi
                          pengembalian kunci juga telah diselesaikan pada menu
                          Peminjaman.
                        </span>
                      </p>
                    )}
                </div>

                <div>
                  <label className="block font-semibold text-ink-primary mb-1">
                    Keterangan Kunci & Fasilitas Ruangan
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Contoh: 1 set kunci utama + gantungan akrilik biru, kapasitas 40 mahasiswa, proyektor & AC."
                    value={form.keterangan}
                    onChange={(e) =>
                      setForm({ ...form, keterangan: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
                  />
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
                        : "Simpan Ruangan"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dialog Konfirmasi Hapus Ruangan & Kunci */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[1px]">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200">
            <h4 className="text-base font-bold text-ink-primary">
              Konfirmasi Penghapusan Ruangan
            </h4>
            <p className="text-xs text-ink-secondary mt-2 leading-relaxed">
              Apakah Anda yakin ingin menghapus data ruangan{" "}
              <strong>
                {deleteTarget.nama_ruangan} ({deleteTarget.kode_ruangan})
              </strong>{" "}
              di {deleteTarget.gedung}? Tindakan ini tidak dapat dibatalkan.
            </p>

            {deleteTarget.status_ruangan === "DIPINJAM" && (
              <div className="mt-3 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Kunci ruangan ini sedang berstatus <strong>Dipinjam</strong>.
                  Selesaikan proses pengembalian kunci terlebih dahulu sebelum
                  menghapus data.
                </span>
              </div>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-ink-primary hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={loading || deleteTarget.status_ruangan === "DIPINJAM"}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-semibold transition-colors"
              >
                {loading ? "Menghapus..." : "Ya, Hapus Ruangan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
