import Link from "next/link";

export const metadata = {
  title: "Page Not Found — BBA Easy Notes",
  description: "The page you're looking for doesn't exist or has been moved.",
};

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-8xl font-extrabold text-navy mb-4 tracking-tight select-none">404</p>
      <h1 className="text-2xl font-semibold text-text-main mb-3">Page not found</h1>
      <p className="text-text-muted max-w-md mb-10">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/"
          className="px-6 py-3 bg-navy text-white rounded-lg font-medium hover:bg-navy/90 transition-colors"
        >
          Go to Home
        </Link>
        <Link
          href="/notes"
          className="px-6 py-3 border border-navy text-navy rounded-lg font-medium hover:bg-navy/5 transition-colors"
        >
          Browse Study Notes
        </Link>
      </div>
    </div>
  );
}
