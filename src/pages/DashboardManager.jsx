import { useEffect, useState } from "react";
import { fetchClient } from "../lib/api";
import { useAuth } from "../context/AuthContext";
import {
  Plus,
  LogOut,
  LayoutDashboard,
  CheckCircle,
  User,
  Users,
  Clock,
  PlayCircle,
  BarChart3,
  Search,
  X,
} from "lucide-react";
import { Button, Input, Badge, ConfirmationModal } from "../components/ui";
import toast from "react-hot-toast";
import { Lock } from "lucide-react";

export default function DashboardManager() {
  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [showForm, setShowForm] = useState(false);

  // State Filter & Search
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);

  const { user, logout, lockSession } = useAuth(); 

  const loadData = async () => {
    try {
      const tasksData = await fetchClient("/tasks");
      setTasks(tasksData);
      const membersData = await fetchClient("/teams/members");
      setMembers(membersData);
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

  const handleCreate = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const payload = Object.fromEntries(formData);
    try {
      await fetchClient("/tasks", { method: "POST", body: payload });
      toast.success("Tugas berhasil dibuat & ditugaskan!");
      setShowForm(false);
      loadData();
      e.target.reset();
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await fetchClient(`/tasks/${id}/status`, {
        method: "PUT",
        body: { status },
      });
      toast.success(`Status: ${status}`);
      loadData();
    } catch (error) {
      toast.error(error.message);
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
            <span>Task Manager</span>
          </div>
          <div className="flex items-center gap-4">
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

            {/* TOMBOL LIHAT TIM */}
            <button
              onClick={() => setIsTeamModalOpen(true)}
              className="ml-2 p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
              title="Lihat Anggota Tim"
            >
              <Users size={20} />
            </button>

            <button
              onClick={lockSession}
              className="ml-2 p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-all"
              title="Kunci Layar (Lock Screen)"
            >
              <Lock size={20} />
            </button>

            <button
              onClick={() => setIsLogoutModalOpen(true)}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-slate-900 mb-6">
            Dashboard Manager
          </h1>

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

              {/* TOMBOL CREATE TASK - KHUSUS MANAGER */}
              <Button
                onClick={() => setShowForm(!showForm)}
                className="gap-2 shadow-md shrink-0"
              >
                <Plus size={18} />{" "}
                <span className="hidden sm:inline">Tugas Baru</span>
              </Button>
            </div>
          </div>
        </div>

        {/* FORM CREATE TASK */}
        {showForm && (
          <div className="mb-8 bg-white p-6 rounded-xl border border-slate-200 shadow-lg animate-fade-in-down">
            <h3 className="text-lg font-bold text-slate-900 mb-4">
              Buat Tugas Baru
            </h3>
            <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
              <Input name="title" label="Judul Tugas" required />
              <Input name="due_date" label="Tenggat Waktu" type="date" />

              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Tugaskan Kepada
                </label>
                <select
                  name="assignee_id"
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">-- Pilih Anggota Tim --</option>
                  {members.map((m) => (
                    <option key={m.user_id} value={m.user_id}>
                      {m.full_name} (@{m.username})
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <Input
                  name="description"
                  label="Deskripsi"
                  placeholder="Detail pekerjaan..."
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowForm(false)}
                >
                  Batal
                </Button>
                <Button type="submit">Simpan & Tugaskan</Button>
              </div>
            </form>
          </div>
        )}

        {/* TASK LIST */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => {
            // LOGIKA CEK OVERDUE
            const isOverdue =
              task.due_date &&
              new Date() >
                new Date(new Date(task.due_date).setHours(23, 59, 59, 999)) &&
              task.status !== "Done";

            return (
              <div
                key={task.task_id}
                className={`group flex flex-col justify-between rounded-xl border p-5 shadow-sm transition-all hover:shadow-md ${
                  task.status === "Done"
                    ? "bg-slate-50 border-slate-200 opacity-75"
                    : isOverdue
                    ? "bg-red-50 border-red-200"
                    : "bg-white border-slate-200 hover:border-primary-200"
                }`}
              >
                <div>
                  <div className="mb-3 flex items-start justify-between">
                    {isOverdue ? (
                      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800">
                        Tidak Selesai (Telat)
                      </span>
                    ) : (
                      <Badge status={task.status} />
                    )}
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
                  </div>
                  <p className="line-clamp-2 text-sm text-slate-500 mb-4">
                    {task.description || "Tidak ada deskripsi."}
                  </p>
                  {task.due_date && (
                    <div
                      className={`flex items-center gap-2 text-xs ${
                        isOverdue ? "text-red-600 font-bold" : "text-slate-400"
                      }`}
                    >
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
                  {isOverdue ? (
                    <div className="text-center text-xs font-bold text-red-600 py-2 bg-red-100 rounded flex items-center justify-center gap-2">
                      <X size={14} /> Waktu Habis
                    </div>
                  ) : (
                    <>
                      {task.status === "To Do" && (
                        <Button
                          onClick={() =>
                            handleUpdateStatus(task.task_id, "In Progress")
                          }
                          variant="secondary"
                          className="w-full text-xs h-8 gap-2 border-blue-200 text-blue-700 hover:bg-blue-50"
                        >
                          <PlayCircle size={14} /> Mulai Kerjakan
                        </Button>
                      )}
                      {task.status === "In Progress" && (
                        <Button
                          onClick={() =>
                            handleUpdateStatus(task.task_id, "Done")
                          }
                          className="w-full text-xs h-8 gap-2 bg-green-600 hover:bg-green-700 text-white"
                        >
                          <CheckCircle size={14} /> Selesai
                        </Button>
                      )}
                      {task.status === "Done" && (
                        <div className="text-center text-xs font-medium text-green-600 py-1 bg-green-50 rounded flex items-center justify-center gap-2">
                          <CheckCircle size={14} /> Tugas Selesai
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* MODAL DAFTAR ANGGOTA TIM */}
      {isTeamModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-xl shadow-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-2">
                <Users className="text-primary-600" size={20} />
                <h3 className="font-bold text-lg text-slate-800">
                  Anggota Tim
                </h3>
              </div>
              <button
                onClick={() => setIsTeamModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-4 max-h-[60vh] overflow-y-auto">
              {members.length > 0 ? (
                <div className="grid gap-3">
                  {members.map((member) => (
                    <div
                      key={member.user_id}
                      className="flex items-center justify-between p-3 rounded-lg border border-slate-100 hover:border-slate-200 hover:bg-slate-50 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-primary-100 to-blue-100 flex items-center justify-center text-primary-700 font-bold border border-white shadow-sm">
                          {member.full_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            {member.full_name}
                          </p>
                          <p className="text-xs text-slate-500">
                            @{member.username}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          member.role === "manager"
                            ? "bg-purple-100 text-purple-700"
                            : "bg-blue-100 text-blue-700"
                        }`}
                      >
                        {member.role}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  Belum ada anggota tim lain.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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
