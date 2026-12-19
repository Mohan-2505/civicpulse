import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ShieldAlert } from "lucide-react";
import { apiRequest } from "../api/client";

const DEPTS = ["Electricity", "Water", "Road", "Garbage/Sanitation", "Streetlight", "General"];

export function EscalatePage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();

  const [department, setDepartment] = useState(searchParams.get("dept") || "Electricity");
  const [ticketId, setTicketId] = useState(searchParams.get("ticketId") || "");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [history, setHistory] = useState([]);

  async function loadHistory() {
    try {
      const res = await apiRequest("/api/escalations/my");
      setHistory(res.escalations || []);
    } catch {}
  }

  useEffect(() => {
    loadHistory();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const res = await apiRequest("/api/escalations", {
        method: "POST",
        body: JSON.stringify({ department, ticketId, subject, message }),
      });
      setSuccess(`Submitted (${res.escalation.escalationId}) directly to Super Admin.`);
      setSubject("");
      setMessage("");
      loadHistory();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-7 h-7 text-[#1E40AF] shrink-0 mt-0.5" />
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">{t("escalate.title")}</h1>
            <p className="text-xs text-slate-500 mt-0.5">{t("escalate.subtitle")}</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl p-3">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium rounded-xl p-3">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("escalate.department")}
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                {DEPTS.map((d) => (
                  <option key={d} value={d}>
                    {d === "General" ? "General" : t(`categories.${d}`, d)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("escalate.ticketIdOptional")}
              </label>
              <input
                value={ticketId}
                onChange={(e) => setTicketId(e.target.value)}
                placeholder="e.g. TKT-2026-000001"
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("escalate.subject")} <span className="text-red-600">*</span>
            </label>
            <input
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("escalate.message")} <span className="text-red-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-[#1E40AF] hover:bg-blue-900 text-white font-bold px-6 py-3 rounded-xl text-sm"
          >
            {submitting ? "..." : t("escalate.submit")}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">{t("escalate.myHistory")}</h2>
        {history.length === 0 ? (
          <p className="text-xs text-slate-500">{t("escalate.noHistory")}</p>
        ) : (
          <div className="space-y-3">
            {history.map((item) => (
              <div key={item.id} className="border border-slate-200 rounded-xl p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-[#1E40AF]">{item.escalationId}</span>
                    <span className="text-xs font-semibold bg-slate-100 px-2 py-0.5 rounded-full">
                      {item.department}
                    </span>
                    {item.ticketId && (
                      <span className="text-xs text-slate-500">({item.ticketId})</span>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      item.status === "Resolved"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.status === "Reviewed"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="text-sm font-bold text-slate-900">{item.subject}</p>
                <p className="text-xs text-slate-600">{item.message}</p>
                {item.superAdminReply && (
                  <div className="mt-2 bg-blue-50 dark:bg-teal-950/60 border border-blue-200 dark:border-teal-700/50 rounded-lg p-2.5 text-xs">
                    <strong className="text-[#1E40AF] dark:text-[#2ACBB6]">{t("escalate.replyLabel")}: </strong>
                    <span className="text-slate-800 dark:text-slate-100">{item.superAdminReply}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
