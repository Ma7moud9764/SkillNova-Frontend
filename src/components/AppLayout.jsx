import { Navigate, Outlet } from "react-router-dom";
import { useApp } from "../context/AppContext";
import Sidebar from "./Sidebar";

// Signed-in shell: navy sidebar + page content. Sends visitors who are
// not signed in to /login.
function AppLayout() {
  const { user } = useApp();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="shell">
      <Sidebar />
      <main className="shell__main">
        <Outlet />
      </main>
    </div>
  );
}

export default AppLayout;
