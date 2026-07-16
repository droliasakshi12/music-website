import { useState, useRef } from "react";
import { Shield, UploadCloud, MessageSquare } from "lucide-react";
import toast from "react-hot-toast";
import Field from "../components/ui/Field";
import CropModal from "../components/gallery/CropModal";
import ImagePreview from "../components/gallery/ImagePreview";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 10;

export default function GalleryUpload() {
  const backend_url = import.meta.env.VITE_BACKEND_URL;
  const fileInputRef = useRef(null);

  const [adminKey, setAdminKey] = useState("");
  const [pendingFiles, setPendingFiles] = useState([]);
  const [queue, setQueue] = useState([]);
  const [caption, setCaption] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function addFiles(selected) {
    const accepted = [];

    for (const file of selected) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name} isn't a supported image type.`);
        continue;
      }
      if (file.size > MAX_SIZE) {
        toast.error(`${file.name} is larger than 10 MB.`);
        continue;
      }
      accepted.push({ id: crypto.randomUUID(), file });
    }

    setPendingFiles((prevPending) => {
      const combined = [...prevPending, ...accepted];
      const totalCount = queue.length + combined.length;
      if (totalCount > MAX_FILES) {
        toast.error(`You can upload at most ${MAX_FILES} photos at once.`);
        return combined.slice(0, Math.max(0, MAX_FILES - queue.length));
      }
      return combined;
    });
  }

  function handleDrop(e) {
    e.preventDefault();
    addFiles(Array.from(e.dataTransfer.files));
  }

  function removeFromQueue(id) {
    setQueue((prev) => {
      const item = prev.find((q) => q.id === id);
      if (item) URL.revokeObjectURL(item.previewUrl);
      return prev.filter((q) => q.id !== id);
    });
  }

  function handleCropConfirm({ crop, aspectRatio }) {
    const file = pendingFiles[0].file;
    setQueue((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        file,
        crop,
        aspectRatio,
        previewUrl: URL.createObjectURL(file),
      },
    ]);
    setPendingFiles((prev) => prev.slice(1));
  }

  function handleCropCancel() {
    setPendingFiles((prev) => prev.slice(1));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setSubmitting(true);
    try {
      const formData = new FormData();
      queue.forEach((item) => formData.append("files", item.file));
      formData.append("crops", JSON.stringify(queue.map((item) => item.crop)));
      if (caption) formData.append("caption", caption);

      const res = await fetch(`${backend_url}/api/gallery/upload`, {
        method: "POST",
        headers: { "X-Admin-Key": adminKey },
        credentials: "include",
        body: formData,
      });

      if (res.ok) {
        toast.success("📸 Photos added to the gallery!");
        queue.forEach((item) => URL.revokeObjectURL(item.previewUrl));
        setQueue([]);
        setPendingFiles([]);
        setCaption("");
      } else if (res.status === 401) {
        toast.error("Invalid admin key.");
      } else {
        const data = await res.json();
        toast.error(data.detail || "Upload failed. Please try again.");
      }
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again later.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="bg-[#F8F4EC] py-20 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-6xl text-[#1B1B1B] font-display">
          Add Gallery Photos
        </h2>

        <div className="w-30 h-[2px] bg-[#E38B1A] mx-auto mt-7 rounded-full" />

        <p className="mt-8 text-[#E38B1A] uppercase tracking-[3px] sm:tracking-[6px] text-xs sm:text-sm">
          Admin Only
        </p>

        <form onSubmit={handleSubmit} className="mt-12 text-left flex flex-col gap-6">
          <Field
            id="admin-key"
            label="Admin key"
            icon={Shield}
            type="password"
            placeholder="Admin key"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            required
          />

          <div
            onClick={() => fileInputRef.current.click()}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed border-[#E38B1A]/40 rounded-2xl py-12 px-6 text-center cursor-pointer hover:border-[#E38B1A] transition"
          >
            <UploadCloud className="mx-auto text-[#E38B1A]" size={36} />
            <p className="mt-3 text-gray-600">
              Drag photos here or click to browse
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={(e) => addFiles(Array.from(e.target.files))}
            />
          </div>

          {queue.length > 0 && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {queue.map((item) => (
                <ImagePreview
                  key={item.id}
                  item={item}
                  onRemove={() => removeFromQueue(item.id)}
                />
              ))}
            </div>
          )}

          <Field
            id="caption"
            label="Caption"
            icon={MessageSquare}
            type="text"
            placeholder="Optional caption for these photos"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting || queue.length === 0 || pendingFiles.length > 0}
            className="px-10 py-4 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? "Uploading…" : "Upload Photos"}
          </button>
        </form>
      </div>

      {pendingFiles.length > 0 && (
        <CropModal
          key={pendingFiles[0].id}
          file={pendingFiles[0].file}
          current={queue.length + 1}
          total={queue.length + pendingFiles.length}
          onConfirm={handleCropConfirm}
          onCancel={handleCropCancel}
        />
      )}
    </section>
  );
}
