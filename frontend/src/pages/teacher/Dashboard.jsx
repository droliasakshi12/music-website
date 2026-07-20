import { useEffect, useState } from "react";
import { CalendarDays, Music, Clock, ArrowUpRight } from "lucide-react";
import toast from "react-hot-toast";

const backend_url = import.meta.env.VITE_BACKEND_URL;

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${backend_url}/api/teacher/dashboard`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to load dashboard");
        setData(await res.json());
      } catch (error) {
        console.log(error);
        toast.error("Couldn't load your dashboard. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="animate-pulse bg-gray-200 rounded-2xl h-32" />
        ))}
      </div>
    );
  }

  if (!data) return null;

  const stats = [
    { label: "Today's Classes", value: data.todays_classes_count, icon: Clock },
    { label: "Upcoming Classes", value: data.upcoming_classes_count, icon: ArrowUpRight },
  ];

  return (
    <div>
      <h1 className="text-3xl sm:text-4xl font-display text-[#1B1B1B]">
        Welcome back, {data.teacher_name.split(" ")[0]}
      </h1>

      <div className="mt-2 flex items-center gap-2 text-gray-500">
        <CalendarDays size={16} />
        <span>{data.today_date}</span>
      </div>

      {data.specialization.length > 0 && (
        <div className="mt-4 flex items-center gap-2 flex-wrap">
          <Music size={16} className="text-[#E38B1A]" />
          {data.specialization.map((s) => (
            <span
              key={s}
              className="rounded-full px-3 py-1 text-xs bg-[#E38B1A]/10 text-[#E38B1A]"
            >
              {s}
            </span>
          ))}
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white border border-gray-200 rounded-2xl p-6 flex items-center justify-between"
          >
            <div>
              <p className="text-gray-500 text-sm">{label}</p>
              <p className="mt-2 text-3xl font-display text-[#1B1B1B]">{value}</p>
            </div>
            <div className="w-12 h-12 rounded-full bg-[#E38B1A]/10 flex items-center justify-center">
              <Icon size={22} className="text-[#E38B1A]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
