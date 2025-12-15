import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Lock, ArrowRight, LogOut } from "lucide-react";
import toast from "react-hot-toast";

export default function LockScreen() {
  const { user, unlockSession, logout } = useAuth();
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleUnlock = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await unlockSession(password);
      toast.success("Selamat datang kembali!");
      setPassword("");
    } catch (error) {
      toast.error("Password salah, gagal membuka kunci.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-slate-900/95 backdrop-blur-sm text-white font-sans animate-fade-in">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[20%] left-[30%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-[100px]"></div>
      </div>

      <div className="z-10 w-full max-w-sm p-8 bg-white/10 border border-white/10 rounded-2xl shadow-2xl backdrop-blur-md text-center">
        {/* Icon Lock Besar */}
        <div className="mb-6 flex justify-center">
          <div className="p-4 bg-slate-800 rounded-full border border-slate-700 shadow-inner">
            <Lock size={40} className="text-blue-400" />
          </div>
        </div>

        <h2 className="text-xl font-bold mb-1">Sistem Terkunci</h2>
        <p className="text-slate-400 text-sm mb-6">
          Sesi Anda telah dikunci demi keamanan.
        </p>

        {/* User Info */}
        <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-lg mb-6 border border-slate-700/50">
          <div className="h-10 w-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center font-bold text-white shadow-lg">
            {user?.username?.charAt(0).toUpperCase()}
          </div>
          <div className="text-left">
            <p className="text-sm font-semibold text-white">
              {user?.full_name || user?.username}
            </p>
            <p className="text-xs text-slate-400">{user?.role}</p>
          </div>
        </div>

        {/* Form Unlock */}
        <form onSubmit={handleUnlock} className="space-y-4">
          <div className="relative">
            <input
              type="password"
              placeholder="Masukkan Password..."
              className="w-full bg-slate-950/50 border border-slate-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-600"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !password}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
          >
            {isLoading ? (
              "Memverifikasi..."
            ) : (
              <>
                Buka Kunci <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-white/5">
          <button
            onClick={logout}
            className="text-xs text-slate-500 hover:text-red-400 transition-colors flex items-center justify-center gap-2 w-full"
          >
            <LogOut size={12} /> Bukan Anda? Logout
          </button>
        </div>
      </div>
    </div>
  );
}
