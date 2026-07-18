import { useEffect } from "react";
import { X } from "lucide-react";

export default function Modal({
  open,
  onClose,
  widthClass = "sm:max-w-lg",
  paddingClass = "p-5 sm:p-8 md:p-10",
  children,
}) {
  useEffect(() => {
    if (!open) return;

    document.body.style.overflow = "hidden";

    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className={`relative w-[95%] sm:w-full ${widthClass} bg-[#FFFDFC] rounded-3xl sm:rounded-[20px] shadow-[0_20px_60px_rgba(0,0,0,0.25)] ${paddingClass} max-h-[90vh] overflow-y-auto`}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 sm:top-5 sm:right-5 p-2 min-w-11 min-h-11 flex items-center justify-center text-gray-700 hover:text-black transition"
        >
          <X size={30} />
        </button>
        {children}
      </div>
    </div>
  );
}
