import { authService } from '@/services/auth.service';
import UserManagementClient from '@/components/admin/UserManagementClient';

export default async function ManajemenPenggunaPage() {
  const accounts = await authService.getAllAccounts();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-ink-primary">Manajemen Data Pengguna</h1>
        <p className="text-sm text-ink-secondary mt-1">
          Kelola akun Mahasiswa, Dosen, dan Petugas/Admin (Security) beserta hak aksesnya.
        </p>
      </div>
      <UserManagementClient accounts={accounts} />
    </div>
  );
}
