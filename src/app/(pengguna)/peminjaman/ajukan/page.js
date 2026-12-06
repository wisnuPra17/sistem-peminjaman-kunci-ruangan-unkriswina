import { roomService } from '@/services/room.service';
import BorrowingFormClient from '@/components/pengguna/BorrowingFormClient';

export default async function AjukanPeminjamanPage({ searchParams }) {
  const resolvedParams = await searchParams;
  const rooms = await roomService.getAllRooms();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Formulir Pengajuan Peminjaman Kunci
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Lengkapi tujuan serta jadwal peminjaman dan pengembalian kunci ruangan.
        </p>
      </div>
      <BorrowingFormClient rooms={rooms} defaultRoomId={resolvedParams?.ruangan} />
    </div>
  );
}
