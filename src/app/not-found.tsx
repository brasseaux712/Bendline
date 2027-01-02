import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col justify-center gap-4 px-4 py-12 sm:px-6">
      <p className="page-kicker">404</p>
      <h1 className="text-h1 text-ink-primary">This page is not in Bendline</h1>
      <p className="max-w-prose text-sm leading-relaxed text-ink-secondary">
        The address does not match a study route. Open the home screen and pick a
        jurisdiction track from there.
      </p>
      <Link href="/" className="btn-primary w-fit">
        Back to Bendline home
      </Link>
    </main>
  );
}
