import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { apiRequest } from "../api/client";
import { SlaCountdown } from "../components/SlaCountdown";

const STATUS_STYLE = {
  Open: "bg-blue-100 text-blue-800",
  "In Progress": "bg-amber-100 text-amber-800",
  Resolved: "bg-emerald-100 text-emerald-800",
  Overdue: "bg-red-100 text-red-800",
};

export function MyComplaintsPage() {
  const { t } = useTranslation();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest("/api/complaints/my")
      .then((res) => setComplaints(res.complaints || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900">{t("complaints.myTitle")}</h1>
        <Link
          to="/report"
          className="inline-flex items-center gap-1.5 bg-[#1E40AF] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-xl"
        >
          <Plus className="w-4 h-4" />
          {t("nav.reportIssue")}
        </Link>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl p-8 text-center text-sm text-slate-500">Loading...</div>
      ) : complaints.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
          <p className="text-slate-600 text-sm">{t("complaints.noComplaints")}</p>
          <Link to="/report" className="inline-block text-sm font-bold text-[#1E40AF] hover:underline">
            {t("nav.reportIssue")} →
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {complaints.map((c) => (
            <div
              key={c.id}
              className={`bg-white rounded-2xl border p-5 shadow-sm flex flex-wrap items-center justify-between gap-4 ${
                c.status === "Overdue" ? "border-red-300 bg-red-50/30" : "border-slate-200"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#1E40AF]">{c.ticketId}</span>
                  <span className="text-xs font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                    {t(`categories.${c.category}`, c.category)}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      STATUS_STYLE[c.status] || "bg-slate-100"
                    }`}
                  >
                    {t(`statuses.${c.status}`, c.status)}
                  </span>
                </div>
                <h2 className="font-bold text-slate-900">{c.title}</h2>
                <p className="text-xs text-slate-500">
                  {c.houseNo}, {c.formattedAddress}
                </p>
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <span className="text-xs text-slate-500">
                    {t("complaints.deadline")}: {new Date(c.deadline).toLocaleString()}
                  </span>
                  <SlaCountdown
                    deadline={c.deadline}
                    status={c.status}
                    resolutionMs={c.resolutionMs}
                  />
                </div>
              </div>
              <Link
                to={`/complaints/${c.id}`}
                className="text-xs font-bold text-[#1E40AF] border border-blue-200 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-xl"
              >
                {t("complaints.viewDetails")}
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
