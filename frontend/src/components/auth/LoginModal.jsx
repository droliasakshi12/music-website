import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogIn,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Shield,
  ArrowLeft,
  GraduationCap,
} from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../context/AuthContext";
import Modal from "../ui/Modal";
import Field from "../ui/Field";

export default function LoginModal({ showModal, setShowModal }) {
  const { loginWithGoogle, loginAsTeacher, verifyTeacherOtp, resendTeacherOtp, adminLogin } =
    useAuth();
  const navigate = useNavigate();

  // "google" | "admin" | "teacher" | "teacher-otp"
  const [view, setView] = useState("google");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [otpTeacherId, setOtpTeacherId] = useState(null);
  const [otpCode, setOtpCode] = useState("");
  const [otpSubmitting, setOtpSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  function closeModal() {
    setShowModal(false);
    setView("google");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setOtpTeacherId(null);
    setOtpCode("");
  }

  async function handleGoogleSuccess(credentialResponse) {
    const ok = await loginWithGoogle(credentialResponse.credential);
    if (ok) closeModal();
  }

  async function handleTeacherGoogleSuccess(credentialResponse) {
    const result = await loginAsTeacher(credentialResponse.credential);
    if (result.otpRequired) {
      setOtpTeacherId(result.teacherId);
      setView("teacher-otp");
    } else if (!result.failed) {
      closeModal();
      navigate("/teacher");
    }
  }

  async function handleAdminSubmit(e) {
    e.preventDefault();

    setSubmitting(true);
    const ok = await adminLogin(email, password);
    setSubmitting(false);

    if (ok) closeModal();
  }

  async function handleVerifyOtp(e) {
    e.preventDefault();

    setOtpSubmitting(true);
    const ok = await verifyTeacherOtp(otpTeacherId, otpCode);
    setOtpSubmitting(false);

    if (ok) {
      closeModal();
      navigate("/teacher");
    }
  }

  async function handleResendOtp() {
    setResending(true);
    await resendTeacherOtp(otpTeacherId);
    setResending(false);
    setOtpCode("");
  }

  const headings = {
    google: {
      title: "Welcome to FifthNote",
      subtitle: "Sign in to continue your musical journey.",
    },
    admin: {
      title: "Admin Sign In",
      subtitle: "Sign in with your admin credentials.",
    },
    teacher: {
      title: "Teacher Sign In",
      subtitle: "Sign in with Google to access your teacher portal.",
    },
    "teacher-otp": {
      title: "Verify Your Account",
      subtitle: "Enter the 6-digit code shared by the administrator.",
    },
  };

  return (
    <Modal open={showModal} onClose={closeModal} widthClass="sm:max-w-md">

        {/* Back Button (admin/teacher view) */}

        {view !== "google" && (
          <button
            onClick={() => {
              setView("google");
              setOtpTeacherId(null);
              setOtpCode("");
            }}
            aria-label="Back"
            className="absolute top-3 left-3 sm:top-5 sm:left-5 p-2 min-w-11 min-h-11 flex items-center justify-center text-gray-700 hover:text-black transition"
          >
            <ArrowLeft size={30} />
          </button>
        )}

        {/* Header */}

        <div className="text-center mb-6 sm:mb-8">

          <div className="flex items-center justify-center gap-4 mb-3 sm:mb-4">
            <div className="w-16 h-[1px] bg-[#E38B1A]/40"></div>

            <LogIn
              size={38}
              className="text-[#E38B1A]"
            />

            <div className="w-16 h-[1px] bg-[#E38B1A]/40"></div>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl text-[#1B1B1B] font-display">
            {headings[view].title}
          </h2>

          <p className="mt-3 text-gray-500 text-base sm:text-lg">
            {headings[view].subtitle}
          </p>
        </div>

        {view === "google" && (
          <>
            {/* Google Sign-In */}

            <div className="flex justify-center rounded-2xl">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => {}}
                text="continue_with"
                shape="pill"
              />
            </div>

            {/* Footer */}

            <div className="flex items-center justify-center gap-3 mt-8 text-gray-500">

              <Shield
                size={18}
                className="text-[#E38B1A]"
              />

              <p>
                Your information is secure and will not be shared.
              </p>

            </div>

            <div className="flex items-center justify-center gap-4 mt-6">
              <button
                onClick={() => setView("teacher")}
                className="py-2 px-3 min-h-11 text-sm text-gray-400 hover:text-[#E38B1A] transition underline underline-offset-4"
              >
                Teacher sign in
              </button>
              <span className="text-gray-300">|</span>
              <button
                onClick={() => setView("admin")}
                className="py-2 px-3 min-h-11 text-sm text-gray-400 hover:text-[#E38B1A] transition underline underline-offset-4"
              >
                Admin sign in
              </button>
            </div>
          </>
        )}

        {view === "teacher" && (
          <>
            {/* Teacher Google Sign-In */}

            <div className="flex justify-center rounded-2xl">
              <GoogleLogin
                onSuccess={handleTeacherGoogleSuccess}
                onError={() => {}}
                text="continue_with"
                shape="pill"
              />
            </div>

            <div className="flex items-center justify-center gap-3 mt-8 text-gray-500">
              <GraduationCap
                size={18}
                className="text-[#E38B1A]"
              />

              <p>
                New teachers need admin approval before accessing the portal.
              </p>
            </div>
          </>
        )}

        {view === "teacher-otp" && (
          <>
            {/* OTP Verification Form */}

            <form
              onSubmit={handleVerifyOtp}
              className="grid gap-5"
            >
              <Field
                id="teacher-otp"
                label="Verification Code"
                icon={Shield}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit code"
                required
              />

              <button
                type="submit"
                disabled={otpSubmitting || otpCode.length !== 6}
                className="mt-2 py-4 min-h-11 rounded-2xl bg-[#F97316] text-white text-xl sm:text-2xl font-semibold font-display hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {otpSubmitting ? "Verifying..." : "Verify"}
              </button>
            </form>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={resending}
              className="mt-4 w-full py-3 min-h-11 rounded-2xl border border-[#1B1B1B]/20 text-[#1B1B1B] hover:bg-gray-50 transition disabled:opacity-60"
            >
              {resending ? "Resending..." : "Resend Code"}
            </button>

            <div className="flex items-start justify-center gap-3 mt-8 text-gray-500 text-sm text-center">
              <GraduationCap
                size={18}
                className="text-[#E38B1A] shrink-0 mt-0.5"
              />

              <p>
                Verification code has been sent to the academy administrator.
                Please contact the administrator to obtain the verification
                code.
              </p>
            </div>
          </>
        )}

        {view === "admin" && (
          <>
            {/* Admin Form */}

            <form
              onSubmit={handleAdminSubmit}
              className="grid gap-5"
            >

              {/* Email */}

              <Field
                id="admin-email"
                label="Admin Email"
                icon={Mail}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Admin Email"
                required
              />

              {/* Password */}

              <div className="relative">
                <label htmlFor="admin-password" className="sr-only">
                  Password
                </label>

                <Lock
                  size={20}
                  className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 text-[#E38B1A] pointer-events-none"
                />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  required
                  className="w-full pl-12 sm:pl-14 pr-14 py-3.5 sm:py-4 border border-gray-200 rounded-2xl focus:outline-none focus:border-[#E38B1A]"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-5 top-1/2 -translate-y-1/2 p-2 -m-2 text-gray-400 hover:text-[#E38B1A] transition"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* Submit */}

              <button
                type="submit"
                disabled={submitting}
                className="mt-2 py-4 min-h-11 rounded-2xl bg-[#F97316] text-white text-xl sm:text-2xl font-semibold font-display hover:bg-orange-600 transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {submitting ? "Signing In..." : "Sign In as Admin"}
              </button>

            </form>

            {/* Footer */}

            <div className="flex items-center justify-center gap-3 mt-8 text-gray-500">

              <Shield
                size={18}
                className="text-[#E38B1A]"
              />

              <p>
                Your information is secure and will not be shared.
              </p>

            </div>
          </>
        )}

    </Modal>
  );
}
