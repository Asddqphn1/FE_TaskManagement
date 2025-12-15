import { useEffect, useState } from "react";
import { fetchClient } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import {
  LogOut,
  LayoutDashboard,
  Trash2,
  CheckCircle,
  Shield,
  User,
  Clock,
  BarChart3,
  Search,
  X,
} from "lucide-react";
import { Button, Badge, ConfirmationModal } from "../components/ui";
import toast from "react-hot-toast";
import { Lock } from "lucide-react";

export default function DashboardAdmin() {
  const [tasks, setTasks] = useState([]);

  // State Filter & Search
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State
  const [deleteId, setDeleteId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const { user, logout, lockSession } = useAuth();

  const loadData = async () => {
    try {
      const tasksData = await fetchClient("/tasks");
      setTasks(tasksData);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = {
    total: tasks.length,
    pending: tasks.filter((t) => t.status !== "Done").length,
    done: tasks.filter((t) => t.status === "Done").length,
  };

  // LOGIKA FILTER GANDA
  const filteredTasks = tasks.filter((task) => {
    const matchStatus =
      filter === "all"
        ? true
        : filter === "done"
        ? task.status === "Done"
        : task.status !== "Done";

    const matchSearch = task.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());

    return matchStatus && matchSearch;
  });

  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await fetchClient(`/tasks/${deleteId}`, { method: "DELETE" });
      toast.success("Tugas berhasil dihapus");
      setDeleteId(null);
      loadData();
    } catch (error) {
      toast.error(error.message || "Gagal menghapus tugas");
    } finally {
      setIsDeleting(false);
      setDeleteId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <nav className="sticky top-0 z-20 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 font-bold text-slate-900 text-lg">
            <div className="p-1.5 bg-primary-50 rounded-lg text-primary-600">
              <LayoutDashboard size={20} />
            </div>
            <span>Task Manager (Admin)</span>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/admin">
              <Button
                variant="primary"
                className="hidden sm:flex gap-2 bg-slate-900 hover:bg-slate-800 text-xs h-9 px-3"
              >
                <Shield size={14} /> Admin Panel
              </Button>
            </Link>
            <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-slate-900 leading-none">
                  Halo, {user?.username}
                </p>
                <p className="text-xs text-slate-500 mt-1 font-medium bg-slate-100 px-2 py-0.5 rounded-full inline-block">
                  {user?.role}
                </p>
              </div>
              <div className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 border border-primary-200">
                <User size={18} />
              </div>
            </div>
            <button
              onClick={lockSession}
              className="ml-2 p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
              title="Kunci Layar (Lock Screen)"
            >
              <Lock size={20} />
            </button>
            <button
              onClick={() => setIsLogoutModalOpen(true)}
              className="ml-2 p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* HEADER & STATS */}
        <div className="mb-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                <BarChart3 size={24} />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">
                  Total Tugas
                </p>
                <h3 className="text-2xl font-bold text-slate-900">
                  {stats.total}
                </h3>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-orange-50 text-orange-600 rounded-lg">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">
                  Perlu Dikerjakan
                </p>
                <h3 className="text-2xl font-bold text-slate-900">
                  {stats.pending}
                </h3>
              </div>
            </div>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
              <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-slate-500 text-sm font-medium">Selesai</p>
                <h3 className="text-2xl font-bold text-slate-900">
                  {stats.done}
                </h3>
              </div>
            </div>
          </div>

          {/* TOOLBAR */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
            <div className="flex bg-slate-100 p-1 rounded-lg w-full md:w-auto">
              <button
                onClick={() => setFilter("all")}
                className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  filter === "all"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setFilter("todo")}
                className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  filter === "todo"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Belum Selesai
              </button>
              <button
                onClick={() => setFilter("done")}
                className={`flex-1 md:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                  filter === "done"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Selesai
              </button>
            </div>

            <div className="flex w-full md:w-auto gap-3">
              <div className="relative flex-1 md:w-64">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={18}
                />
                <input
                  type="text"
                  placeholder="Cari tugas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* TASK LIST */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
            <div
              key={task.task_id}
              className={`group flex flex-col justify-between rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${
                task.status === "Done"
                  ? "bg-slate-50 border-slate-200 opacity-75"
                  : "bg-white border-slate-200 hover:border-primary-200"
              }`}
            >
              <div>
                <div className="mb-3 flex items-start justify-between">
                  <Badge status={task.status} />
                  {/* ADMIN BISA DELETE */}
                  <button
                    onClick={() => setDeleteId(task.task_id)}
                    className="text-slate-300 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                    title="Hapus Tugas"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <h3
                  className={`mb-2 text-lg font-bold ${
                    task.status === "Done"
                      ? "text-slate-500 line-through"
                      : "text-slate-900"
                  }`}
                >
                  {task.title}
                </h3>

                <div className="text-xs text-slate-500 mb-2 flex items-center gap-1">
                  <User size={12} />
                  {task.assignee_name ? (
                    <span className="font-medium text-slate-700">
                      {task.assignee_name}
                    </span>
                  ) : (
                    <span className="italic">Belum ditugaskan</span>
                  )}
                  {/* Tambahan Info Tim untuk Admin */}
                  <span className="ml-1 px-1 bg-slate-100 rounded text-slate-500 font-semibold">
                    {task.team_name}
                  </span>
                </div>

                <p className="line-clamp-2 text-sm text-slate-500 mb-4">
                  {task.description || "Tidak ada deskripsi."}
                </p>

                {task.due_date && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <Clock size={12} /> Tenggat:{" "}
                    {new Date(task.due_date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </div>
                )}
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <div className="w-full text-center py-1.5 text-xs font-medium text-slate-500 bg-slate-100 rounded-lg">
                  Status Saat Ini:{" "}
                  <span className="text-slate-700 font-bold">
                    {task.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <ConfirmationModal
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        title="Hapus Tugas?"
        message="Yakin hapus tugas ini?"
        confirmText="Hapus"
        variant="danger"
        isLoading={isDeleting}
      />
      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={logout}
        title="Konfirmasi Keluar"
        message="Yakin ingin keluar?"
        confirmText="Keluar"
        variant="danger"
      />
    </div>
  );
}
