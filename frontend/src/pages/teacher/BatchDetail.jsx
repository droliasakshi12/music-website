import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, History as HistoryIcon, ClipboardCheck, BookOpen } from "lucide-react";
import toast from "react-hot-toast";
import StatusPill from "../../components/ui/StatusPill";

const backend_url = import.meta.env.VITE_BACKEND_URL;
const SESSION_STATUSES = ["scheduled", "completed", "cancelled", "postponed"];

export default function BatchDetail() {
  const { batchId } = useParams();
  const navigate = useNavigate();

  const [batch, setBatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendance, setAttendance] = useState({});
  const [savingAttendance, setSavingAttendance] = useState(false);
  const [sessionForm, setSessionForm] = useState({
    topic_covered: "",
    homework: "",
    teacher_notes: "",
    status: "scheduled",
  });
  const [savingSession, setSavingSession] = useState(false);

  async function loadBatch() {
    try {
      const res = await fetch(`${backend_url}/api/teacher/batches/${batchId}`, {
        credentials: "include",
      });
      if (res.status === 404) {
        toast.error("Batch not found.");
        navigate("/teacher/schedule");
        return;
      }
      if (!res.ok) throw new Error("Failed to load batch");

      const data = await res.json();
      setBatch(data);

      const initialAttendance = {};
      data.students.forEach((s) => {
        initialAttendance[s.id] = s.attendance_status || "present";
      });
      setAttendance(initialAttendance);

      if (data.current_session) {
        setSessionForm({
          topic_covered: data.current_session.topic_covered || "",
          homework: data.current_session.homework || "",
          teacher_notes: data.current_session.teacher_notes || "",
          status: data.current_session.status,
        });
      }
    } catch (error) {
      console.log(error);
      toast.error("Couldn't load this batch. Please try again later.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    (async () => {
      await loadBatch();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [batchId]);

  async function handleSaveAttendance() {
    if (!batch.current_session) return;

    setSavingAttendance(true);
    try {
      const records = Object.entries(attendance).map(([student_id, status]) => ({
        student_id,
        status,
      }));

      const res = await fetch(
        `${backend_url}/api/teacher/sessions/${batch.current_session.id}/attendance`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ records }),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.detail || "Failed to save attendance");
      }

      toast.success("Attendance saved.");
    } catch (error) {
      console.log(error);
      toast.error(error.message || "Couldn't save attendance.");
    } finally {
      setSavingAttendance(false);
    }
  }

  async function handleSaveSession(e) {
    e.preventDefault();
    if (!batch.current_session) return;

    setSavingSession(true);
    try {
      const res = await fetch(
        `${backend_url}/api/teacher/sessions/${batch.current_session.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(sessionForm),
        }
      );

      if (!res.ok) throw new Error("Failed to save class details");

      toast.success("Class details saved.");
      await loadBatch();
    } catch (error) {
      console.log(error);
      toast.error("Couldn't save class details.");
    } finally {
      setSavingSession(false);
    }
  }

  if (loading) {
    return <div className="animate-pulse bg-gray-200 rounded-2xl h-96" />;
  }

  if (!batch) return null;

  return (
    <div>
      <button
        onClick={() => navigate("/teacher/schedule")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-[#E38B1A] transition"
      >
        <ArrowLeft size={16} />
        Back to Schedule
      </button>

      <div className="mt-4 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl sm:text-4xl font-display text-[#1B1B1B]">
            {batch.course_name}
          </h1>
          <p className="text-gray-500">
            {batch.batch_name} · {batch.instrument} · {batch.days.join(", ")} at{" "}
            {batch.time}
            {batch.room ? ` · ${batch.room}` : ""}
          </p>
          <p className="mt-1 text-sm text-gray-500">
            {batch.completed_classes} / {batch.total_classes} classes completed (
            {batch.remaining_classes} remaining)
          </p>
        </div>

        <Link
          to={`/teacher/batches/${batchId}/history`}
          className="flex items-center gap-2 px-4 py-2 min-h-11 border border-gray-200 rounded-2xl text-sm text-[#1B1B1B] hover:border-[#E38B1A] transition"
        >
          <HistoryIcon size={16} />
          View History
        </Link>
      </div>

      {!batch.current_session ? (
        <p className="mt-8 text-gray-500">No upcoming or in-progress class for this batch.</p>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Attendance */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <ClipboardCheck size={18} className="text-[#E38B1A]" />
              <h2 className="text-xl font-display text-[#1B1B1B]">Attendance</h2>
              <StatusPill status={batch.current_session.status} />
            </div>

            {batch.students.length === 0 ? (
              <p className="text-gray-500 text-sm">No students enrolled.</p>
            ) : (
              <div className="flex flex-col gap-3">
                {batch.students.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between gap-3 py-2 border-b border-gray-100 last:border-0"
                  >
                    <span className="text-sm text-[#1B1B1B]">{student.name}</span>

                    <div className="flex gap-2">
                      {["present", "absent"].map((status) => (
                        <label
                          key={status}
                          className={`px-3 py-1.5 min-h-9 rounded-full text-xs cursor-pointer border transition capitalize ${
                            attendance[student.id] === status
                              ? status === "present"
                                ? "bg-green-100 text-green-700 border-green-200"
                                : "bg-amber-100 text-amber-700 border-amber-200"
                              : "border-gray-200 text-gray-500"
                          }`}
                        >
                          <input
                            type="radio"
                            name={`attendance-${student.id}`}
                            value={status}
                            checked={attendance[student.id] === status}
                            onChange={() =>
                              setAttendance((prev) => ({ ...prev, [student.id]: status }))
                            }
                            className="sr-only"
                          />
                          {status}
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleSaveAttendance}
              disabled={savingAttendance || batch.students.length === 0}
              className="mt-6 w-full py-3 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {savingAttendance ? "Saving..." : "Save Attendance"}
            </button>
          </div>

          {/* Lesson details */}
          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={18} className="text-[#E38B1A]" />
              <h2 className="text-xl font-display text-[#1B1B1B]">Class Details</h2>
            </div>

            <form onSubmit={handleSaveSession} className="grid gap-4">
              <div>
                <label className="text-sm text-gray-500">Topic Covered</label>
                <textarea
                  value={sessionForm.topic_covered}
                  onChange={(e) =>
                    setSessionForm((prev) => ({ ...prev, topic_covered: e.target.value }))
                  }
                  rows={2}
                  className="mt-1 w-full border border-gray-200 rounded-2xl p-3 focus:outline-none focus:border-[#E38B1A]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500">Homework</label>
                <textarea
                  value={sessionForm.homework}
                  onChange={(e) =>
                    setSessionForm((prev) => ({ ...prev, homework: e.target.value }))
                  }
                  rows={2}
                  className="mt-1 w-full border border-gray-200 rounded-2xl p-3 focus:outline-none focus:border-[#E38B1A]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500">Teacher Notes</label>
                <textarea
                  value={sessionForm.teacher_notes}
                  onChange={(e) =>
                    setSessionForm((prev) => ({ ...prev, teacher_notes: e.target.value }))
                  }
                  rows={2}
                  className="mt-1 w-full border border-gray-200 rounded-2xl p-3 focus:outline-none focus:border-[#E38B1A]"
                />
              </div>

              <div>
                <label className="text-sm text-gray-500">Status</label>
                <select
                  value={sessionForm.status}
                  onChange={(e) =>
                    setSessionForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                  className="mt-1 w-full border border-gray-200 rounded-2xl p-3 focus:outline-none focus:border-[#E38B1A] capitalize"
                >
                  {SESSION_STATUSES.map((status) => (
                    <option key={status} value={status} className="capitalize">
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={savingSession}
                className="mt-2 w-full py-3 min-h-11 bg-[#E38B1A] text-white rounded-2xl hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {savingSession ? "Saving..." : "Save Class Details"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
