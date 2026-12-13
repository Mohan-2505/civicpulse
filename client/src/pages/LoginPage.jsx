import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { CivicPulseLogo } from "../components/Logo";

export function LoginPage({ isAdminLogin = false }) {
  const { t } = useTranslation();
  const { saveAuth } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      saveAuth(data.token, data.user);
      if (data.user.role === "admin" || data.user.role === "super_admin") {
        navigate("/admin");
      } else {
        navigate("/my-complaints");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 space-y-5">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <CivicPulseLogo size={40} />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {isAdminLogin ? t("auth.deptLoginTitle") : t("auth.citizenLoginTitle")}
          </h1>
          <p className="text-xs text-slate-500">{t("tagline")}</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl p-3">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("auth.email")}
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 focus:border-[#1E40AF]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("auth.password")}
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 focus:border-[#1E40AF]"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#1E40AF] hover:bg-blue-900 disabled:opacity-60 text-white font-bold py-3 rounded-xl text-sm transition"
          >
            {submitting ? "..." : t("auth.signIn")}
          </button>
        </form>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 space-y-1">
          <p className="font-bold text-slate-800">{t("auth.demoCreds")}:</p>
          {isAdminLogin ? (
            <>
              <p>Electricity: <code>electricity@admin.com</code> / <code>Admin@123</code></p>
              <p>Water: <code>water@admin.com</code> / <code>Admin@123</code></p>
              <p>Road: <code>road@admin.com</code> / <code>Admin@123</code></p>
              <p>Sanitation: <code>sanitation@admin.com</code> / <code>Admin@123</code></p>
              <p>Streetlight: <code>streetlight@admin.com</code> / <code>Admin@123</code></p>
              <p>Super Admin: <code>super@admin.com</code> / <code>Super@123</code></p>
            </>
          ) : (
            <p>Citizen: <code>citizen@civicpulse.in</code> / <code>Citizen@123</code></p>
          )}
        </div>

        {!isAdminLogin && (
          <p className="text-center text-xs text-slate-600">
            {t("auth.noAccount")}{" "}
            <Link to="/register" className="font-bold text-[#1E40AF] hover:underline">
              {t("nav.register")}
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
