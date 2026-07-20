import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";

const backend_url = import.meta.env.VITE_BACKEND_URL;

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // restoring the session on page load
  useEffect(() => {
    async function restoreSession() {
      try {
        const res = await fetch(`${backend_url}/api/auth/me`, {
          credentials: "include",
        });

        if (res.ok) {
          setUser(await res.json());
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }

    restoreSession();
  }, []);

  async function loginWithGoogle(credential) {
    try {
      const res = await fetch(`${backend_url}/api/auth/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ credential }),
      });

      const data = await res.json();

      if (res.ok) {
        setUser(data);
        toast.success(`🎵 Welcome, ${data.name.split(" ")[0]}!`);
        return true;
      }

      if (res.status === 403 && data.detail) {
        toast.error(data.detail);
      } else {
        toast.error("Google sign-in failed. Please try again.");
      }
      return false;
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again later.");
      return false;
    }
  }

  async function loginAsTeacher(credential) {
    try {
      const res = await fetch(`${backend_url}/api/auth/google/teacher`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ credential }),
      });

      const data = await res.json();

      if (res.ok) {
        setUser(data);
        if (data.teacher_status === "pending") {
          toast("Your account is waiting for admin approval.");
        } else {
          toast.success(`🎵 Welcome, ${data.name.split(" ")[0]}!`);
        }
        return true;
      }

      if (data.detail) {
        toast.error(data.detail);
      } else {
        toast.error("Google sign-in failed. Please try again.");
      }
      return false;
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again later.");
      return false;
    }
  }

  async function adminLogin(email, password) {
    try {
      const res = await fetch(`${backend_url}/api/auth/admin-login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const data = await res.json();
        setUser(data);
        toast.success(`Welcome back, ${data.name}!`);
        return true;
      }
      toast.error("Invalid email or password.");
      return false;
    } catch (error) {
      console.log(error);
      toast.error("Something went wrong. Please try again later.");
      return false;
    }
  }

  async function logout() {
    try {
      await fetch(`${backend_url}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.log(error);
    }

    setUser(null);
    toast.success("Signed out.");
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, loginWithGoogle, loginAsTeacher, adminLogin, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
