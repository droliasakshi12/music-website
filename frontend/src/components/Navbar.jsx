import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { User, Menu, X } from "lucide-react";
import logo from "../assets/logo.png";
import LoginModal from "./auth/LoginModal";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, loading, logout } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const accountChip = user && (
    <div className="flex items-center gap-2 px-3 py-1.5">
      {user.picture ? (
        <img
          src={user.picture}
          alt={user.name}
          referrerPolicy="no-referrer"
          className="w-8 h-8 rounded-full object-cover"
        />
      ) : (
        <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center">
          <User size={16} className="text-orange-500" />
        </div>
      )}

      <span className="text-sm text-[#1B1B1B]">
        {user.name.split(" ")[0]}
      </span>

      {user.role === "admin" && (
        <span className="bg-[#E38B1A] text-white rounded-full px-2 text-[10px] py-0.5">
          Admin
        </span>
      )}
    </div>
  );

  return (
    <nav className="bg-[#F8F4EC] px-4 sm:px-6 lg:px-8 py-3 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Logo + Wordmark */}
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img
            src={logo}
            alt="FifthNote Logo"
            className="h-9 w-9 md:h-11 md:w-11 rounded-lg object-contain"
          />
          <span className="text-xl md:text-2xl tracking-wide text-[#1B1B1B] font-display">
            FifthNote
          </span>
        </Link>

        {/* Center: desktop nav links */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `pb-1 text-sm uppercase tracking-wide border-b-2 transition ${
                isActive
                  ? "text-[#E38B1A] border-[#E38B1A]"
                  : "text-[#1B1B1B] border-transparent hover:text-orange-500"
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/courses"
            className={({ isActive }) =>
              `pb-1 text-sm uppercase tracking-wide border-b-2 transition ${
                isActive
                  ? "text-[#E38B1A] border-[#E38B1A]"
                  : "text-[#1B1B1B] border-transparent hover:text-orange-500"
              }`
            }
          >
            Courses
          </NavLink>
          <NavLink
            to="/gallery"
            className={({ isActive }) =>
              `pb-1 text-sm uppercase tracking-wide border-b-2 transition ${
                isActive
                  ? "text-[#E38B1A] border-[#E38B1A]"
                  : "text-[#1B1B1B] border-transparent hover:text-orange-500"
              }`
            }
          >
            Gallery
          </NavLink>
        </div>

        {/* Right: desktop auth area */}
        <div className="hidden md:flex items-center gap-3">
          {loading ? null : user ? (
            <>
              {accountChip}

              <button
                onClick={handleLogout}
                className="px-5 py-2 border border-[#1B1B1B]/20 text-[#1B1B1B] rounded-lg hover:bg-white transition text-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => setShowLogin(true)}
              className="px-5 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition text-sm font-medium"
            >
              Login
            </button>
          )}
        </div>

        {/* Hamburger (mobile) */}
        <button
          onClick={() => setMenuOpen((o) => !o)}
          aria-expanded={menuOpen}
          aria-label="Toggle menu"
          className="md:hidden p-2 min-w-11 min-h-11 flex items-center justify-center text-[#1B1B1B] shrink-0"
        >
          {menuOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="md:hidden mt-3 pt-3 border-t border-orange-200 flex flex-col gap-3">
          <NavLink
            to="/"
            end
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `transition py-2 ${
                isActive
                  ? "text-[#E38B1A] font-medium"
                  : "text-[#1B1B1B] hover:text-orange-500"
              }`
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/courses"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `transition py-2 ${
                isActive
                  ? "text-[#E38B1A] font-medium"
                  : "text-[#1B1B1B] hover:text-orange-500"
              }`
            }
          >
            Courses
          </NavLink>

          <NavLink
            to="/gallery"
            onClick={() => setMenuOpen(false)}
            className={({ isActive }) =>
              `transition py-2 ${
                isActive
                  ? "text-[#E38B1A] font-medium"
                  : "text-[#1B1B1B] hover:text-orange-500"
              }`
            }
          >
            Gallery
          </NavLink>

          {loading ? null : user ? (
            <>
              {accountChip}

              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="w-full py-3 min-h-11 border border-orange-500 text-orange-500 rounded-xl hover:bg-orange-100 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setShowLogin(true);
                setMenuOpen(false);
              }}
              className="w-full py-3 min-h-11 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition"
            >
              Login
            </button>
          )}
        </div>
      )}

      <LoginModal showModal={showLogin} setShowModal={setShowLogin} />
    </nav>
  );
}

export default Navbar;
