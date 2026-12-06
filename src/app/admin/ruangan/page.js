import { roomService } from '@/services/room.service';
import RoomManagementClient from '@/components/admin/RoomManagementClient';

export default async function ManajemenRuanganPage() {
  const rooms = await roomService.getAllRooms();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Manajemen Data Ruangan & Kunci
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Tambahkan ruangan baru, ubah informasi fasilitas, dan kelola status ketersediaan kunci.
        </p>
      </div>
      <RoomManagementClient rooms={rooms} />
    </div>
  );
}
