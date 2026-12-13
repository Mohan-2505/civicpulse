import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Bookmark, MapPin, Trash2, Upload } from "lucide-react";
import { apiRequest } from "../api/client";
import { BlinkitLocationPicker } from "../components/BlinkitLocationPicker";

const CATEGORIES = ["Electricity", "Water", "Road", "Garbage/Sanitation", "Streetlight"];
const PRIORITIES = ["Low", "Medium", "High", "Urgent"];
const LABELS = ["Home", "Work", "Other"];

export function ReportIssuePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [step, setStep] = useState("map"); // "map" | "form"
  const [pickedLoc, setPickedLoc] = useState(null);

  // Address form fields
  const [houseNo, setHouseNo] = useState("");
  const [landmark, setLandmark] = useState("");
  const [area, setArea] = useState("");
  const [pincode, setPincode] = useState("");
  const [addressLabel, setAddressLabel] = useState("Home");
  const [saveToProfile, setSaveToProfile] = useState(true);

  // Issue fields
  const [category, setCategory] = useState("Electricity");
  const [priority, setPriority] = useState("Medium");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiRequest("/api/addresses")
      .then((res) => setSavedAddresses(res.addresses || []))
      .catch(() => {});
  }, []);

  function handleSelectSaved(addr) {
    setPickedLoc({
      lat: addr.lat,
      lng: addr.lng,
      formattedAddress: addr.formattedAddress,
      area: addr.area,
      pincode: addr.pincode,
    });
    setHouseNo(addr.houseNo || "");
    setLandmark(addr.landmark || "");
    setArea(addr.area || "");
    setPincode(addr.pincode || "");
    setAddressLabel(addr.label || "Home");
    setSaveToProfile(false);
    setStep("form");
  }

  async function handleDeleteSaved(id) {
    try {
      await apiRequest(`/api/addresses/${id}`, { method: "DELETE" });
      setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
    } catch {}
  }

  function handleLocationConfirm(loc) {
    setPickedLoc(loc);
    setArea(loc.area || "");
    setPincode(loc.pincode || "");
    setStep("form");
  }

  function handlePhotoChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!pickedLoc) return setError(t("report.validation.locationRequired"));
    if (!houseNo.trim()) return setError(t("report.validation.houseRequired"));
    if (!category) return setError(t("report.validation.categoryRequired"));
    if (!title.trim()) return setError(t("report.validation.titleRequired"));
    if (!description.trim()) return setError(t("report.validation.descRequired"));

    setSubmitting(true);
    try {
      if (saveToProfile) {
        await apiRequest("/api/addresses", {
          method: "POST",
          body: JSON.stringify({
            label: addressLabel,
            formattedAddress: pickedLoc.formattedAddress,
            houseNo: houseNo.trim(),
            landmark: landmark.trim(),
            area: area.trim(),
            pincode: pincode.trim(),
            lat: pickedLoc.lat,
            lng: pickedLoc.lng,
          }),
        }).catch(() => {});
      }

      const fd = new FormData();
      fd.append("category", category);
      fd.append("priority", priority);
      fd.append("title", title.trim());
      fd.append("description", description.trim());
      fd.append("lat", String(pickedLoc.lat));
      fd.append("lng", String(pickedLoc.lng));
      fd.append("formattedAddress", pickedLoc.formattedAddress);
      fd.append("houseNo", houseNo.trim());
      fd.append("landmark", landmark.trim());
      fd.append("area", area.trim());
      fd.append("pincode", pincode.trim());
      fd.append("addressLabel", addressLabel);
      if (photo) fd.append("photo", photo);

      const data = await apiRequest("/api/complaints", {
        method: "POST",
        body: fd,
      });
      navigate(`/complaints/${data.complaint.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-slate-900">{t("report.title")}</h1>
        <div className="flex gap-2 text-xs font-bold">
          <span
            className={`px-3 py-1 rounded-full ${
              step === "map" ? "bg-[#1E40AF] text-white" : "bg-teal-50 text-teal-700"
            }`}
          >
            {t("report.stepLocation")}
          </span>
          <span
            className={`px-3 py-1 rounded-full ${
              step === "form" ? "bg-[#1E40AF] text-white" : "bg-slate-200 text-slate-600"
            }`}
          >
            {t("report.stepAddress")} &amp; {t("report.stepDetails")}
          </span>
        </div>
      </div>

      {/* Saved Addresses Picker */}
      {savedAddresses.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
              <Bookmark className="w-4 h-4 text-teal-600" />
              {t("report.savedAddresses")}
            </h2>
            <button
              type="button"
              onClick={() => setStep("map")}
              className="text-xs font-bold text-[#1E40AF] hover:underline"
            >
              {t("report.addNewAddress")}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {savedAddresses.map((addr) => (
              <div
                key={addr.id}
                className="border border-slate-200 rounded-xl p-3 flex items-start justify-between gap-2 hover:border-[#1E40AF] transition"
              >
                <button
                  type="button"
                  onClick={() => handleSelectSaved(addr)}
                  className="text-left flex-1"
                >
                  <span className="inline-block text-[11px] font-bold bg-blue-50 text-[#1E40AF] px-2 py-0.5 rounded-full mb-1">
                    {addr.label}
                  </span>
                  <p className="text-xs font-semibold text-slate-900">{addr.houseNo}</p>
                  <p className="text-xs text-slate-500 line-clamp-2">{addr.formattedAddress}</p>
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteSaved(addr.id)}
                  className="text-slate-400 hover:text-red-600 p-1"
                  aria-label="Delete saved address"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {step === "map" ? (
        <BlinkitLocationPicker initialLocation={pickedLoc} onConfirm={handleLocationConfirm} />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5"
        >
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium rounded-xl p-3">
              {error}
            </div>
          )}

          {/* Non-editable Detected Address + Change Link */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              <MapPin className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-slate-500">{t("report.detectedAddress")}</p>
                <p className="text-sm font-semibold text-slate-900">
                  {pickedLoc?.formattedAddress}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setStep("map")}
              className="text-xs font-bold text-[#1E40AF] hover:underline shrink-0"
            >
              {t("report.changeLocation")}
            </button>
          </div>

          {/* Blinkit-style Address Fields */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("report.houseNo")} <span className="text-red-600">*</span>
              </label>
              <input
                required
                value={houseNo}
                onChange={(e) => setHouseNo(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("report.landmark")}
              </label>
              <input
                value={landmark}
                onChange={(e) => setLandmark(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("report.area")}
              </label>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("report.pincode")}
              </label>
              <input
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">{t("report.saveAs")}:</span>
              {LABELS.map((lbl) => (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => setAddressLabel(lbl)}
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    addressLabel === lbl
                      ? "bg-[#1E40AF] text-white border-[#1E40AF]"
                      : "bg-white text-slate-600 border-slate-300"
                  }`}
                >
                  {t(`report.label${lbl}`)}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={saveToProfile}
                onChange={(e) => setSaveToProfile(e.target.checked)}
                className="rounded border-slate-300"
              />
              {t("report.saveAddressCheck")}
            </label>
          </div>

          <hr className="border-slate-200" />

          {/* Issue Details */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("report.category")} <span className="text-red-600">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t(`categories.${c}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {t("report.priority")}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {t(`priorities.${p}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("report.issueTitle")} <span className="text-red-600">*</span>
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("report.description")} <span className="text-red-600">*</span>
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {t("report.photo")}
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer border border-slate-300 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
              <Upload className="w-4 h-4 text-[#1E40AF]" />
              {t("report.photo")}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-3 max-h-52 rounded-xl border border-slate-200 object-cover"
              />
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#1E40AF] hover:bg-blue-900 text-white font-bold py-3.5 rounded-xl text-sm shadow transition"
          >
            {submitting ? "..." : t("report.submit")}
          </button>
        </form>
      )}
    </div>
  );
}
