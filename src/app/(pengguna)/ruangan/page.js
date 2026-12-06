import { roomService } from '@/services/room.service';
import RoomCatalogClient from '@/components/pengguna/RoomCatalogClient';

export default async function DaftarRuanganPage() {
  const rooms = await roomService.getAllRooms();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">
          Daftar Kunci dan Ruangan Kampus
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Periksa ketersediaan kunci ruang kuliah dan laboratorium sebelum mengajukan peminjaman.
        </p>
      </div>
      <RoomCatalogClient rooms={rooms} />
    </div>
  );
}
