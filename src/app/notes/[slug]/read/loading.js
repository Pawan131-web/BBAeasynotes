import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function ReaderLoading() {
  return (
    <div className="bg-white min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[260px_1fr_260px] gap-8">
        <div className="hidden lg:block space-y-3">
          <div className="h-6 w-32 rounded bg-slate-200/80 animate-pulse" />
          <div className="h-4 w-48 rounded bg-slate-200/60 animate-pulse" />
          <div className="h-4 w-44 rounded bg-slate-200/60 animate-pulse" />
          <div className="h-4 w-40 rounded bg-slate-200/60 animate-pulse" />
        </div>
        <div className="space-y-4 max-w-3xl w-full mx-auto">
          <div className="h-10 w-3/4 rounded-lg bg-slate-200/80 animate-pulse" />
          <div className="h-5 w-1/2 rounded bg-slate-200/60 animate-pulse" />
          <LoadingSkeleton variant="list" count={5} />
        </div>
        <div className="hidden xl:block space-y-4">
          <div className="h-44 rounded-xl bg-slate-100 border border-slate-200/80 animate-pulse" />
          <div className="h-36 rounded-xl bg-slate-100 border border-slate-200/80 animate-pulse" />
        </div>
      </div>
    </div>
  );
}
