export function formatTanggal(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatTanggalWaktu(dateInput) {
  if (!dateInput) return '-';
  const d = new Date(dateInput);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function formatKeterlambatan(menit) {
  if (!menit || menit <= 0) return 'Tepat Waktu';
  if (menit < 60) return `Terlambat ${menit} menit`;
  const jam = Math.floor(menit / 60);
  const sisa = menit % 60;
  return sisa > 0 ? `Terlambat ${jam} jam ${sisa} menit` : `Terlambat ${jam} jam`;
}

export function labelPeran(peran) {
  if (peran === 'MAHASISWA') return 'Mahasiswa';
  if (peran === 'DOSEN') return 'Dosen';
  if (peran === 'ADMIN') return 'Petugas / Admin (Security)';
  return peran || '-';
}
