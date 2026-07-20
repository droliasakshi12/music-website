import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Clock, MapPin, Music } from "lucide-react";
import toast from "react-hot-toast";
import StatusPill from "../../components/ui/StatusPill";

const backend_url = import.meta.env.VITE_BACKEND_URL;

export default function Schedule() {
  const navigate = useNavigate();
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${backend_url}/api/teacher/schedule`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load schedule");
        const data = await res.json();
        setBatches(data.batches);
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load your schedule. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      <h1 className="text-3xl sm:text-4xl font-display text-[#1B1B1B]">
        My Schedule
      </h1>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 rounded-2xl h-44" />
          ))}
        </div>
      ) : batches.length === 0 ? (
        <p className="mt-8 text-gray-500">No batches assigned yet.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((batch) => (
            <button
              key={batch.id}
              onClick={() => navigate(`/teacher/batches/${batch.id}`)}
              className="text-left bg-white border border-gray-200 rounded-2xl p-6 hover:border-[#E38B1A] transition"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-display text-[#1B1B1B]">
                    {batch.course_name}
                  </p>
                  <p className="text-sm text-gray-500">{batch.batch_name}</p>
                </div>
                {batch.next_session && (
                  <StatusPill status={batch.next_session.status} />
                )}
              </div>

              <div className="mt-4 flex flex-col gap-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Music size={14} className="text-[#E38B1A]" />
                  <span>{batch.instrument}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={14} className="text-[#E38B1A]" />
                  <span>
                    {batch.days.join(", ")} · {batch.time}
                  </span>
                </div>
                {batch.room && (
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-[#E38B1A]" />
                    <span>{batch.room}</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
                {batch.completed_classes} / {batch.total_classes} classes completed
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
