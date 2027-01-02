export default function GlobalLoading() {
  return (
    <div
      className="mx-auto w-full max-w-5xl space-y-4 px-4 py-8 sm:px-6"
      role="status"
      aria-live="polite"
      aria-label="Loading this screen"
    >
      <div className="h-4 w-32 rounded-md bg-elevated" />
      <div className="h-8 w-64 max-w-full rounded-md bg-elevated" />
      <div className="h-24 w-full rounded-md bg-elevated" />
      <div className="h-12 w-full rounded-md bg-elevated" />
      <div className="h-12 w-full rounded-md bg-elevated" />
    </div>
  );
}
