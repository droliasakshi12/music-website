import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  CalendarDays,
  RefreshCcw,
  UserCircle,
  LogOut,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { to: "/teacher", end: true, label: "Dashboard", icon: LayoutDashboard },
  { to: "/teacher/schedule", label: "My Schedule", icon: CalendarDays },
  { to: "/teacher/reschedule", label: "Reschedule Class", icon: RefreshCcw },
  { to: "/teacher/profile", label: "Profile", icon: UserCircle },
];

export default function TeacherLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="min-h-screen bg-[#F8F4EC] flex flex-col md:flex-row">
      <aside className="md:w-64 shrink-0 bg-[#FFFDFC] border-b md:border-b-0 md:border-r border-gray-200 md:min-h-screen">
        <div className="p-6 border-b border-gray-200">
          <p className="text-xs uppercase tracking-wide text-gray-400">
            Teacher Portal
          </p>
          <p className="mt-1 text-lg font-display text-[#1B1B1B] truncate">
            {user?.name}
          </p>
        </div>

        <nav className="p-3 flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-visible">
          {navItems.map(({ to, end, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm whitespace-nowrap transition ${
                  isActive
                    ? "bg-[#E38B1A]/10 text-[#E38B1A]"
                    : "text-[#1B1B1B] hover:bg-gray-100"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-2xl text-sm text-[#1B1B1B] hover:bg-gray-100 transition md:mt-4"
          >
            <LogOut size={18} />
            Logout
          </button>
        </nav>
      </aside>

      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}
