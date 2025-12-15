import { useState, useEffect } from "react"; // Tambah useEffect
import { useNavigate, Link } from "react-router-dom";
import { fetchClient } from "../lib/api";
import { Input, Button } from "../components/ui";
import toast from "react-hot-toast";

export default function Register() {
  const [isLoading, setIsLoading] = useState(false);
  const [teams, setTeams] = useState([]); // 1. State untuk simpan data tim
  const navigate = useNavigate();

  // 2. Ambil data tim saat halaman dibuka
  useEffect(() => {
    const loadTeams = async () => {
      try {
        // Pastikan endpoint GET /teams di backend bersifat PUBLIC (tidak butuh token)
        // atau backend mengizinkan akses ini.
        const data = await fetchClient("/teams");
        setTeams(data);
      } catch (error) {
        console.error("Gagal memuat daftar tim:", error);
        // Jangan block user, biarkan kosong dulu atau tampilkan notif kecil
      }
    };
    loadTeams();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);

    try {
      // Pastikan backend controller register kamu menerima 'team_id'
      await fetchClient("/auth/register", { method: "POST", body: data });
      toast.success("Registrasi berhasil! Tunggu persetujuan Admin.");
      navigate("/login");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md space-y-6 rounded-2xl bg-white p-8 shadow-xl border border-slate-100">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900">Gabung Tim</h2>
          <p className="text-sm text-slate-500 mt-2">
            Daftarkan akun kerja Anda.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <Input
            name="full_name"
            label="Nama Lengkap"
            placeholder="Budi Santoso"
            required
          />
          <Input
            name="username"
            label="Username"
            placeholder="budi.it"
            required
          />
          <Input
            name="email"
            label="Email Kantor"
            type="email"
            placeholder="budi@perusahaan.com"
            required
          />

          <div className="grid grid-cols-2 gap-4">
            {/* ROLE */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">
                Peran
              </label>
              <select
                name="role"
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="Member">Staf (Member)</option>
                <option value="Manager">Manajer</option>
              </select>
            </div>

            {/* 🔥 DIVISI / TIM (SUDAH DINAMIS) 🔥 */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-700">
                Divisi
              </label>
              <select
                name="division" // Ganti 'division' jadi 'team_id' biar sesuai DB
                className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500"
                required
              >
                <option value="">-- Pilih Tim --</option>
                {/* Looping data teams dari database */}
                {teams.length > 0 ? (
                  teams.map((team) => (
                    <option key={team.team_id} value={team.team_id}>
                      {team.team_name}
                    </option>
                  ))
                ) : (
                  <option disabled>Memuat data tim...</option>
                )}
              </select>
            </div>
          </div>

          <Input
            name="password"
            label="Password"
            type="password"
            placeholder="••••••••"
            required
          />

          <Button type="submit" className="w-full mt-4" disabled={isLoading}>
            {isLoading ? "Memproses..." : "Daftar Sekarang"}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-500">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            className="text-primary-600 hover:underline font-medium"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
