'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Search, DoorOpen, Building2, Info, ArrowRight, X } from 'lucide-react';
import StatusBadge from '@/components/ui/StatusBadge';

export default function RoomCatalogClient({ rooms }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedRoom, setSelectedRoom] = useState(null);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchSearch =
        r.kode_ruangan.toLowerCase().includes(search.toLowerCase()) ||
        r.nama_ruangan.toLowerCase().includes(search.toLowerCase()) ||
        r.gedung.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'ALL' || r.status_ruangan === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [rooms, search, statusFilter]);

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="bg-white rounded-card border border-slate-200/80 p-4 shadow-soft flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode ruangan, nama ruangan, atau gedung..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white text-ink-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary"
        >
          <option value="ALL">Semua Status Ketersediaan</option>
          <option value="TERSEDIA">Tersedia</option>
          <option value="DIPINJAM">Dipinjam</option>
          <option value="TIDAK_TERSEDIA">Tidak Tersedia</option>
        </select>
      </div>

      {/* Grid Kartu Ruangan & Kunci */}
      {filteredRooms.length === 0 ? (
        <div className="bg-white rounded-card border border-slate-200 p-10 text-center">
          <p className="text-sm font-medium text-ink-secondary">
            Tidak ada ruangan atau kunci yang sesuai dengan kriteria pencarian Anda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRooms.map((room) => {
            const isAvailable = room.status_ruangan === 'TERSEDIA';
            return (
              <div
                key={room.id_ruangan}
                className="bg-white rounded-card border border-slate-200/80 p-5 shadow-soft flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-brand-light text-brand-primary font-bold text-xs">
                      {room.kode_ruangan}
                    </span>
                    <StatusBadge status={room.status_ruangan} />
                  </div>
                  <h3 className="text-base font-bold text-ink-primary mt-3">{room.nama_ruangan}</h3>
                  <p className="text-xs text-ink-secondary flex items-center gap-1.5 mt-1">
                    <Building2 className="w-3.5 h-3.5 text-brand-secondary shrink-0" />
                    <span>{room.gedung}</span>
                  </p>
                  <p className="text-xs text-ink-secondary mt-3 line-clamp-2 leading-relaxed">
                    {room.keterangan}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-ink-primary hover:bg-slate-50 transition-colors"
                  >
                    <Info className="w-3.5 h-3.5" />
                    <span>Detail</span>
                  </button>
                  {isAvailable ? (
                    <Link
                      href={`/peminjaman/ajukan?ruangan=${room.id_ruangan}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-xs font-semibold transition-colors"
                    >
                      <span>Ajukan</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="flex-1 px-3 py-2 rounded-xl bg-slate-100 text-slate-400 text-xs font-semibold cursor-not-allowed"
                    >
                      Tidak Dapat Diajukan
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Detail Ruangan */}
      {selectedRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-200">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-brand-light text-brand-primary">
                  <DoorOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-brand-primary">{selectedRoom.kode_ruangan}</p>
                  <h4 className="text-base font-bold text-ink-primary">
                    {selectedRoom.nama_ruangan}
                  </h4>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-ink-secondary">Status Kunci</span>
                <StatusBadge status={selectedRoom.status_ruangan} />
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 gap-4">
                <span className="text-ink-secondary shrink-0">Lokasi Gedung</span>
                <span className="font-medium text-ink-primary text-right">
                  {selectedRoom.gedung}
                </span>
              </div>
              <div className="pt-1">
                <p className="text-ink-secondary mb-1">Fasilitas & Keterangan</p>
                <p className="text-ink-primary bg-slate-50 p-3 rounded-xl text-xs leading-relaxed">
                  {selectedRoom.keterangan}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedRoom(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-ink-primary hover:bg-slate-50"
              >
                Tutup
              </button>
              {selectedRoom.status_ruangan === 'TERSEDIA' && (
                <Link
                  href={`/peminjaman/ajukan?ruangan=${selectedRoom.id_ruangan}`}
                  className="px-4 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-xs font-semibold"
                >
                  Ajukan Peminjaman
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
