import { Navigate, Outlet } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { homeFor, roleOf } from "../config/roles";

// Route guard. Only the listed roles can open the pages inside it;
// anyone else is sent to the home page of their own role, and visitors
// who are not signed in are sent to /login.
function RequireRole({ allow }) {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;

  const role = roleOf(user);
  if (!allow.includes(role)) return <Navigate to={homeFor(role)} replace />;

  return <Outlet />;
}

export default RequireRole;