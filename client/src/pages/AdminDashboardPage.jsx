import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { SlaCountdown } from "../components/SlaCountdown";

const DEPARTMENTS = ["Electricity", "Water", "Road", "Garbage/Sanitation", "Streetlight"];

export function AdminDashboardPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const isSuper = user?.role === "super_admin";

  const [stats, setStats] = useState(null);
  const [breakdown, setBreakdown] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [slaConfigs, setSlaConfigs] = useState([]);

  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [slaMsg, setSlaMsg] = useState("");

  async function loadAll() {
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (priorityFilter) params.set("priority", priorityFilter);
    if (isSuper && deptFilter) params.set("department", deptFilter);
    if (searchQuery.trim()) params.set("q", searchQuery.trim());

    const [statsRes, listRes] = await Promise.all([
      apiRequest("/api/complaints/admin/stats"),
      apiRequest(`/api/complaints/admin/list?${params.toString()}`),
    ]);
    setStats(statsRes.stats);
    setBreakdown(statsRes.departmentBreakdown || []);
    setComplaints(listRes.complaints || []);

    if (isSuper) {
      const slaRes = await apiRequest("/api/sla");
      setSlaConfigs(slaRes.configs || []);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAll().catch(() => {});
    }, 250);
    return () => clearTimeout(timer);
  }, [statusFilter, priorityFilter, deptFilter, searchQuery]);

  async function handleSlaSave(category, hours) {
    setSlaMsg("");
    try {
      await apiRequest(`/api/sla/${encodeURIComponent(category)}`, {
        method: "PUT",
        body: JSON.stringify({ hours: Number(hours) }),
      });
      setSlaMsg(`Updated ${category} SLA to ${hours}h.`);
      loadAll();
    } catch (err) {
      setSlaMsg(err.message);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {isSuper
              ? `CivicPulse · ${t("nav.superAdmin")}`
              : `CivicPulse · ${t(`categories.${user?.department}`, user?.department)}`}
          </h1>
          <p className="text-xs text-slate-500">{user?.email}</p>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <span className="text-xs font-semibold text-slate-500">{t("admin.total")}</span>
            <strong className="block text-2xl font-extrabold text-slate-900 mt-1">{stats.total}</strong>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <span className="text-xs font-semibold text-blue-700">{t("admin.open")}</span>
            <strong className="block text-2xl font-extrabold text-[#1E40AF] mt-1">{stats.open}</strong>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <span className="text-xs font-semibold text-amber-700">{t("admin.inProgress")}</span>
            <strong className="block text-2xl font-extrabold text-amber-700 mt-1">{stats.inProgress}</strong>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <span className="text-xs font-semibold text-emerald-700">{t("admin.resolved")}</span>
            <strong className="block text-2xl font-extrabold text-emerald-700 mt-1">{stats.resolved}</strong>
          </div>
          <div className="bg-red-50 rounded-2xl border border-red-200 p-4">
            <span className="text-xs font-semibold text-red-700">{t("admin.overdue")}</span>
            <strong className="block text-2xl font-extrabold text-red-700 mt-1">{stats.overdue}</strong>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4">
            <span className="text-xs font-semibold text-teal-700">{t("admin.avgResolution")}</span>
            <strong className="block text-2xl font-extrabold text-teal-700 mt-1">
              {stats.avgResolutionHours}h
            </strong>
          </div>
        </div>
      )}

      {/* Super Admin Department Breakdown & SLA Config */}
      {isSuper && (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h2 className="text-sm font-extrabold text-slate-900">Department Performance</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-2.5">Dept</th>
                    <th className="p-2.5">Total</th>
                    <th className="p-2.5">Resolved</th>
                    <th className="p-2.5">Overdue</th>
                    <th className="p-2.5">Avg (h)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {breakdown.map((d) => (
                    <tr key={d.department}>
                      <td className="p-2.5 font-bold">{d.department}</td>
                      <td className="p-2.5">{d.total}</td>
                      <td className="p-2.5 text-emerald-700 font-semibold">{d.resolved}</td>
                      <td className="p-2.5 text-red-700 font-semibold">{d.overdue}</td>
                      <td className="p-2.5">{d.avgResolutionHours}h</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900">{t("admin.slaConfig")}</h2>
              {slaMsg && <span className="text-xs font-semibold text-teal-700">{slaMsg}</span>}
            </div>
            <div className="space-y-2">
              {slaConfigs.map((cfg) => (
                <div key={cfg.category} className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-700">{cfg.category}</span>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={720}
                      defaultValue={cfg.hours}
                      id={`sla-${cfg.category}`}
                      className="w-20 border border-slate-300 rounded-lg px-2 py-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleSlaSave(
                          cfg.category,
                          document.getElementById(`sla-${cfg.category}`).value
                        )
                      }
                      className="bg-[#1E40AF] text-white px-3 py-1 rounded-lg font-bold"
                    >
                      Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Filters & Complaints Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("admin.searchTicket")}
              className="w-full border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#1E40AF]/20 focus:border-[#1E40AF]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold bg-white"
          >
            <option value="">{t("admin.filterStatus")}: {t("admin.all")}</option>
            {["Open", "In Progress", "Resolved", "Overdue"].map((s) => (
              <option key={s} value={s}>{t(`statuses.${s}`)}</option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold bg-white"
          >
            <option value="">{t("admin.filterPriority")}: {t("admin.all")}</option>
            {["Low", "Medium", "High", "Urgent"].map((p) => (
              <option key={p} value={p}>{t(`priorities.${p}`)}</option>
            ))}
          </select>

          {isSuper && (
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold bg-white"
            >
              <option value="">{t("admin.filterDepartment")}: {t("admin.all")}</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>{t(`categories.${d}`)}</option>
              ))}
            </select>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase">
              <tr>
                <th className="p-3">{t("complaints.ticketId")}</th>
                <th className="p-3">{t("report.issueTitle")}</th>
                <th className="p-3">{t("report.priority")}</th>
                <th className="p-3">{t("complaints.status")}</th>
                <th className="p-3">{t("complaints.timeRemaining")}</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {complaints.map((c) => (
                <tr
                  key={c.id}
                  className={c.status === "Overdue" ? "bg-red-50/80 text-red-950" : "hover:bg-slate-50"}
                >
                  <td className="p-3 font-extrabold text-[#1E40AF]">{c.ticketId}</td>
                  <td className="p-3">
                    <div className="font-bold text-slate-900">{c.title}</div>
                    <div className="text-slate-500">{c.houseNo}, {c.area || c.formattedAddress}</div>
                  </td>
                  <td className="p-3 font-semibold">{t(`priorities.${c.priority}`, c.priority)}</td>
                  <td className="p-3 font-bold">{t(`statuses.${c.status}`, c.status)}</td>
                  <td className="p-3">
                    <SlaCountdown
                      deadline={c.deadline}
                      status={c.status}
                      resolutionMs={c.resolutionMs}
                    />
                  </td>
                  <td className="p-3">
                    <Link
                      to={`/complaints/${c.id}`}
                      className="bg-blue-50 text-[#1E40AF] font-bold px-3 py-1.5 rounded-lg hover:bg-blue-100"
                    >
                      {t("complaints.viewDetails")}
                    </Link>
                  </td>
                </tr>
              ))}
              {complaints.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-slate-500">
                    {t("complaints.noComplaints")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
