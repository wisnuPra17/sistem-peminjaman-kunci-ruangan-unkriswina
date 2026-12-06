import { reportService } from '@/services/report.service';
import AdminHistoryClient from '@/components/admin/AdminHistoryClient';

export default async function AdminRiwayatPage() {
  const items = await reportService.getAllRiwayat();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Riwayat Transaksi Peminjaman & Pengembalian
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Log lengkap seluruh transaksi peminjaman kunci beserta keterlacakan petugas pemroses.
        </p>
      </div>
      <AdminHistoryClient items={items} />
    </div>
  );
}
