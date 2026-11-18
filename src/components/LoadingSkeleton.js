// src/components/LoadingSkeleton.js
// Reusable loading skeleton component in the existing slate/rounded design style.

export default function LoadingSkeleton({ variant = "cards", count = 3 }) {
  const items = Array.from({ length: count });

  if (variant === "marquee") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading universities"
        className="flex items-center justify-center gap-4 px-4 py-2 overflow-hidden"
      >
        {items.map((_, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3.5 px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200/70 shrink-0 animate-pulse"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-200/80" />
            <div className="space-y-2">
              <div className="h-3.5 w-32 rounded-md bg-slate-200/80" />
              <div className="h-2.5 w-20 rounded-md bg-slate-200/60" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "carousel") {
    return (
      <section
        aria-busy="true"
        aria-label="Loading universities"
        className="py-12 sm:py-16 bg-white px-4"
      >
        <div className="max-w-5xl mx-auto text-center mb-10">
          <div className="h-9 w-64 mx-auto rounded-xl bg-slate-200/80 animate-pulse" />
        </div>
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-5">
          {items.map((_, idx) => (
            <div
              key={idx}
              className="h-[300px] sm:h-[340px] rounded-2xl bg-slate-100 border border-slate-200/80 animate-pulse"
            />
          ))}
        </div>
      </section>
    );
  }

  if (variant === "books") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading subjects"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-7"
      >
        {items.map((_, idx) => (
          <div
            key={idx}
            className="w-full max-w-[270px] sm:max-w-[280px] mx-auto h-[395px] sm:h-[415px] rounded-r-2xl rounded-l-[5px] bg-white border border-slate-200/90 p-3.5 pl-6 flex flex-col justify-between animate-pulse shadow-xs"
          >
            <div className="space-y-3">
              <div className="h-36 sm:h-40 w-full rounded-xl bg-slate-200/80" />
              <div className="h-4 w-4/5 rounded bg-slate-200/80" />
              <div className="space-y-1.5">
                <div className="h-3 w-full rounded bg-slate-200/60" />
                <div className="h-3 w-2/3 rounded bg-slate-200/60" />
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
              <div className="h-5 w-16 rounded bg-slate-200/70" />
              <div className="h-5 w-14 rounded bg-slate-200/70" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (variant === "list") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading"
        className="divide-y divide-slate-100"
      >
        {items.map((_, idx) => (
          <div key={idx} className="p-4 space-y-3 animate-pulse">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-200/80 shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="h-3 w-36 rounded bg-slate-200/80" />
                <div className="h-2.5 w-20 rounded bg-slate-200/60" />
              </div>
            </div>
            <div className="h-3.5 w-3/4 rounded bg-slate-200/80" />
            <div className="space-y-1.5">
              <div className="h-3 w-full rounded bg-slate-200/60" />
              <div className="h-3 w-5/6 rounded bg-slate-200/60" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      aria-busy="true"
      aria-label="Loading"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      {items.map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-slate-200/80 bg-white p-5 space-y-3 animate-pulse"
        >
          <div className="h-4 w-2/3 rounded bg-slate-200/80" />
          <div className="h-3 w-full rounded bg-slate-200/60" />
          <div className="h-3 w-4/5 rounded bg-slate-200/60" />
        </div>
      ))}
    </div>
  );
}
