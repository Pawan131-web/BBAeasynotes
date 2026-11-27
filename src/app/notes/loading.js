import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function NotesLoading() {
  return (
    <div className="bg-[#F8FAFC] min-h-screen py-6 sm:py-8">
      <div className="w-full px-3 sm:px-5 lg:px-6 xl:px-8">
        <div className="flex flex-col lg:flex-row items-start gap-6 xl:gap-8">
          <div className="w-full lg:w-[350px] xl:w-[370px] shrink-0">
            <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 h-96 animate-pulse" />
          </div>
          <div className="flex-1 w-full min-w-0">
            <LoadingSkeleton variant="books" count={8} />
          </div>
        </div>
      </div>
    </div>
  );
}
