import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role === "Admin") {
      navigate("/dashboard-admin");
    } else if (user?.role === "Manager") {
      navigate("/dashboard-manager");
    } else if (user?.role === "Member") {
      navigate("/dashboard-member");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="animate-pulse flex flex-col items-center">
        <div className="h-12 w-12 bg-slate-200 rounded-full mb-4"></div>
        <div className="h-4 w-32 bg-slate-200 rounded"></div>
        <p className="mt-2 text-slate-400 text-sm">
          Mengalihkan ke dashboard...
        </p>
      </div>
    </div>
  );
}
