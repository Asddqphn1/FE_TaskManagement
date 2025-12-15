import { Link } from "react-router-dom";
import { Button } from "../components/ui";
import { ShieldCheck, Zap, Users, Layout, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* 1. Navbar Sederhana (Alignment & Consistency) */}
      <nav className="border-b border-slate-100 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Layout className="text-primary-600" />
            <span>Task Manager</span>
          </div>
          <div className="flex gap-4">
            <Link to="/login">
              <Button variant="secondary">Masuk</Button>
            </Link>
            <Link to="/register">
              <Button>Daftar</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* 2. Hero Section (Hierarchy & Contrast) */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-32 text-center">
        <div className="animate-fade-in-down">
          <span className="inline-block rounded-full bg-primary-50 px-4 py-1.5 text-sm font-semibold text-primary-700 mb-6 border border-primary-100">
            v1.0 Sekarang Tersedia dengan Keamanan 5A
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl mb-6">
            Kelola Tugas Tim dengan <br className="hidden sm:block" />
            <span className="text-primary-600">Aman & Terstruktur</span>
          </h1>
          <p className="mx-auto max-w-2xl text-lg text-slate-600 mb-10">
            Platform manajemen tugas yang mengutamakan keamanan data (5A
            Security) dan kemudahan kolaborasi. Atur pekerjaan, pantau progres,
            dan capai target lebih cepat.
          </p>
          <div className="flex justify-center gap-4">
            <Link to="/register">
              <Button className="h-12 px-8 text-base gap-2 rounded-full shadow-lg shadow-primary-500/20">
                Mulai Sekarang <ArrowRight size={18} />
              </Button>
            </Link>
            <Link to="/login">
              <Button
                variant="secondary"
                className="h-12 px-8 text-base rounded-full"
              >
                Sudah punya akun?
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 3. Features Section (Proximity & Alignment) */}
      <section className="bg-slate-50 py-20 border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {/* Feature 1 */}
            <div className="group rounded-2xl bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md border border-slate-100">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <ShieldCheck size={24} />
              </div>
              <h3 className="mb-2 text-xl font-bold text-slate-900">
                Keamanan 5A
              </h3>
              <p className="text-slate-500">
                Dilengkapi Autentikasi, Autorisasi, Audit Logging, dan enkripsi
                data tingkat lanjut.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="group rounded-2xl bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md border border-slate-100">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-purple-100 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Zap size={24} />
              </div>
              <h3 className="mb-2 text-xl font-bold text-slate-900">
                Cepat & Responsif
              </h3>
              <p className="text-slate-500">
                Dibangun dengan teknologi modern (React + Vite) untuk pengalaman
                pengguna yang mulus.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="group rounded-2xl bg-white p-8 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md border border-slate-100">
              <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-green-100 text-green-600 group-hover:bg-green-600 group-hover:text-white transition-colors">
                <Users size={24} />
              </div>
              <h3 className="mb-2 text-xl font-bold text-slate-900">
                Kolaborasi Tim
              </h3>
              <p className="text-slate-500">
                Delegasikan tugas ke anggota tim, pantau status, dan selesaikan
                pekerjaan bersama.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Footer */}
      <footer className="border-t border-slate-200 py-12 text-center text-slate-500 text-sm">
        <p>
          &copy; {new Date().getFullYear()} Task Manager Pro. Dibuat dengan ❤️
          oleh Tim FE.
        </p>
      </footer>
    </div>
  );
}
