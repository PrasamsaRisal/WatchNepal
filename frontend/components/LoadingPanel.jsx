export default function LoadingPanel({ message = "Loading…" }) {
  return (
    <div
      className="card flex flex-col items-center justify-center gap-4 p-10 text-center sm:p-14"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-10 w-10 animate-spin rounded-full border-4 border-mint border-t-accent"
        aria-hidden="true"
      />
      <p className="text-base font-semibold text-deep">{message}</p>
    </div>
  );
}
