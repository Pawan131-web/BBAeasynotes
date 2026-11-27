import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function SubjectLoading() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-8 px-4 sm:px-6">
      <div className="max-w-[1440px] mx-auto space-y-6">
        <div className="h-32 rounded-2xl bg-white border border-slate-200/90 animate-pulse" />
        <LoadingSkeleton variant="cards" count={3} />
      </div>
    </div>
  );
}
