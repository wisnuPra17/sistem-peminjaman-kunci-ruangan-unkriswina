"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  KeyRound,
  User,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Building2,
  ShieldCheck,
  GraduationCap,
  Briefcase,
} from "lucide-react";
import { loginAction } from "@/actions/auth.actions";

const DEMO_ACCOUNTS = [
  {
    role: "Mahasiswa",
    username: "umbu.mhs",
    password: "123456",
    icon: GraduationCap,
  },
  {
    role: "Dosen",
    username: "yulius.dosen",
    password: "123456",
    icon: Briefcase,
  },
  {
    role: "Petugas / Admin",
    username: "lukas.admin",
    password: "123456",
    icon: ShieldCheck,
  },
];

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!username.trim() || !password.trim()) {
      setErrorMsg("Username dan password wajib diisi sebelum melanjutkan.");
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);

    const res = await loginAction(formData);
    setLoading(false);

    if (!res.success) {
      setErrorMsg(res.message || "Username atau password tidak valid.");
      return;
    }

    setSuccessMsg(
      "Login berhasil! Mengalihkan ke dashboard sesuai peran Anda...",
    );
    router.push("/");
    router.refresh();
  }

  function applyDemo(demo) {
    setUsername(demo.username);
    setPassword(demo.password);
    setErrorMsg("");
  }

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-canvas">
      {/* Kolom Kiri: Identitas Sistem & Kampus */}
      <div className="bg-brand-dark text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-3.5 px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15">
            <div className="w-11 h-11 rounded-full bg-white p-1 flex items-center justify-center shrink-0 shadow-xs">
              <Image
                src="/images/logo-unkriswina.png"
                alt="Logo Unkriswina Sumba"
                width={40}
                height={40}
                priority
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <div>
              <p className="text-xs font-bold tracking-wider uppercase text-purple-200">
                Universitas Kristen Wira Wacana Sumba
              </p>
              <p className="text-xs text-purple-100/80">
                Fakultas Sains dan Teknologi
              </p>
            </div>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mt-8 leading-tight tracking-tight">
            Sistem Peminjaman Kunci Ruangan Kampus
          </h1>
          <p className="text-purple-100/85 text-sm sm:text-base mt-4 max-w-lg leading-relaxed">
            Platform informasi digital terintegrasi untuk pengajuan, verifikasi
            persetujuan, pencatatan penyerahan, dan pengembalian kunci ruang
            kuliah maupun laboratorium secara tertib dan terlacak.
          </p>
        </div>

        {/* Ilustrasi Vektor Kampus & Kunci Minimalis */}
        <div className="my-8 lg:my-0 relative z-10">
          <div className="bg-white/10 border border-white/15 rounded-2xl p-6 max-w-md backdrop-blur-xs">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-primary/90 border border-purple-300/30 flex items-center justify-center shrink-0">
                <Building2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  Kontrol Akses Berbasis Peran
                </p>
                <p className="text-xs text-purple-200 mt-1 leading-relaxed">
                  Mendukung alur kerja Mahasiswa, Dosen, dan Petugas/Admin
                  (Security) sesuai arsitektur berlapis Next.js & MySQL.
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="text-xs text-purple-200/70 relative z-10">
          Copyright © 2026{" "}
          <a
            href="https://www.instagram.com/tif_unkriswina/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-200/90 hover:text-purple-100 underline"
          >
            Program Studi Teknik Informatika
          </a>{" "}
          <br />
          Universitas Kristen Wira Wacana Sumba
        </p>
      </div>

      {/* Kolom Kanan: Formulir Login */}
      <div className="flex items-center justify-center p-6 sm:p-10 lg:p-16">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200/90 p-7 sm:p-9 shadow-card">
          <div className="mb-7">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-brand-light text-brand-primary mb-3">
              Portal Autentikasi Kampus
            </span>
            <h2 className="text-2xl font-bold text-ink-primary">
              Selamat Datang
            </h2>
            <p className="text-sm text-ink-secondary mt-1">
              Silakan masuk menggunakan username dan password akun kampus Anda.
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-start gap-2.5"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mb-5 p-3.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-sm flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-semibold text-ink-primary mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username Anda"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm text-ink-primary placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-semibold text-ink-primary mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-300 text-sm text-ink-primary placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/30 focus:border-brand-primary transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-ink-primary"
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-brand-primary hover:bg-brand-dark disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-sm"
            >
              {loading ? "Memverifikasi Akun..." : "Login"}
            </button>
          </form>

          {/* Simulasi Pengisian Cepat Akun Demo (Seed Data) */}
          <div className="mt-7 pt-6 border-t border-slate-100">
            <p className="text-xs font-semibold text-ink-secondary uppercase tracking-wider mb-3">
              Akun Demo Simulasi (Password: 123456)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DEMO_ACCOUNTS.map((demo) => {
                const Icon = demo.icon;
                return (
                  <button
                    key={demo.username}
                    type="button"
                    onClick={() => applyDemo(demo)}
                    className="flex flex-col items-start p-2.5 rounded-xl border border-slate-200 hover:border-brand-secondary hover:bg-brand-surface text-left transition-all"
                  >
                    <div className="flex items-center gap-1.5 text-brand-primary font-semibold text-xs">
                      <Icon className="w-3.5 h-3.5" />
                      <span>{demo.role}</span>
                    </div>
                    <span className="text-[11px] text-ink-secondary mt-1 truncate w-full">
                      {demo.username}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
