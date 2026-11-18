"use client";

import { useEffect } from "react";

export default function Error({ error, reset }) {
  useEffect(() => {
    // Log to an error tracking service in production; console.error is acceptable here.
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-6xl mb-4 select-none">⚠️</p>
      <h2 className="text-2xl font-semibold text-navy mb-3">Something went wrong</h2>
      <p className="text-text-muted max-w-md mb-10">
        We encountered an unexpected error. Please try again.
      </p>
      <button
        onClick={reset}
        className="px-6 py-3 bg-navy text-white rounded-lg font-medium hover:bg-navy/90 transition-colors"
      >
        Try again
      </button>
    </div>
  );
}
