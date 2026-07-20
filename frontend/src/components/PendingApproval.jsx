import { Clock } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function PendingApproval() {
  const { logout } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center bg-[#F8F4EC] px-4">
      <div className="w-full max-w-md bg-[#FFFDFC] rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.1)] p-8 sm:p-10 text-center">
        <div className="w-16 h-16 rounded-full bg-[#E38B1A]/10 flex items-center justify-center mx-auto mb-6">
          <Clock size={32} className="text-[#E38B1A]" />
        </div>

        <h2 className="text-2xl sm:text-3xl text-[#1B1B1B] font-display">
          Almost there
        </h2>

        <p className="mt-3 text-gray-500">
          Your account is waiting for admin approval.
        </p>

        <button
          onClick={logout}
          className="mt-8 w-full py-3 min-h-11 border border-[#1B1B1B]/20 text-[#1B1B1B] rounded-2xl hover:bg-gray-50 transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
}
