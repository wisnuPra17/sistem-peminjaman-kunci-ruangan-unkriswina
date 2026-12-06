import { reportService } from '@/services/report.service';
import ApprovalQueueClient from '@/components/admin/ApprovalQueueClient';

export default async function PengelolaanPengajuanPage() {
  const borrowings = await reportService.getAllRiwayat();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Pengelolaan Pengajuan Peminjaman
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Verifikasi permohonan peminjaman kunci ruangan dari Mahasiswa dan Dosen.
        </p>
      </div>
      <ApprovalQueueClient borrowings={borrowings} />
    </div>
  );
}
