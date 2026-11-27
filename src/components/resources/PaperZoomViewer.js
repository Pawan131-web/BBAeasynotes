"use client";

import Image from "next/image";

export default function PaperZoomViewer({
  isOpen,
  onClose,
  selectedPaper,
  viewerPageIndex,
  setViewerPageIndex,
  zoomLevel,
  setZoomLevel,
  handleContextMenu,
}) {
  if (!isOpen || !selectedPaper) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full-screen paper viewer"
      className="fixed inset-0 z-50 bg-black/90 flex flex-col paper-viewer-modal"
      onContextMenu={handleContextMenu}
    >
      {/* Top Bar with Controls */}
      <div className="bg-black/60 backdrop-blur-md px-4 py-3 flex items-center justify-between text-white border-b border-white/10 shrink-0 select-none">
        <div className="text-xs sm:text-sm font-bold truncate pr-4">
          {selectedPaper.subjectName} — Page {viewerPageIndex + 1} of{" "}
          {selectedPaper.pages.length}
        </div>

        <div className="flex items-center gap-3">
          {/* Zoom Buttons */}
          <div className="flex items-center gap-1 bg-white/10 rounded-lg p-0.5 border border-white/10 text-xs font-bold">
            <button
              type="button"
              onClick={() => setZoomLevel(100)}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                zoomLevel === 100 ? "bg-white text-black" : "text-white/80 hover:text-white"
              }`}
            >
              Fit
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(150)}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                zoomLevel === 150 ? "bg-white text-black" : "text-white/80 hover:text-white"
              }`}
            >
              150%
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(200)}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer ${
                zoomLevel === 200 ? "bg-white text-black" : "text-white/80 hover:text-white"
              }`}
            >
              200%
            </button>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close viewer"
            className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white font-bold transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Modal Main Viewport (scroll to pan) */}
      <div className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center relative">
        {/* Prev Page Button */}
        {viewerPageIndex > 0 && (
          <button
            type="button"
            onClick={() => setViewerPageIndex((prev) => prev - 1)}
            aria-label="Previous page"
            className="fixed left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer z-10"
          >
            &larr;
          </button>
        )}

        {/* Next Page Button */}
        {viewerPageIndex < selectedPaper.pages.length - 1 && (
          <button
            type="button"
            onClick={() => setViewerPageIndex((prev) => prev + 1)}
            aria-label="Next page"
            className="fixed right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer z-10"
          >
            &rarr;
          </button>
        )}

        {/* Zoomed Image Container */}
        <div
          style={{
            width: zoomLevel === 100 ? "auto" : `${zoomLevel}%`,
            maxWidth: zoomLevel === 100 ? "820px" : "none",
            userSelect: "none",
            WebkitUserSelect: "none",
            WebkitTouchCallout: "none",
          }}
          className="transition-all duration-150 relative drop-shadow-2xl flex items-center justify-center"
        >
          {selectedPaper.pages[viewerPageIndex] && (
            <Image
              src={selectedPaper.pages[viewerPageIndex].src}
              alt={`${selectedPaper.subjectName} page ${viewerPageIndex + 1}`}
              width={selectedPaper.pages[viewerPageIndex].width || 720}
              height={selectedPaper.pages[viewerPageIndex].height || 1019}
              draggable={false}
              priority
              className="rounded shadow-2xl object-contain max-h-[85vh] w-auto pointer-events-none"
              style={{
                maxHeight: zoomLevel === 100 ? "85vh" : "none",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
