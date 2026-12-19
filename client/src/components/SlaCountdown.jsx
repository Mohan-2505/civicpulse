import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function formatDuration(ms) {
  const abs = Math.abs(ms);
  const totalMins = Math.floor(abs / 60000);
  const days = Math.floor(totalMins / 1440);
  const hours = Math.floor((totalMins % 1440) / 60);
  const mins = totalMins % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export function SlaCountdown({ deadline, status, resolutionMs }) {
  const { t } = useTranslation();
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);

  if (status === "Resolved") {
    return (
      <span className="inline-block whitespace-nowrap text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 rounded-full">
        {t("complaints.resolvedIn")}: {formatDuration(resolutionMs || 0)}
      </span>
    );
  }

  const diff = new Date(deadline).getTime() - now;
  if (diff <= 0 || status === "Overdue") {
    return (
      <span className="inline-block whitespace-nowrap text-xs font-bold text-red-700 dark:text-red-300 bg-red-100 dark:bg-red-950/60 px-2.5 py-0.5 rounded-full">
        {t("complaints.overdueBy")} {formatDuration(diff)}
      </span>
    );
  }

  return (
    <span className="inline-block whitespace-nowrap text-xs font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-0.5 rounded-full">
      {t("complaints.timeRemaining")}: {formatDuration(diff)}
    </span>
  );
}
