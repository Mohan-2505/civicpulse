import { useTranslation } from "react-i18next";
import { ShieldCheck } from "lucide-react";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-[#042F2E] text-teal-100 border-t border-teal-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-2.5">
          <span className="font-extrabold text-white text-sm">{t("footer")}</span>
          <span className="text-teal-300/80">· {t("tagline")}</span>
        </div>
        <div className="flex flex-wrap items-center gap-4 text-teal-200/80">
          <span>Electricity · Water · Road · Sanitation · Streetlight</span>
          <span className="inline-flex items-center gap-1 text-[#2ACBB6] font-semibold">
            <ShieldCheck className="w-4 h-4" /> SLA Verified
          </span>
        </div>
      </div>
    </footer>
  );
}
