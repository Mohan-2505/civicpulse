import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Globe, LogOut, Menu, Moon, Sun, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { changeLanguage } from "../i18n";
import { CivicPulseLogo } from "./Logo";

export function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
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
    <header className="sticky top-0 z-40 bg-[#F9FBFB]/85 dark:bg-[#091315]/85 backdrop-blur-md border-b border-[#D9E4E4] dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0">
          <CivicPulseLogo subtitle={deptSubtitle} />
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#516B6E] dark:text-slate-300">
          <Link to="/" className="hover:text-[#0F766E] dark:hover:text-[#2ACBB6] transition">
            {t("nav.home")}
          </Link>
          {user?.role === "citizen" && (
            <>
              <Link to="/report" className="hover:text-[#0F766E] dark:hover:text-[#2ACBB6] transition">
                {t("nav.reportIssue")}
              </Link>
              <Link to="/my-complaints" className="hover:text-[#0F766E] dark:hover:text-[#2ACBB6] transition">
                {t("nav.myComplaints")}
              </Link>
              <Link to="/escalate" className="hover:text-[#0F766E] dark:hover:text-[#2ACBB6] transition">
                {t("nav.escalateAdmin")}
              </Link>
            </>
          )}
          {(user?.role === "admin" || user?.role === "super_admin") && (
            <Link to="/admin" className="hover:text-[#0F766E] dark:hover:text-[#2ACBB6] transition">
              {user.role === "super_admin" ? t("nav.superAdmin") : t("nav.adminDashboard")}
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-white dark:bg-[#111E22] border border-[#D9E4E4] dark:border-white/10 rounded-full px-3 py-1.5">
            <Globe className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2ACBB6]" />
            <select
              aria-label="Language"
              value={i18n.language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="bg-transparent text-xs font-semibold text-[#132A2C] dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="en" className="dark:bg-[#111E22]">English</option>
              <option value="hi" className="dark:bg-[#111E22]">हिन्दी</option>
              <option value="kn" className="dark:bg-[#111E22]">ಕನ್ನಡ</option>
            </select>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="w-9 h-9 rounded-full border border-[#D9E4E4] dark:border-white/15 bg-white dark:bg-[#111E22] flex items-center justify-center text-[#132A2C] dark:text-[#FB923C] hover:border-[#0F766E] dark:hover:border-[#2ACBB6] transition"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-[#0E5E58] dark:text-[#2ACBB6] bg-[#E6FAF5] dark:bg-[#14B8A6]/15 px-3 py-1.5 rounded-full">
                {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 px-3 py-1.5 rounded-full border border-red-200 dark:border-red-500/30 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <LogOut className="w-3.5 h-3.5" />
                {t("nav.logout")}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="text-xs font-semibold text-[#132A2C] dark:text-slate-200 px-3 py-2 rounded-full hover:bg-teal-50 dark:hover:bg-white/5"
              >
                {t("nav.citizenLogin")}
              </Link>
              <Link
                to="/admin-login"
                className="btn-tactile text-xs font-bold bg-[#F97316] hover:bg-[#EA580C] text-white px-4 py-2 rounded-full shadow-md shadow-orange-500/20"
              >
                {t("nav.deptLogin")}
              </Link>
            </div>
          )}
        </div>

        <div className="md:hidden flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-9 h-9 rounded-full border border-[#D9E4E4] dark:border-white/15 bg-white dark:bg-[#111E22] flex items-center justify-center text-[#132A2C] dark:text-[#FB923C]"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg text-[#132A2C] dark:text-white hover:bg-slate-100 dark:hover:bg-white/10"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-[#D9E4E4] dark:border-white/10 bg-white dark:bg-[#111E22] px-4 py-3 space-y-2 text-sm">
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
          <div className="pt-2 border-t border-slate-100 dark:border-white/10 flex items-center justify-between">
            <select
              value={i18n.language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="border border-slate-200 dark:border-white/15 bg-transparent rounded-lg px-2 py-1 text-xs font-semibold"
            >
              <option value="en" className="dark:bg-[#111E22]">English</option>
              <option value="hi" className="dark:bg-[#111E22]">हिन्दी</option>
              <option value="kn" className="dark:bg-[#111E22]">ಕನ್ನಡ</option>
            </select>
            {user ? (
              <button onClick={handleLogout} className="text-xs font-semibold text-red-600 dark:text-red-400">
                {t("nav.logout")}
              </button>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" onClick={() => setOpen(false)} className="text-xs font-semibold text-[#0F766E] dark:text-[#2ACBB6]">
                  {t("nav.citizenLogin")}
                </Link>
                <Link to="/admin-login" onClick={() => setOpen(false)} className="text-xs font-semibold text-[#F97316]">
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
