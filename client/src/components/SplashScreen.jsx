export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1E40AF] text-white">
      <div className="flex flex-col items-center gap-4">
        <svg width="84" height="84" viewBox="0 0 64 64" fill="none">
          <path
            d="M32 4C19.85 4 10 13.85 10 26c0 15.4 22 34 22 34s22-18.6 22-34C54 13.85 44.15 4 32 4Z"
            fill="#FFFFFF"
          />
          <circle cx="32" cy="26" r="13" fill="#1E40AF" />
          <path
            className="pulse-animate"
            d="M16 26h7l3-7 4.5 14 4-9 2.5 2H48"
            stroke="#14B8A6"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <div className="text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">CivicPulse</h1>
          <p className="text-sm text-teal-300 font-medium mt-1">Pin it. Ping it. Fixed it.</p>
        </div>
      </div>
    </div>
  );
}
