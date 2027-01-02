"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center gap-4 px-4 py-12 sm:px-6">
      <p className="page-kicker">Error</p>
      <h1 className="text-h1 text-ink-primary">This screen failed to load</h1>
      <p className="max-w-prose text-sm leading-relaxed text-ink-secondary">
        Bendline could not render this route. Reload the screen. If it fails
        again, return home and reopen the track.
      </p>
      <button type="button" onClick={reset} className="btn-primary w-fit">
        Reload this screen
      </button>
    </main>
  );
}
