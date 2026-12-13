import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("civicpulse_user") || "null");
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("civicpulse_token");
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest("/api/auth/me")
      .then((res) => {
        setUser(res.user);
        localStorage.setItem("civicpulse_user", JSON.stringify(res.user));
      })
      .catch(() => {
        localStorage.removeItem("civicpulse_token");
        localStorage.removeItem("civicpulse_user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  function saveAuth(token, nextUser) {
    localStorage.setItem("civicpulse_token", token);
    localStorage.setItem("civicpulse_user", JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function logout() {
    localStorage.removeItem("civicpulse_token");
    localStorage.removeItem("civicpulse_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, saveAuth, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
