import { useTranslation } from "react-i18next";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
      <span className="font-semibold text-[#1E40AF]">{t("footer")}</span> · {t("tagline")}
    </footer>
  );
}
