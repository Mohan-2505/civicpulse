export function CivicPulseLogo({ size = 36, subtitle = "", darkText = true }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="CivicPulse Logo"
      >
        <path
          d="M32 4C19.85 4 10 13.85 10 26c0 15.4 22 34 22 34s22-18.6 22-34C54 13.85 44.15 4 32 4Z"
          fill="#1E40AF"
        />
        <circle cx="32" cy="26" r="14" fill="#FFFFFF" />
        <path
          d="M16 26h7l3-7 4.5 14 4-9 2.5 2H48"
          stroke="#14B8A6"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="leading-tight">
        <span
          className={`block font-extrabold tracking-tight text-lg ${
            darkText ? "text-[#1E40AF]" : "text-white"
          }`}
        >
          CivicPulse
        </span>
        {subtitle && (
          <span className="block text-xs font-semibold text-teal-600">{subtitle}</span>
        )}
      </div>
    </div>
  );
}
