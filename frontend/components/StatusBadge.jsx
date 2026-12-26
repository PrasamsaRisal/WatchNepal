const STYLES = {
  up: {
    label: "Up",
    className: "border-ok/25 bg-ok/10 text-ok",
    dot: "bg-ok",
  },
  degraded: {
    label: "Degraded",
    className: "border-warn/25 bg-warn/10 text-warn",
    dot: "bg-warn",
  },
  down: {
    label: "Down",
    className: "border-bad/25 bg-bad/10 text-bad",
    dot: "bg-bad",
  },
};

export default function StatusBadge({ status, size = "md" }) {
  const style = STYLES[status] || {
    label: "Unknown",
    className: "border-mint bg-mist text-deep",
    dot: "bg-deep/50",
  };

  const sizeClass =
    size === "lg"
      ? "gap-2 px-4 py-1.5 text-lg"
      : "gap-1.5 px-3 py-1 text-sm";

  const dotClass = size === "lg" ? "h-2.5 w-2.5" : "h-2 w-2";

  return (
    <span
      className={`inline-flex items-center rounded-full border font-bold ${sizeClass} ${style.className}`}
    >
      <span className={`rounded-full ${dotClass} ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}
