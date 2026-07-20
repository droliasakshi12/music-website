const STATUS_STYLES = {
  scheduled: "bg-gray-100 text-gray-700",
  completed: "bg-green-100 text-green-700",
  cancelled: "bg-amber-100 text-amber-700",
  postponed: "bg-amber-100 text-amber-700",
  rescheduled: "bg-[#E38B1A]/10 text-[#E38B1A]",
};

export default function StatusPill({ status }) {
  const className = STATUS_STYLES[status] || "bg-gray-100 text-gray-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs capitalize ${className}`}>
      {status}
    </span>
  );
}
