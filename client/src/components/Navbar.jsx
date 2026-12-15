import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Globe, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { changeLanguage } from "../i18n";
import { CivicPulseLogo } from "./Logo";

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const deptSubtitle =
    user?.role === "admin" && user?.department
      ? `CivicPulse · ${t(`categories.${user.department}`, user.department)}`
      : user?.role === "super_admin"
      ? `CivicPulse · ${t("nav.superAdmin")}`
      : "";

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <CivicPulseLogo subtitle={deptSubtitle} />
        </Link>

        <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-slate-700">
          <Link to="/" className="hover:text-[#1E40AF]">
            {t("nav.home")}
          </Link>
          {user?.role === "citizen" && (
            <>
              <Link to="/report" className="hover:text-[#1E40AF]">
                {t("nav.reportIssue")}
              </Link>
              <Link to="/my-complaints" className="hover:text-[#1E40AF]">
                {t("nav.myComplaints")}
              </Link>
              <Link to="/escalate" className="hover:text-[#1E40AF]">
                {t("nav.escalateAdmin")}
              </Link>
            </>
          )}
          {(user?.role === "admin" || user?.role === "super_admin") && (
            <Link to="/admin" className="hover:text-[#1E40AF]">
              {user.role === "super_admin" ? t("nav.superAdmin") : t("nav.adminDashboard")}
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-100 rounded-lg px-2.5 py-1.5">
            <Globe className="w-4 h-4 text-[#1E40AF]" />
            <select
              aria-label="Language"
              value={i18n.language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="kn">ಕನ್ನಡ</option>
            </select>
          </div>

          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-600 bg-blue-50 px-2.5 py-1 rounded-full">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t("nav.logout")}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs font-semibold text-[#1E40AF] px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                {t("nav.citizenLogin")}
              </Link>
              <Link
                to="/admin-login"
                className="text-xs font-semibold bg-[#1E40AF] text-white px-3.5 py-2 rounded-lg hover:bg-blue-900"
              >
                {t("nav.deptLogin")}
              </Link>
            </div>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2 text-sm">
          <Link to="/" onClick={() => setOpen(false)} className="block py-1.5 font-medium">
            {t("nav.home")}
          </Link>
          {user?.role === "citizen" && (
            <>
              <Link to="/report" onClick={() => setOpen(false)} className="block py-1.5 font-medium">
                {t("nav.reportIssue")}
              </Link>
              <Link to="/my-complaints" onClick={() => setOpen(false)} className="block py-1.5 font-medium">
                {t("nav.myComplaints")}
              </Link>
              <Link to="/escalate" onClick={() => setOpen(false)} className="block py-1.5 font-medium">
                {t("nav.escalateAdmin")}
              </Link>
            </>
          )}
          {(user?.role === "admin" || user?.role === "super_admin") && (
            <Link to="/admin" onClick={() => setOpen(false)} className="block py-1.5 font-medium">
              {t("nav.adminDashboard")}
            </Link>
          )}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <select
              value={i18n.language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="border border-slate-200 rounded-lg px-2 py-1 text-xs font-semibold"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="kn">ಕನ್ನಡ</option>
            </select>
            {user ? (
              <button onClick={handleLogout} className="text-xs font-semibold text-red-600">
                {t("nav.logout")}
              </button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="text-xs font-semibold text-[#1E40AF]">
                  {t("nav.citizenLogin")}
                </Link>
                <Link to="/admin-login" onClick={() => setOpen(false)} className="text-xs font-semibold text-teal-700">
                  {t("nav.deptLogin")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
