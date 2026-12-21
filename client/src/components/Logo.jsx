import { useTranslation } from "react-i18next";

export function CivicPulseLogo({ size = 36, subtitle = "", darkText = true }) {
  const { t } = useTranslation();
  return (
    <div className="inline-flex items-center gap-2.5">
      <div
        className="rounded-xl bg-[#0F766E] dark:bg-[#14B8A6]/20 border border-[#14B8A6]/30 flex items-center justify-center shadow-sm"
        style={{ width: size, height: size }}
      >
        <svg
          width={Math.round(size * 0.72)}
          height={Math.round(size * 0.72)}
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="CivicPulse Logo"
        >
          <path
            d="M32 4C19.85 4 10 13.85 10 26c0 15.4 22 34 22 34s22-18.6 22-34C54 13.85 44.15 4 32 4Z"
            fill="#FFFFFF"
          />
          <circle cx="32" cy="26" r="13" fill="#0F766E" />
          <path
            d="M16 26h7l3-7 4.5 14 4-9 2.5 2H48"
            stroke="#5EEAD4"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="leading-tight">
        <span
          className={`block font-extrabold tracking-tight text-lg ${
            darkText ? "text-[#132A2C] dark:text-white" : "text-white"
          }`}
        >
          CivicPulse
        </span>
        <span className="block text-[11px] font-semibold text-[#0F766E] dark:text-[#2ACBB6]">
          {subtitle || t("subtitle")}
        </span>
      </div>
    </div>
  );
}
