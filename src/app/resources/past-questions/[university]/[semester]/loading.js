export default function PaperReaderLoading() {
  return (
    <div className="bg-white min-h-screen py-10 sm:py-14 animate-pulse">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <div className="h-6 bg-slate-100 rounded w-48" />
        <div className="h-8 bg-slate-100 rounded w-96 max-w-full" />
        <div className="h-96 bg-white rounded-2xl border border-slate-200/80 mt-6" />
      </div>
    </div>
  );
}
