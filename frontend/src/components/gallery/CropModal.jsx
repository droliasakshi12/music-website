import { useState, useEffect, useMemo, useCallback } from "react";
import Cropper from "react-easy-crop";
import { X } from "lucide-react";

const ASPECT_OPTIONS = [
  { key: "original", label: "Original", value: null },
  { key: "square", label: "Square", value: 1 },
  { key: "landscape", label: "Landscape", value: 4 / 3 },
  { key: "portrait", label: "Portrait", value: 3 / 4 },
];

const MIN_WIDTH = 1200;
const MIN_HEIGHT = 800;

export default function CropModal({ file, onConfirm, onCancel, current, total }) {
  const imageSrc = useMemo(() => URL.createObjectURL(file), [file]);
  const [aspectKey, setAspectKey] = useState("original");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [naturalDims, setNaturalDims] = useState(null);

  useEffect(() => {
    return () => URL.revokeObjectURL(imageSrc);
  }, [imageSrc]);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setNaturalDims({ width: img.naturalWidth, height: img.naturalHeight });
    img.src = imageSrc;
  }, [imageSrc]);

  const onCropComplete = useCallback((_croppedArea, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  const aspectValue = ASPECT_OPTIONS.find((o) => o.key === aspectKey)?.value ?? null;
  const isLowRes = naturalDims && (naturalDims.width < MIN_WIDTH || naturalDims.height < MIN_HEIGHT);

  function handleConfirm() {
    if (aspectKey === "original" || !croppedAreaPixels) {
      onConfirm({ crop: null, aspectRatio: "original" });
      return;
    }

    onConfirm({
      crop: {
        aspect_ratio: aspectKey,
        x: Math.round(croppedAreaPixels.x),
        y: Math.round(croppedAreaPixels.y),
        width: Math.round(croppedAreaPixels.width),
        height: Math.round(croppedAreaPixels.height),
      },
      aspectRatio: aspectKey,
    });
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <div className="bg-[#FFFDFC] rounded-[32px] w-full max-w-2xl p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <h3 className="text-xl sm:text-2xl text-[#1B1B1B] font-display">
            Crop Photo {current} of {total}
          </h3>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Cancel"
            className="p-2 min-w-11 min-h-11 flex items-center justify-center text-gray-500 hover:text-orange-500 transition"
          >
            <X size={22} />
          </button>
        </div>

        <div className="relative w-full h-[400px] sm:h-[480px] bg-black/5 rounded-2xl overflow-hidden">
          {imageSrc && (
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspectValue ?? undefined}
              cropShape="rect"
              showGrid={aspectKey !== "original"}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          )}
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          {ASPECT_OPTIONS.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setAspectKey(option.key)}
              className={
                aspectKey === option.key
                  ? "px-5 py-2 bg-[#E38B1A] text-white rounded-2xl transition"
                  : "px-5 py-2 border border-[#E38B1A]/40 text-[#1B1B1B] rounded-2xl hover:border-[#E38B1A] transition"
              }
            >
              {option.label}
            </button>
          ))}
        </div>

        {isLowRes && (
          <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-center">
            This image has a very low resolution and may appear blurry.
          </p>
        )}

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 min-h-11 border border-gray-300 text-gray-700 rounded-2xl hover:bg-gray-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="px-6 py-3 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition shadow-lg"
          >
            Use this crop
          </button>
        </div>
      </div>
    </div>
  );
}
