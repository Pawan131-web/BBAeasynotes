import Image from "next/image";

export default function MaintenanceScreen({ message, eta }) {
  const displayMessage =
    message ||
    "We are currently updating BBA Easy Notes to improve your study experience. Please check back shortly.";

  let formattedEta = null;
  if (eta) {
    try {
      formattedEta = new Date(eta).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      formattedEta = eta;
    }
  }

  return (
    <div className="min-h-screen bg-[#0E1E45] text-white flex items-center justify-center p-6 selection:bg-[#F5B82E] selection:text-[#12264F]">
      <div className="w-full max-w-md bg-[#12264F] border border-white/10 rounded-[16px] p-8 sm:p-10 text-center shadow-2xl">
        <div className="inline-block px-3 py-1 rounded-full bg-[#F5B82E]/15 text-[#F5B82E] border border-[#F5B82E]/30 text-xs font-bold uppercase tracking-wider mb-6">
          Scheduled Maintenance
        </div>

        <div className="relative w-44 h-12 mx-auto mb-6">
          <Image
            src="/bbaeasynoteslogo-white.png"
            alt="BBA Easy Notes"
            fill
            className="object-contain"
            priority
          />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight mb-3">
          Be Right Back
        </h1>

        <p className="text-sm text-slate-300 leading-relaxed mb-6">
          {displayMessage}
        </p>

        {formattedEta && (
          <div className="pt-4 border-t border-white/10 text-xs text-slate-400">
            Estimated completion: <span className="font-semibold text-white">{formattedEta}</span>
          </div>
        )}
      </div>
    </div>
  );
}
