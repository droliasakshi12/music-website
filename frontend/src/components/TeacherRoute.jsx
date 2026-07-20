import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PendingApproval from "./PendingApproval";

export default function TeacherRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (user.role === "pending_teacher") {
    return <PendingApproval />;
  }

  if (user.role !== "teacher") {
    return <Navigate to="/" replace />;
  }

  return children;
}
