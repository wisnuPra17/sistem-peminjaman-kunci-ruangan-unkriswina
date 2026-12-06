import { auth } from '@/auth';
import { reportService } from '@/services/report.service';
import UserHistoryClient from '@/components/pengguna/UserHistoryClient';

export default async function StatusPeminjamanPage() {
  const session = await auth();
  const items = await reportService.getRiwayatPengguna(session.user.numericId);
  const userId = Number(session?.user?.numericId ?? session?.user?.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Status & Riwayat Peminjaman Anda
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Pantau perkembangan persetujuan petugas, jadwal pengembalian, serta alasan penolakan jika
          ada.
        </p>
      </div>
      <UserHistoryClient items={items} />
    </div>
  );
}
