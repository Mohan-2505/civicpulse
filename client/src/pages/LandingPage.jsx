import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, CheckCircle2, Clock, MapPin, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { CivicPulseLogo } from "../components/Logo";

export function LandingPage() {
  const { t } = useTranslation();
  const { user } = useAuth();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-12">
      <section className="bg-gradient-to-br from-[#1E40AF] via-blue-800 to-teal-700 text-white rounded-3xl p-8 sm:p-14 shadow-xl">
        <div className="max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur px-3.5 py-1.5 rounded-full text-xs font-semibold text-teal-200">
            <CivicPulseLogo size={24} darkText={false} />
            <span>· {t("landing.badge")}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {t("landing.heroTitle")}
          </h1>
          <p className="text-base sm:text-lg text-blue-100">{t("landing.heroDesc")}</p>
          <p className="text-sm font-bold text-teal-300 tracking-wide">{t("tagline")}</p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              to={user ? (user.role === "citizen" ? "/report" : "/admin") : "/login"}
              className="inline-flex items-center gap-2 bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold px-6 py-3.5 rounded-xl text-sm shadow-lg transition"
            >
              {t("landing.reportBtn")}
              <ArrowRight className="w-4 h-4" />
            </Link>
            {!user && (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center bg-white text-[#1E40AF] font-bold px-5 py-3.5 rounded-xl text-sm hover:bg-blue-50 transition"
                >
                  {t("landing.citizenLoginBtn")}
                </Link>
                <Link
                  to="/admin-login"
                  className="text-xs font-semibold text-blue-100 underline underline-offset-4 hover:text-white px-2"
                >
                  {t("landing.deptLoginLink")}
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
          <MapPin className="w-8 h-8 text-[#1E40AF]" />
          <h2 className="font-bold text-slate-900">Center-Pin Map Picker</h2>
          <p className="text-sm text-slate-600">
            Drag the map under the fixed pin, auto-detect address via OpenStreetMap, or pick from Saved Addresses.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
          <ShieldCheck className="w-8 h-8 text-teal-600" />
          <h2 className="font-bold text-slate-900">Automated Dept Routing</h2>
          <p className="text-sm text-slate-600">
            Electricity, Water, Road, Sanitation, and Streetlight issues route strictly to their department admin.
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-2">
          <Clock className="w-8 h-8 text-amber-600" />
          <h2 className="font-bold text-slate-900">Live SLA Countdowns</h2>
          <p className="text-sm text-slate-600">
            Every category has a configured SLA deadline with live countdowns and automatic overdue flagging.
          </p>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-600" />
          <span className="text-sm font-medium text-slate-700">
            Available in English, हिन्दी, and ಕನ್ನಡ.
          </span>
        </div>
        <Link to="/register" className="text-sm font-bold text-[#1E40AF] hover:underline">
          {t("nav.register")} →
        </Link>
      </section>
    </div>
  );
}
