import { Navigate } from "react-router";
import { useAppContext } from "../context/app-context";

export function RootRedirect() {
  const { isAuthenticated } = useAppContext();
  return <Navigate to={isAuthenticated ? "/home" : "/welcome"} replace />;
}
