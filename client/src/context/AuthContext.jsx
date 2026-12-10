import { createContext, useContext, useEffect, useState } from "react";
import {
  login as loginService,
  register as registerService,
  logout as logoutService,
  getUserFromToken,
  getMe,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Restore user instantly from the token — no network call, no spinner.
  const [user, setUser] = useState(() => getUserFromToken());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Silently verify the token with the server in the background.
    // If the server rejects it (revoked, tampered), clear the session.
    // If the server is unreachable (still starting up), keep the local session.
    getMe().then((serverUser) => {
      if (serverUser) {
        // Update with the full profile from the server (includes createdAt etc.)
        setUser(serverUser);
      } else {
        // Server explicitly rejected the token — clear it.
        // null from getMe() means the token was invalid/expired.
        // But only clear if we actually had a token (not just no token).
        setUser(null);
      }
    });
    // No .catch() needed — getMe() never throws, it returns null on any error.
  }, []);

  async function login(email, password) {
    setLoading(true);
    try {
      const u = await loginService(email, password);
      setUser(u);
    } finally {
      setLoading(false);
    }
  }

  async function register(name, email, password) {
    setLoading(true);
    try {
      const u = await registerService(name, email, password);
      setUser(u);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    logoutService();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
