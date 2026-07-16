import { X } from "lucide-react";

const ASPECT_CLASS = {
  original: "aspect-square",
  square: "aspect-square",
  landscape: "aspect-[4/3]",
  portrait: "aspect-[3/4]",
};

const ASPECT_LABEL = {
  original: "Original",
  square: "Square",
  landscape: "Landscape",
  portrait: "Portrait",
};

export default function ImagePreview({ item, onRemove }) {
  return (
    <div className="relative">
      <img
        src={item.previewUrl}
        alt={item.file.name}
        className={`w-full ${ASPECT_CLASS[item.aspectRatio] || "aspect-square"} object-cover rounded-xl`}
      />
      <span className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] uppercase tracking-wide px-2 py-1 rounded-full">
        {ASPECT_LABEL[item.aspectRatio] || "Original"}
      </span>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove"
        className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow"
      >
        <X size={16} className="text-gray-700" />
      </button>
    </div>
  );
}
