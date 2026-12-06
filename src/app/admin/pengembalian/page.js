import { reportService } from '@/services/report.service';
import ReturnClient from '@/components/admin/ReturnClient';

export default async function PengembalianKunciPage() {
  const all = await reportService.getAllRiwayat();
  const activeList = all.filter((b) => b.status_peminjaman === 'DIPINJAM');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Pencatatan Pengembalian Kunci
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Periksa kondisi kunci fisik, catat waktu pengembalian aktual, dan perbarui status ruangan.
        </p>
      </div>
      <ReturnClient activeList={activeList} />
    </div>
  );
}
