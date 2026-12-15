import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ExternalLink, MapPin, Navigation, Upload } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { StaticLocationMap } from "../components/StaticLocationMap";
import { SlaCountdown } from "../components/SlaCountdown";

export function ComplaintDetailPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Admin status update state
  const [nextStatus, setNextStatus] = useState("In Progress");
  const [remark, setRemark] = useState("");
  const [afterPhoto, setAfterPhoto] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [imgBroken, setImgBroken] = useState(false);
  const [afterImgBroken, setAfterImgBroken] = useState(false);
  const [zoomSrc, setZoomSrc] = useState("");

  async function loadDetail() {
    setLoading(true);
    try {
      const data = await apiRequest(`/api/complaints/${id}`);
      setComplaint(data.complaint);
      setNextStatus(
        data.complaint.status === "Open" || data.complaint.status === "Overdue"
          ? "In Progress"
          : "Resolved"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [id]);

  async function handleAdminUpdate(e) {
    e.preventDefault();
    setUpdating(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("status", nextStatus);
      fd.append("remark", remark);
      if (afterPhoto) fd.append("afterPhoto", afterPhoto);

      const data = await apiRequest(`/api/complaints/admin/${id}/status`, {
        method: "PATCH",
        body: fd,
      });
      setComplaint(data.complaint);
      setRemark("");
      setAfterPhoto(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return <div className="max-w-5xl mx-auto p-8 text-sm text-slate-500">Loading...</div>;
  }

  if (!complaint) {
    return (
      <div className="max-w-5xl mx-auto p-8 text-sm text-red-600">
        {error || "Complaint not found."}
      </div>
    );
  }

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const gmapsViewUrl = `https://www.google.com/maps/search/?api=1&query=${complaint.lat},${complaint.lng}`;
  const gmapsDirUrl = `https://www.google.com/maps/dir/?api=1&destination=${complaint.lat},${complaint.lng}`;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isAdmin ? "/admin" : "/my-complaints"}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E40AF] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>
        {user?.role === "citizen" && (
          <Link
            to={`/escalate?ticketId=${encodeURIComponent(complaint.ticketId)}&dept=${encodeURIComponent(complaint.department)}`}
            className="text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 hover:bg-amber-100 px-3.5 py-1.5 rounded-xl"
          >
            {t("escalate.reportDeptAdmin")}
          </Link>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl p-3">
          {error}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-extrabold text-[#1E40AF]">{complaint.ticketId}</span>
              <span className="text-xs font-semibold bg-slate-100 px-2.5 py-0.5 rounded-full">
                {t(`categories.${complaint.category}`, complaint.category)}
              </span>
              <span className="text-xs font-semibold bg-blue-50 text-[#1E40AF] px-2.5 py-0.5 rounded-full">
                {t(`priorities.${complaint.priority}`, complaint.priority)}
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">{complaint.title}</h1>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full ${
                complaint.status === "Resolved"
                  ? "bg-emerald-100 text-emerald-800"
                  : complaint.status === "Overdue"
                  ? "bg-red-100 text-red-800"
                  : complaint.status === "In Progress"
                  ? "bg-amber-100 text-amber-800"
                  : "bg-blue-100 text-blue-800"
              }`}
            >
              {t(`statuses.${complaint.status}`, complaint.status)}
            </span>
            <SlaCountdown
              deadline={complaint.deadline}
              status={complaint.status}
              resolutionMs={complaint.resolutionMs}
            />
          </div>
        </div>

        <p className="text-sm text-slate-700">{complaint.description}</p>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs space-y-1">
          <p className="font-bold text-slate-800 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-teal-600" />
            {complaint.addressLabel}: {complaint.houseNo}
            {complaint.landmark ? `, ${complaint.landmark}` : ""}
          </p>
          <p className="text-slate-600">{complaint.formattedAddress}</p>
          <p className="text-slate-400">
            Coordinates: {complaint.lat}, {complaint.lng}
          </p>
        </div>

        {/* Map + Links */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">{t("complaints.locationMap")}</h2>
            <div className="flex flex-wrap gap-3">
              <a
                href={gmapsViewUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#1E40AF] hover:underline"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {t("complaints.openGoogleMaps")}
              </a>
              <a
                href={gmapsDirUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-teal-700 hover:underline"
              >
                <Navigation className="w-3.5 h-3.5" />
                {t("complaints.getDirections")}
              </a>
            </div>
          </div>
          <StaticLocationMap
            lat={complaint.lat}
            lng={complaint.lng}
            label={`${complaint.ticketId} · ${complaint.houseNo}`}
          />
        </div>

        {/* Photos */}
        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          {complaint.imageUrl && (
            <div>
              <h3 className="text-xs font-bold text-slate-700 mb-2">
                {t("complaints.photoEvidence")}
              </h3>
              {imgBroken ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                  Photo file unavailable (uploaded before persistent database storage was enabled). New uploads are saved permanently.
                </div>
              ) : (
                <img
                  src={complaint.imageUrl}
                  alt="Citizen evidence"
                  onError={() => setImgBroken(true)}
                  onClick={() => setZoomSrc(complaint.imageUrl)}
                  className="w-full max-h-64 object-cover rounded-xl border border-slate-200 cursor-zoom-in hover:opacity-95 transition"
                />
              )}
            </div>
          )}
          {complaint.afterImageUrl && (
            <div>
              <h3 className="text-xs font-bold text-emerald-700 mb-2">
                {t("complaints.afterPhoto")}
              </h3>
              {afterImgBroken ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                  Resolution photo unavailable.
                </div>
              ) : (
                <img
                  src={complaint.afterImageUrl}
                  alt="After resolution"
                  onError={() => setAfterImgBroken(true)}
                  onClick={() => setZoomSrc(complaint.afterImageUrl)}
                  className="w-full max-h-64 object-cover rounded-xl border border-emerald-200 cursor-zoom-in hover:opacity-95 transition"
                />
              )}
            </div>
          )}
        </div>

        {zoomSrc && (
          <div
            onClick={() => setZoomSrc("")}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <img
              src={zoomSrc}
              alt="Full size preview"
              className="max-w-full max-h-[90vh] rounded-xl shadow-2xl"
            />
          </div>
        )}
      </div>

      {/* Admin Status Update Panel */}
      {isAdmin && (
        <form
          onSubmit={handleAdminUpdate}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4"
        >
          <h2 className="text-base font-extrabold text-slate-900">{t("admin.updateStatus")}</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("complaints.status")}
              </label>
              <select
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                <option value="Open">{t("statuses.Open")}</option>
                <option value="In Progress">{t("statuses.In Progress")}</option>
                <option value="Resolved">{t("statuses.Resolved")}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("admin.uploadAfterPhoto")}
              </label>
              <label className="flex items-center gap-2 cursor-pointer border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <Upload className="w-4 h-4 text-[#1E40AF]" />
                {afterPhoto ? afterPhoto.name : t("admin.uploadAfterPhoto")}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAfterPhoto(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("admin.remarkOptional")}
            </label>
            <input
              value={remark}
              onChange={(e) => setRemark(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={updating}
            className="bg-[#1E40AF] hover:bg-blue-900 text-white font-bold px-6 py-2.5 rounded-xl text-sm"
          >
            {updating ? "..." : t("admin.saveUpdate")}
          </button>
        </form>
      )}

      {/* Status Timeline */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-extrabold text-slate-900">{t("complaints.timeline")}</h2>
        <ol className="border-l-2 border-slate-200 pl-4 space-y-4">
          {(complaint.remarks || []).map((r) => (
            <li key={r.id} className="relative">
              <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-[#1E40AF]" />
              <div className="flex flex-wrap items-center gap-2">
                <strong className="text-xs text-slate-900">
                  {t(`statuses.${r.status}`, r.status)}
                </strong>
                <span className="text-[11px] text-slate-400">
                  {new Date(r.createdAt).toLocaleString()} · {r.authorName}
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">{r.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
