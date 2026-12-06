import { reportService } from '@/services/report.service';
import ReportPrintClient from '@/components/admin/ReportPrintClient';

export default async function LaporanTransaksiPage() {
  const items = await reportService.getAllRiwayat();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Laporan Transaksi Peminjaman Kunci
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Ringkasan dan cetak laporan transaksi peminjaman kunci ruangan kampus.
        </p>
      </div>
      <ReportPrintClient items={items} />
    </div>
  );
}
