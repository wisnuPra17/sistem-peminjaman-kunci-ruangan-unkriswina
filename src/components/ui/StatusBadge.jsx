export default function StatusBadge({ status }) {
  const configs = {
    TERSEDIA: {
      label: 'Tersedia',
      className: 'bg-green-50 text-green-700 border-green-200',
      dot: 'bg-green-600',
    },
    DISETUJUI: {
      label: 'Disetujui',
      className: 'bg-green-50 text-green-700 border-green-200',
      dot: 'bg-green-600',
    },
    DIKEMBALIKAN: {
      label: 'Dikembalikan',
      className: 'bg-purple-50 text-purple-700 border-purple-200',
      dot: 'bg-purple-600',
    },
    DIAJUKAN: {
      label: 'Diajukan',
      className: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    },
    DIPINJAM: {
      label: 'Dipinjam',
      className: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    },
    TIDAK_TERSEDIA: {
      label: 'Tidak Tersedia',
      className: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-600',
    },
    DITOLAK: {
      label: 'Ditolak',
      className: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-600',
    },
    BAIK: {
      label: 'Baik',
      className: 'bg-green-50 text-green-700 border-green-200',
      dot: 'bg-green-600',
    },
    RUSAK: {
      label: 'Rusak',
      className: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
    },
    HILANG: {
      label: 'Hilang',
      className: 'bg-red-50 text-red-700 border-red-200',
      dot: 'bg-red-600',
    },
  };

  const cfg = configs[status] || {
    label: status || '-',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-500',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
}
