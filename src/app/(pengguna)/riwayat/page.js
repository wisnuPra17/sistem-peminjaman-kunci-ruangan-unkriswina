import { auth } from '@/auth';
import { reportService } from '@/services/report.service';
import UserHistoryClient from '@/components/pengguna/UserHistoryClient';

export default async function RiwayatPenggunaPage() {
  const session = await auth();
  const items = await reportService.getRiwayatPengguna(session.user.numericId);
  const userId = Number(session?.user?.numericId ?? session?.user?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Riwayat Peminjaman dan Pengembalian
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Seluruh catatan transaksi peminjaman kunci ruangan atas nama akun Anda.
        </p>
      </div>
      <UserHistoryClient items={items} />
    </div>
  );
}
