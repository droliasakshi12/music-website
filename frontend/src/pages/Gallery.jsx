import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Music } from "lucide-react";
import toast from "react-hot-toast";
import Masonry, { ResponsiveMasonry } from "react-responsive-masonry";
import Lightbox from "../components/Lightbox";
import { useAuth } from "../context/AuthContext";

const PAGE_SIZE = 24;

export default function Gallery() {
  const backend_url = import.meta.env.VITE_BACKEND_URL;
  const { user } = useAuth();
  const navigate = useNavigate();
  const [photos, setPhotos] = useState([]);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  async function loadPhotos(skip) {
    const res = await fetch(`${backend_url}/api/gallery?skip=${skip}&limit=${PAGE_SIZE}`);
    const data = await res.json();

    if (!res.ok) {
      throw new Error("Failed to load gallery");
    }

    return data;
  }

  useEffect(() => {
    (async () => {
      try {
        const data = await loadPhotos(0);
        setPhotos(data.photos);
        setCount(data.count);
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load the gallery. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleLoadMore() {
    setLoadingMore(true);
    try {
      const data = await loadPhotos(photos.length);
      setPhotos((prev) => [...prev, ...data.photos]);
      setCount(data.count);
    } catch (error) {
      console.log(error);
      toast.error("Couldn't load more photos. Please try again later.");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className="bg-[#F8F4EC] py-20 sm:py-24 lg:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl lg:text-6xl text-[#1B1B1B] font-display">
          Moments From Our Classes
        </h2>

        <div className="w-30 h-[2px] bg-[#E38B1A] mx-auto mt-7 rounded-full" />

        <p className="mt-8 text-[#E38B1A] uppercase tracking-[3px] sm:tracking-[6px] text-xs sm:text-sm">
          Our Gallery
        </p>

        {user?.role === "admin" && (
          <button
            onClick={() => navigate("/gallery/upload")}
            className="mt-8 px-6 py-3 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition shadow-lg"
          >
            Upload Photo
          </button>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-gray-200 rounded-2xl h-64"
              />
            ))}
          </div>
        ) : photos.length === 0 ? (
          <div className="mt-16 flex flex-col items-center gap-4 text-gray-600">
            <Music size={40} className="text-[#E38B1A]" />
            <p className="text-lg">Photos coming soon…</p>
          </div>
        ) : (
          <>
            <div className="mt-16">
              <ResponsiveMasonry columnsCountBreakPoints={{ 350: 1, 640: 2, 1024: 3 }}>
                <Masonry gutter="24px">
                  {photos.map((photo, i) => (
                    <div
                      key={photo.id}
                      className="relative cursor-pointer group"
                      onClick={() => setLightboxIndex(i)}
                    >
                      <img
                        src={photo.display_url || photo.image_url}
                        alt={photo.caption || "Gallery photo"}
                        className="w-full h-auto object-contain rounded-2xl shadow-sm transition group-hover:opacity-90 group-hover:scale-[1.02]"
                        loading="lazy"
                      />
                      {photo.caption && (
                        <p className="mt-2 text-gray-600 text-sm truncate">
                          {photo.caption}
                        </p>
                      )}
                    </div>
                  ))}
                </Masonry>
              </ResponsiveMasonry>
            </div>

            {photos.length < count && (
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="mt-12 px-10 py-4 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loadingMore ? "Loading…" : "Load More"}
              </button>
            )}
          </>
        )}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          photos={photos}
          startIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
        />
      )}
    </section>
  );
}
