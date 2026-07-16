import { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

export default function Lightbox({ photos, startIndex, onClose }) {
  const [index, setIndex] = useState(startIndex);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + photos.length) % photos.length);
      if (e.key === "ArrowRight") setIndex((i) => (i + 1) % photos.length);
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose, photos.length]);

  const photo = photos[index];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 sm:top-5 sm:right-5 p-2 min-w-11 min-h-11 flex items-center justify-center text-white hover:text-orange-400 transition"
      >
        <X size={30} />
      </button>

      {photos.length > 1 && (
        <button
          onClick={() => setIndex((i) => (i - 1 + photos.length) % photos.length)}
          aria-label="Previous photo"
          className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 p-2 min-w-11 min-h-11 flex items-center justify-center text-white hover:text-orange-400 transition"
        >
          <ChevronLeft size={36} />
        </button>
      )}

      <div className="max-w-3xl w-full">
        <img
          src={photo.image_url}
          alt={photo.caption || "Gallery photo"}
          className="w-full max-h-[80vh] object-contain rounded-[32px]"
        />
        {photo.caption && (
          <p className="mt-4 text-center text-gray-200">{photo.caption}</p>
        )}
      </div>

      {photos.length > 1 && (
        <button
          onClick={() => setIndex((i) => (i + 1) % photos.length)}
          aria-label="Next photo"
          className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 p-2 min-w-11 min-h-11 flex items-center justify-center text-white hover:text-orange-400 transition"
        >
          <ChevronRight size={36} />
        </button>
      )}
    </div>
  );
}
