import Link from "next/link";

export default function NotFoundPage() {
  return (
    <main className="not-found">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p>This address has no page. It may have moved, or the link may have a typo.</p>
      <Link className="button-link" href="/">
        Go to the docs home
      </Link>
    </main>
  );
}
