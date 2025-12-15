import { createContext, useContext, useState, useEffect } from "react";
import { fetchClient } from "../lib/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // PERBAIKAN: Ambil data user langsung saat inisialisasi state
  // Ini mencegah "flash" logout saat halaman di-refresh
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [isLocked, setIsLocked] = useState(false);

  // LOGIC LOGIN
  const login = (newToken, newUser) => {
    setToken(newToken);
    setUser(newUser);
    setIsLocked(false);
    localStorage.setItem("token", newToken);
    localStorage.setItem("user", JSON.stringify(newUser));
  };

  // LOGIC LOGOUT
  const logout = () => {
    setToken(null);
    setUser(null);
    setIsLocked(false);
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  // LOGIC LOCK SESSION
  const lockSession = () => {
    setIsLocked(true);
  };

  const unlockSession = async (password) => {
    try {
      const res = await fetchClient("/auth/login", {
        method: "POST",
        body: { username: user.username, password: password },
      });

      setIsLocked(false);
      if (res.token) {
        setToken(res.token);
        localStorage.setItem("token", res.token);
      }
      return true;
    } catch (error) {
      throw new Error("Password salah!");
    }
  };

  // LOGIC AUTO LOCK (IDLE TIMER)
  useEffect(() => {
    if (!user || isLocked) return;

    // Set Timeout 10 Menit (Ganti angka 10 jika ingin ubah durasi)
    const TIMEOUT_MS = 10 * 60 * 1000;
    let timeoutId;

    const handleActivity = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        console.log("Session Timeout: Locking screen...");
        lockSession();
      }, TIMEOUT_MS);
    };

    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("keydown", handleActivity);
    window.addEventListener("click", handleActivity);

    handleActivity(); // Mulai timer

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("click", handleActivity);
    };
  }, [user, isLocked]);

  // VARIABEL PENTING: Cek apakah user sudah login
  // Token ada & User ada = Authenticated
  const isAuthenticated = !!token && !!user;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated, // <--- INI WAJIB ADA AGAR APP.JSX TIDAK ERROR
        login,
        logout,
        isLocked,
        lockSession,
        unlockSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
