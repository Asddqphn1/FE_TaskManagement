import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { fetchClient } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Input, Button } from "../components/ui";
import { AlertCircle, Clock } from "lucide-react";
import toast from "react-hot-toast";

export default function Login() {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // State untuk Countdown (dalam detik)
  const [countdown, setCountdown] = useState(0);

  const { login } = useAuth();
  const navigate = useNavigate();

  // --- LOGIKA TIMER HITUNG MUNDUR ---
  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setTimeout(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else {
      if (errorMessage.includes("Tunggu")) {
        setErrorMessage("");
      }
    }
    return () => clearTimeout(timer);
  }, [countdown, errorMessage]);

  // Helper: Format detik ke MM:SS biar enak dilihat
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage("");

    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    if (!data.username || !data.password) {
      toast.error("Username dan Password wajib diisi!");
      setIsLoading(false);
      return;
    }

    try {
      const res = await fetchClient("/auth/login", {
        method: "POST",
        body: data,
      });

      toast.success("Login Berhasil!");
      login(res.token, res.user);
      navigate("/dashboard");
    } catch (error) {
      console.error("Login Error:", error);
      const msg = error.message || "Terjadi kesalahan.";

      // 1. Cek Rate Limit (429) - SINKRONISASI DI SINI
      if (
        msg.toLowerCase().includes("terlalu banyak") ||
        msg.toLowerCase().includes("too many")
      ) {
        // Backend set 15 menit -> Frontend harus 15 * 60 = 900 detik
        setCountdown(15 * 60);

        const errorText = "Akun dikunci sementara. Silakan tunggu 15 menit.";
        setErrorMessage(errorText);

        toast.error(errorText, {
          icon: "⏳",
          duration: 5000,
        });
      } else if (msg.toLowerCase().includes("belum disetujui")) {
        setErrorMessage(msg);
        toast.error(msg);
      } else {
        setErrorMessage("Username atau Password salah.");
        toast.error("Gagal masuk. Cek username/password.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-10 shadow-xl border border-slate-100">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">Task Manager</h2>
          <p className="mt-2 text-sm text-slate-500">
            Masuk untuk mengelola produktivitas Anda.
          </p>
        </div>

        {/* ALERT MERAH / KUNING */}
        {errorMessage && (
          <div
            className={`flex items-start gap-3 p-4 rounded-lg text-sm ${
              countdown > 0
                ? "bg-orange-50 text-orange-800 border border-orange-200"
                : "bg-red-50 text-red-600 border border-red-100"
            }`}
          >
            {countdown > 0 ? <Clock size={20} /> : <AlertCircle size={20} />}
            <span>{errorMessage}</span>
          </div>
        )}

        <form className="space-y-6" onSubmit={handleSubmit}>
          <Input
            id="username"
            name="username"
            label="Username"
            placeholder="Contoh: admin"
            autoComplete="username"
            required
            // Matikan input saat kena penalty waktu
            disabled={isLoading || countdown > 0}
          />

          <Input
            id="password"
            name="password"
            label="Password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
            disabled={isLoading || countdown > 0}
          />

          <Button
            type="submit"
            className={`w-full transition-all active:scale-95 flex items-center justify-center ${
              countdown > 0
                ? "opacity-70 cursor-not-allowed bg-slate-400 hover:bg-slate-400"
                : ""
            }`}
            disabled={isLoading || countdown > 0}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Memproses...
              </span>
            ) : countdown > 0 ? (
              <span className="font-mono font-bold flex items-center gap-2">
                <Clock size={18} />
                {/* Tampilkan format MM:SS biar profesional */}
                Coba lagi dalam {formatTime(countdown)}
              </span>
            ) : (
              "Masuk ke Dashboard"
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500">
          Belum punya akun?{" "}
          <Link
            to="/register"
            className="text-primary-600 hover:underline hover:text-primary-700 font-medium"
          >
            Daftar sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}
