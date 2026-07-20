import { useEffect, useState } from "react";
import { RefreshCcw } from "lucide-react";
import toast from "react-hot-toast";
import StatusPill from "../../components/ui/StatusPill";

const backend_url = import.meta.env.VITE_BACKEND_URL;

export default function Reschedule() {
  const [batches, setBatches] = useState([]);
  const [batchId, setBatchId] = useState("");
  const [sessions, setSessions] = useState([]);
  const [loadingSessions, setLoadingSessions] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${backend_url}/api/teacher/schedule`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load batches");
        const data = await res.json();
        setBatches(data.batches);
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load your batches. Please try again later.");
      }
    })();
  }, []);

  useEffect(() => {
    if (!batchId) return;

    (async () => {
      try {
        const res = await fetch(
          `${backend_url}/api/teacher/batches/${batchId}/history`,
          { credentials: "include" }
        );
        if (!res.ok) throw new Error("Failed to load sessions");
        const data = await res.json();
        setSessions(
          data.history.filter((s) => s.status === "postponed" || s.status === "cancelled")
        );
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load classes for this batch.");
      } finally {
        setLoadingSessions(false);
      }
    })();
  }, [batchId]);

  function handleBatchChange(e) {
    const value = e.target.value;
    setBatchId(value);
    setSessions([]);
    setSessionId("");
    setLoadingSessions(Boolean(value));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!sessionId || !newDate || !newTime) return;

    setSubmitting(true);
    try {
      const res = await fetch(
        `${backend_url}/api/teacher/sessions/${sessionId}/reschedule`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            new_date: new Date(newDate).toISOString(),
            new_time: newTime,
          }),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to reschedule class");
      }

      toast.success("Class rescheduled.");
      setNewDate("");
      setNewTime("");
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      setSessionId("");
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Couldn't reschedule this class.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl sm:text-4xl font-display text-[#1B1B1B]">
        Reschedule Class
      </h1>
      <p className="mt-2 text-gray-500">
        Pick a postponed or cancelled class and set a new date and time.
      </p>

      <div className="mt-8 max-w-xl bg-white border border-gray-200 rounded-2xl p-6">
        <div>
          <label className="text-sm text-gray-500">Batch</label>
          <select
            value={batchId}
            onChange={handleBatchChange}
            className="mt-1 w-full border border-gray-200 rounded-2xl p-3 focus:outline-none focus:border-[#E38B1A]"
          >
            <option value="">Select a batch</option>
            {batches.map((batch) => (
              <option key={batch.id} value={batch.id}>
                {batch.course_name} · {batch.batch_name}
              </option>
            ))}
          </select>
        </div>

        {batchId && (
          <div className="mt-4">
            <label className="text-sm text-gray-500">Class to Reschedule</label>

            {loadingSessions ? (
              <div className="mt-2 animate-pulse bg-gray-200 rounded-2xl h-12" />
            ) : sessions.length === 0 ? (
              <p className="mt-2 text-sm text-gray-500">
                No postponed or cancelled classes for this batch.
              </p>
            ) : (
              <div className="mt-2 flex flex-col gap-2">
                {sessions.map((session) => (
                  <label
                    key={session.id}
                    className={`flex items-center justify-between gap-3 p-3 rounded-2xl border cursor-pointer transition ${
                      sessionId === session.id
                        ? "border-[#E38B1A] bg-[#E38B1A]/5"
                        : "border-gray-200"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="session"
                        value={session.id}
                        checked={sessionId === session.id}
                        onChange={() => setSessionId(session.id)}
                      />
                      <span className="text-sm text-[#1B1B1B]">
                        {new Date(session.date).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </span>
                    </span>
                    <StatusPill status={session.status} />
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        {sessionId && (
          <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
            <div>
              <label className="text-sm text-gray-500">New Date</label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                required
                className="mt-1 w-full border border-gray-200 rounded-2xl p-3 focus:outline-none focus:border-[#E38B1A]"
              />
            </div>

            <div>
              <label className="text-sm text-gray-500">New Time</label>
              <input
                type="text"
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                placeholder="e.g. 5:00 PM"
                required
                className="mt-1 w-full border border-gray-200 rounded-2xl p-3 focus:outline-none focus:border-[#E38B1A]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex items-center justify-center gap-2 w-full py-3 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RefreshCcw size={18} />
              {submitting ? "Rescheduling..." : "Reschedule Class"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
