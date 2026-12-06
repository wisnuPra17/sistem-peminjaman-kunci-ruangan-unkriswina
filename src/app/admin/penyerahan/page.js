import { reportService } from '@/services/report.service';
import HandoverClient from '@/components/admin/HandoverClient';

export default async function PenyerahanKunciPage() {
  const all = await reportService.getAllRiwayat();
  const approvedList = all.filter((b) => b.status_peminjaman === 'DISETUJUI');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Pencatatan Penyerahan Kunci
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Verifikasi identitas peminjam dan konfirmasi penyerahan kunci fisik untuk pengajuan yang
          telah disetujui.
        </p>
      </div>
      <HandoverClient approvedList={approvedList} />
    </div>
  );
}
