import { Link, useNavigate } from "react-router-dom";
import { ShieldX, ArrowLeft, Home } from "lucide-react";
import { Button } from "../components/ui";

export default function Forbidden() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-red-100/50 rounded-full blur-3xl opacity-60"></div>
        <div className="absolute top-[20%] right-[10%] w-[40%] h-[40%] bg-orange-100/50 rounded-full blur-3xl opacity-60"></div>
      </div>

      <div className="relative z-10 max-w-lg w-full bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-8 text-center animate-fade-in-up">
        <div className="flex justify-center mb-6">
          <div className="relative">
            <div className="absolute inset-0 bg-red-100 rounded-full animate-ping opacity-75"></div>
            <div className="relative bg-red-50 p-6 rounded-full text-red-600 ring-1 ring-red-100 shadow-sm">
              <ShieldX size={48} />
            </div>
          </div>
        </div>

        <h1 className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-red-500 to-orange-600 mb-2 tracking-tighter">
          403
        </h1>

        <h2 className="text-2xl font-bold text-slate-800 mb-3">
          Stop! Area Terlarang
        </h2>

        <p className="text-slate-500 mb-8 leading-relaxed">
          Waduh, sepertinya Anda tersesat. Akun Anda tidak memiliki izin "Access
          Card" untuk masuk ke ruangan ini.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            onClick={() => navigate(-1)}
            variant="secondary"
            className="gap-2 justify-center hover:bg-slate-100"
          >
            <ArrowLeft size={18} /> Balik Aja
          </Button>

          <Link to="/dashboard" className="w-full sm:w-auto">
            <Button className="w-full gap-2 justify-center bg-gradient-to-r from-red-600 to-orange-600 hover:shadow-lg hover:shadow-red-500/30 border-none">
              <Home size={18} /> Ke Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
