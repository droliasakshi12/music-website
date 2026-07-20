import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import StatusPill from "../../components/ui/StatusPill";

const backend_url = import.meta.env.VITE_BACKEND_URL;

export default function History() {
  const { batchId } = useParams();
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(
          `${backend_url}/api/teacher/batches/${batchId}/history`,
          { credentials: "include" }
        );
        if (res.status === 404) {
          toast.error("Batch not found.");
          navigate("/teacher/schedule");
          return;
        }
        if (!res.ok) throw new Error("Failed to load history");

        const data = await res.json();
        setHistory(data.history);
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load class history. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  return (
    <div>
      <button
        onClick={() => navigate(`/teacher/batches/${batchId}`)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#E38B1A] transition"
      >
        <ArrowLeft size={16} />
        Back to Batch
      </button>

      <h1 className="mt-4 text-3xl sm:text-4xl font-display text-[#1B1B1B]">
        Class History
      </h1>

      {loading ? (
        <div className="mt-8 flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse bg-gray-200 rounded-2xl h-24" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <p className="mt-8 text-gray-500">No past classes yet.</p>
      ) : (
        <div className="mt-8 flex flex-col gap-4">
          {history.map((session) => (
            <div
              key={session.id}
              className="bg-white border border-gray-200 rounded-2xl p-5"
            >
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-sm text-gray-500">
                    {new Date(session.date).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  {session.topic_covered && (
                    <p className="mt-2 text-[#1B1B1B]">{session.topic_covered}</p>
                  )}
                  {session.homework && (
                    <p className="mt-1 text-sm text-gray-500">
                      Homework: {session.homework}
                    </p>
                  )}
                  {session.teacher_notes && (
                    <p className="mt-1 text-sm text-gray-500">
                      Notes: {session.teacher_notes}
                    </p>
                  )}
                </div>
                <StatusPill status={session.status} />
              </div>

              <div className="mt-3 flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <CheckCircle2 size={14} className="text-green-600" />
                  {session.present_count} present
                </span>
                <span className="flex items-center gap-1">
                  <XCircle size={14} className="text-amber-600" />
                  {session.absent_count} absent
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
