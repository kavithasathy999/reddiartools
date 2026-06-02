import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const isAuthenticated = sessionStorage.getItem("adminLoggedIn") === "true";
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}