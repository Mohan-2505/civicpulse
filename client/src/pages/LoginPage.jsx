import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { CivicPulseLogo } from "../components/Logo";

export function LoginPage({ isAdminLogin = false }) {
  const { t } = useTranslation();
  const { saveAuth } = useAuth();
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [googleClientId, setGoogleClientId] = useState(
    import.meta.env.VITE_GOOGLE_CLIENT_ID || ""
  );
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdminLogin) return;
    let active = true;
    apiRequest("/api/auth/google-config")
      .then((res) => {
        if (active && res.clientId) setGoogleClientId(res.clientId);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdminLogin]);

  useEffect(() => {
    if (isAdminLogin || !googleClientId || !googleBtnRef.current) return;

    function initGoogle() {
      if (!window.google?.accounts?.id || !googleBtnRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          setError("");
          try {
            const data = await apiRequest("/api/auth/google", {
              method: "POST",
              body: JSON.stringify({ idToken: response.credential }),
            });
            saveAuth(data.token, data.user);
            navigate("/my-complaints");
          } catch (err) {
            setError(err.message);
          }
        },
      });
      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: 340,
        text: "continue_with",
      });
    }

    if (window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = initGoogle;
    document.head.appendChild(script);
  }, [isAdminLogin, googleClientId, navigate, saveAuth]);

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
              {t("auth.email")} <span className="text-red-600">*</span>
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
              {t("auth.password")} <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-slate-300 rounded-xl pl-3.5 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 focus:border-[#1E40AF]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? t("auth.hidePassword") : t("auth.showPassword")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="btn-tactile w-full bg-[#0F766E] hover:bg-[#0D655E] dark:bg-[#14B8A6] dark:text-slate-950 disabled:opacity-60 text-white font-bold py-3 rounded-full text-sm transition"
          >
            {submitting ? "..." : t("auth.signIn")}
          </button>
        </form>

        {!isAdminLogin && (
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="h-px bg-slate-200 flex-1" />
              <span className="text-[11px] font-semibold uppercase text-slate-400">
                {t("auth.orDivider")}
              </span>
              <div className="h-px bg-slate-200 flex-1" />
            </div>

            {googleClientId ? (
              <div ref={googleBtnRef} className="flex justify-center" />
            ) : (
              <button
                type="button"
                onClick={async () => {
                  setError("");
                  try {
                    const res = await apiRequest("/api/auth/google-config");
                    if (res.clientId) {
                      setGoogleClientId(res.clientId);
                      return;
                    }
                  } catch {}
                  setError(t("auth.googleNotConfigured"));
                }}
                className="w-full inline-flex items-center justify-center gap-2.5 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold py-2.5 rounded-xl text-sm transition"
              >
                <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"/>
                  <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
                  <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/>
                  <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.4-.4-3.5z"/>
                </svg>
                {t("auth.continueWithGoogle")}
              </button>
            )}
          </div>
        )}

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
