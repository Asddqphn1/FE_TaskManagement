import { useEffect, useState } from "react";
import { fetchClient } from "../lib/api";
import { Button, ConfirmationModal, Input } from "../components/ui";
import {
  Trash2,
  RefreshCw,
  ArrowLeft,
  Check,
  XCircle,
  ShieldAlert,
  Users,
  Plus,
  Briefcase,
} from "lucide-react";
import { Link } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [teams, setTeams] = useState([]);
  const [activeTab, setActiveTab] = useState("users");
  const [filterStatus, setFilterStatus] = useState("pending");
  const [selectedTeam, setSelectedTeam] = useState("");

  // State untuk Form Tim Baru
  const [newTeamData, setNewTeamData] = useState({ name: "", description: "" });

  const [modalConfig, setModalConfig] = useState({
    isOpen: false,
    type: null,
    data: null,
  });

  const loadData = async () => {
    try {
      const usersData = await fetchClient("/admin/users");
      // Sorting: Pending paling atas
      const sortedUsers = usersData.sort((a, b) =>
        a.is_active === b.is_active ? 0 : a.is_active ? 1 : -1
      );
      setUsers(sortedUsers);

      const logsData = await fetchClient("/admin/logs");
      setLogs(logsData);

      try {
        const teamsData = await fetchClient("/teams");
        setTeams(teamsData);
      } catch (err) {
        console.error("Gagal load teams:", err);
      }
    } catch (error) {
      console.error(error);
      toast.error("Gagal memuat data.");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredUsers = users.filter((u) => {
    if (filterStatus === "all") return true;
    if (filterStatus === "active") return u.is_active;
    if (filterStatus === "pending") return !u.is_active;
    return true;
  });

  // --- TRIGGER MODAL KONFIRMASI GANTI ROLE ---
  // Fungsi ini dipanggil saat dropdown berubah.
  // Kita simpan dulu userId dan role baru di state modal, jangan langsung fetch API.
  const openRoleChangeModal = (userId, newRole) => {
    setModalConfig({
      isOpen: true,
      type: "change_role",
      data: { userId, newRole },
    });
  };

  // --- EKSEKUTOR UTAMA (Dipanggil saat tombol konfirmasi di klik) ---
  const handleAction = async () => {
    const { type, data } = modalConfig;

    try {
      if (type === "approve") {
        if (!selectedTeam) {
          toast.error("Harap pilih Tim/Divisi untuk user ini!");
          return;
        }
        await fetchClient(`/admin/users/${data}/approve`, {
          method: "PUT",
          body: { team_id: selectedTeam },
        });
        toast.success("User disetujui & dimasukkan ke tim!");
      } else if (type === "reject") {
        await fetchClient(`/admin/users/${data}/reject`, { method: "DELETE" });
        toast.error("User ditolak dan dihapus.");
      } else if (type === "delete_user") {
        await fetchClient(`/admin/users/${data}`, { method: "DELETE" });
        toast.success("User dihapus permanent.");
      } else if (type === "clear_logs") {
        await fetchClient("/admin/logs", { method: "DELETE" });
        toast.success("Log bersih!");
      } else if (type === "create_team") {
        if (!newTeamData.name) {
          toast.error("Nama tim wajib diisi!");
          return;
        }
        await fetchClient("/teams", {
          method: "POST",
          body: {
            team_name: newTeamData.name,
            description: newTeamData.description,
          },
        });
        toast.success("Tim baru berhasil dibuat!");
        setNewTeamData({ name: "", description: "" });
      }
      // --- LOGIKA GANTI ROLE (Setelah Konfirmasi) ---
      else if (type === "change_role") {
        const { userId, newRole } = data;

        // Panggil API Update Role
        await fetchClient(`/admin/users/${userId}/role`, {
          method: "PUT",
          body: { newRole },
        });

        // Update State Lokal (Optimistic UI) agar tabel langsung berubah
        setUsers(
          users.map((u) => (u.user_id === userId ? { ...u, role: newRole } : u))
        );

        toast.success(`Role berhasil diubah menjadi ${newRole}`);
      }

      setModalConfig({ ...modalConfig, isOpen: false });
      setSelectedTeam("");
      loadData(); // Refresh data dari server untuk memastikan sinkronisasi
    } catch (error) {
      toast.error(error.message || "Gagal memproses tindakan");
    }
  };

  const openModal = (type, data = null) => {
    setModalConfig({ isOpen: true, type, data });
    setSelectedTeam("");
    if (type === "create_team") setNewTeamData({ name: "", description: "" });
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button
                variant="secondary"
                className="h-10 w-10 p-0 rounded-full flex items-center justify-center hover:bg-slate-100"
              >
                <ArrowLeft size={20} />
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Admin Control Panel
              </h1>
              <p className="text-slate-500 text-sm">
                Kelola User, Tim, & Keamanan Sistem
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            onClick={loadData}
            className="gap-2 text-xs h-9"
          >
            <RefreshCw size={14} /> Refresh Data
          </Button>
        </div>

        {/* Main Tabs */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="flex border-b border-slate-200">
            <button
              onClick={() => setActiveTab("users")}
              className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
                activeTab === "users"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              Manajemen Pengguna
            </button>
            <button
              onClick={() => setActiveTab("teams")}
              className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
                activeTab === "teams"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              Manajemen Tim
            </button>
            <button
              onClick={() => setActiveTab("logs")}
              className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
                activeTab === "logs"
                  ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50"
                  : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
              }`}
            >
              Audit Logs
            </button>
          </div>

          <div className="p-6">
            {/* --- TAB USERS --- */}
            {activeTab === "users" && (
              <div className="space-y-6">
                <div className="flex gap-2">
                  <button
                    onClick={() => setFilterStatus("pending")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === "pending"
                        ? "bg-orange-100 text-orange-700 ring-1 ring-orange-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    ⏳ Pending
                  </button>
                  <button
                    onClick={() => setFilterStatus("active")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === "active"
                        ? "bg-green-100 text-green-700 ring-1 ring-green-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    ✅ Active
                  </button>
                  <button
                    onClick={() => setFilterStatus("all")}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === "all"
                        ? "bg-blue-100 text-blue-700 ring-1 ring-blue-200"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    👥 Semua
                  </button>
                </div>

                <div className="overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 text-slate-700 font-semibold uppercase tracking-wider text-xs">
                      <tr>
                        <th className="p-4">User Info</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Tim (Divisi)</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td
                            colSpan="5"
                            className="p-8 text-center text-slate-500"
                          >
                            Tidak ada data user.
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => (
                          <tr
                            key={u.user_id}
                            className="hover:bg-slate-50 transition-colors"
                          >
                            <td className="p-4">
                              <div className="font-medium text-slate-900">
                                {u.full_name || u.username}
                              </div>
                              <div className="text-slate-500 text-xs">
                                @{u.username} • {u.email}
                              </div>
                            </td>

                            {/* --- KOLOM ROLE --- */}
                            <td className="p-4">
                              {u.role === "Admin" || !u.is_active ? (
                                // Jika Admin atau Pending, tampilkan badge statis (tidak bisa diubah)
                                <span
                                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                    u.role === "Manager"
                                      ? "bg-purple-50 text-purple-700 border-purple-200"
                                      : u.role === "Admin"
                                      ? "bg-slate-800 text-white border-slate-900"
                                      : "bg-blue-50 text-blue-700 border-blue-200"
                                  }`}
                                >
                                  {u.role}
                                </span>
                              ) : (
                                // Jika User Aktif & Bukan Admin, tampilkan Dropdown
                                <select
                                  value={u.role}
                                  onChange={(e) =>
                                    openRoleChangeModal(
                                      u.user_id,
                                      e.target.value
                                    )
                                  } // Trigger Modal Confirm
                                  className={`text-xs font-medium border rounded px-2 py-1 outline-none cursor-pointer transition-colors ${
                                    u.role === "Manager"
                                      ? "bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100"
                                      : "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                                  }`}
                                >
                                  <option value="Member">Member</option>
                                  <option value="Manager">Manager</option>
                                </select>
                              )}
                            </td>

                            <td className="p-4">
                              {u.team_name ? (
                                <div className="flex items-center gap-2 text-slate-700">
                                  <Users size={14} /> {u.team_name}
                                </div>
                              ) : (
                                <span className="text-slate-400 italic text-xs">
                                  Belum ada tim
                                </span>
                              )}
                            </td>
                            <td className="p-4">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                  u.is_active
                                    ? "bg-green-50 text-green-700 border-green-200"
                                    : "bg-orange-50 text-orange-700 border-orange-200"
                                }`}
                              >
                                {u.is_active ? "Active" : "Pending"}
                              </span>
                            </td>
                            <td className="p-4 flex justify-end gap-2">
                              {!u.is_active ? (
                                <>
                                  <Button
                                    onClick={() =>
                                      openModal("approve", u.user_id)
                                    }
                                    className="h-8 text-xs gap-1 bg-green-600 hover:bg-green-700 text-white shadow-sm"
                                  >
                                    <Check size={14} /> Setujui
                                  </Button>
                                  <Button
                                    onClick={() =>
                                      openModal("reject", u.user_id)
                                    }
                                    className="h-8 text-xs gap-1 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 shadow-sm"
                                  >
                                    <XCircle size={14} /> Tolak
                                  </Button>
                                </>
                              ) : (
                                <Button
                                  variant="secondary"
                                  disabled={u.role === "Admin"}
                                  className={`h-8 w-8 p-0 border-transparent transition-colors ${
                                    u.role === "Admin"
                                      ? "text-slate-300 cursor-not-allowed bg-slate-100"
                                      : "text-slate-400 hover:text-red-500 hover:bg-red-50 hover:border-red-100"
                                  }`}
                                  onClick={() => {
                                    if (u.role !== "Admin")
                                      openModal("delete_user", u.user_id);
                                  }}
                                >
                                  {u.role === "Admin" ? (
                                    <ShieldAlert size={16} />
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* --- TAB TEAMS --- */}
            {activeTab === "teams" && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <div className="text-sm text-slate-600">
                    <strong>Info:</strong> Tim digunakan untuk mengelompokkan
                    User & Tugas.
                  </div>
                  <Button
                    onClick={() => openModal("create_team")}
                    className="gap-2 text-xs shadow-md"
                  >
                    <Plus size={14} /> Buat Tim Baru
                  </Button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {teams.map((team) => (
                    <div
                      key={team.team_id}
                      className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                          <Briefcase size={20} />
                        </div>
                        <span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded-full">
                          ID: {team.team_id}
                        </span>
                      </div>
                      <h3 className="font-bold text-slate-900 text-lg">
                        {team.team_name}
                      </h3>
                      <p className="text-sm text-slate-500 line-clamp-2 mt-1 min-h-[40px]">
                        {team.description || "Tidak ada deskripsi."}
                      </p>
                      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center text-sm text-slate-600 gap-2">
                        <Users size={16} />
                        <span className="font-medium">
                          {team.member_count || 0} Anggota
                        </span>
                      </div>
                    </div>
                  ))}
                  {teams.length === 0 && (
                    <div className="col-span-full py-10 text-center text-slate-500">
                      Belum ada tim yang dibuat.
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* --- TAB LOGS --- */}
            {activeTab === "logs" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-slate-50 p-4 rounded-lg border border-slate-200">
                  <div className="text-sm text-slate-600">
                    <strong>Tip:</strong> Audit logs mencatat semua aktivitas
                    sensitif.
                  </div>
                  <Button
                    onClick={() => openModal("clear_logs")}
                    className="bg-red-600 hover:bg-red-700 text-white gap-2 text-xs"
                  >
                    <Trash2 size={14} /> Bersihkan Log
                  </Button>
                </div>
                <div className="bg-slate-900 text-slate-300 rounded-xl p-4 font-mono text-xs h-[500px] overflow-y-auto shadow-inner border border-slate-800 custom-scrollbar">
                  {logs.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-slate-600">
                      -- Log Kosong --
                    </div>
                  ) : (
                    logs.map((log) => (
                      <div
                        key={log.log_id}
                        className="mb-2 border-b border-slate-800 pb-2 hover:bg-slate-800/50 p-2 rounded transition-colors flex gap-3"
                      >
                        <span className="text-yellow-500 min-w-[140px]">
                          [{new Date(log.timestamp).toLocaleString()}]
                        </span>
                        <div className="flex-1">
                          <span className="text-blue-400 font-bold mr-2">
                            {log.action_type}
                          </span>
                          <span className="text-slate-400 mr-2">
                            by {log.user_id || "System"}
                          </span>
                          <span className="text-slate-200 block sm:inline mt-1 sm:mt-0">
                            {log.details}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- MODAL SERBAGUNA --- */}
      <ConfirmationModal
        isOpen={modalConfig.isOpen}
        onClose={() => setModalConfig({ ...modalConfig, isOpen: false })}
        onConfirm={handleAction}
        title={
          modalConfig.type === "approve"
            ? "Pilih Tim & Setujui"
            : modalConfig.type === "reject"
            ? "Tolak & Hapus User?"
            : modalConfig.type === "create_team"
            ? "Buat Tim Baru"
            : modalConfig.type === "change_role"
            ? "Konfirmasi Ubah Role"
            : modalConfig.type === "delete_user"
            ? "Hapus User Aktif?"
            : "Bersihkan Log?"
        }
        message={
          modalConfig.type === "approve" ? (
            <div className="space-y-3 pt-2">
              <p className="text-slate-600 text-sm">
                Pilih tim untuk user ini agar mereka dapat melihat tugas yang
                sesuai.
              </p>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                  Divisi / Tim
                </label>
                <select
                  className="w-full p-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white text-sm"
                  value={selectedTeam}
                  onChange={(e) => setSelectedTeam(e.target.value)}
                >
                  <option value="">-- Pilih Tim --</option>
                  {teams.map((t) => (
                    <option key={t.team_id} value={t.team_id}>
                      {t.team_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : modalConfig.type === "create_team" ? (
            <div className="space-y-4 pt-2">
              <Input
                label="Nama Tim"
                placeholder="Contoh: Tim IT Support"
                value={newTeamData.name}
                onChange={(e) =>
                  setNewTeamData({ ...newTeamData, name: e.target.value })
                }
                autoFocus
              />
              <Input
                label="Deskripsi (Opsional)"
                placeholder="Deskripsi tugas tim..."
                value={newTeamData.description}
                onChange={(e) =>
                  setNewTeamData({
                    ...newTeamData,
                    description: e.target.value,
                  })
                }
              />
            </div>
          ) : modalConfig.type === "change_role" ? (
            // Pesan Konfirmasi Role Baru
            `Apakah Anda yakin ingin mengubah role user ini menjadi "${modalConfig.data?.newRole}"? Akses user akan berubah sesuai role baru.`
          ) : modalConfig.type === "reject" ? (
            "Pendaftaran user ini akan dihapus permanen."
          ) : modalConfig.type === "delete_user" ? (
            "Akses user ini akan dicabut permanen."
          ) : (
            "Hapus semua log audit?"
          )
        }
        confirmText={
          modalConfig.type === "approve"
            ? "Simpan & Aktifkan"
            : modalConfig.type === "create_team"
            ? "Simpan Tim"
            : modalConfig.type === "change_role"
            ? "Ya, Ubah Role"
            : modalConfig.type === "reject"
            ? "Tolak"
            : modalConfig.type === "delete_user"
            ? "Hapus User"
            : "Bersihkan"
        }
        variant={
          // Warna tombol: Biru untuk Aksi Positif, Merah untuk Hapus/Reject
          modalConfig.type === "approve" ||
          modalConfig.type === "create_team" ||
          modalConfig.type === "change_role"
            ? "primary"
            : "danger"
        }
      />
    </div>
  );
}
