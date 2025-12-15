import { Link } from "react-router-dom";
import { SearchX, LayoutDashboard } from "lucide-react";
import { Button } from "../components/ui";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[10%] left-[20%] w-[60%] h-[60%] bg-blue-100/40 rounded-full blur-3xl opacity-50 animate-pulse"></div>
      </div>

      <div className="relative z-10 max-w-lg w-full bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl border border-slate-100 p-10 text-center">
        {/* Animated Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-slate-50 p-6 rounded-3xl text-slate-400 rotate-12 shadow-inner border border-slate-100">
            <SearchX size={56} />
          </div>
        </div>

        <h1 className="text-7xl font-black text-slate-900 mb-2 tracking-tight">
          404
        </h1>

        <div className="w-16 h-1 bg-blue-500 mx-auto rounded-full mb-6"></div>

        <h2 className="text-xl font-bold text-slate-700 mb-3">
          Halaman Tidak Ditemukan
        </h2>

        <p className="text-slate-500 mb-8">
          Halaman yang Anda cari mungkin sudah dihapus, dipindahkan, atau
          link-nya salah ketik. Coba cek URL lagi ya.
        </p>

        <Link to="/dashboard">
          <Button className="w-full py-6 text-base gap-3 justify-center bg-slate-900 hover:bg-slate-800 shadow-xl shadow-slate-200 hover:shadow-2xl transition-all">
            <LayoutDashboard size={20} /> Kembali ke Beranda
          </Button>
        </Link>

        <p className="mt-8 text-xs text-slate-400">Error Code: 404_NOT_FOUND</p>
      </div>
    </div>
  );
}
