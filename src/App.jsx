import { Routes, Route, Navigate } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import AppLayout from "./components/AppLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import CareerGoal from "./pages/CareerGoal";
import Skills from "./pages/Skills";
import CareerMatches from "./pages/CareerMatches";
import SkillGaps from "./pages/SkillGaps";
import Roadmap from "./pages/Roadmap";
import Settings from "./pages/Settings";
import University from "./pages/University";
import Recruiter from "./pages/Recruiter";
import RequireRole from "./components/RequireRole";
import { ROLES } from "./config/roles";

function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/" element={<Navigate to="/register" replace />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Signed-in pages share the sidebar layout */}
        <Route element={<AppLayout />}>
          {/* Each role only opens its own pages (route guards) */}
          <Route element={<RequireRole allow={[ROLES.student]} />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/career-goal" element={<CareerGoal />} />
            <Route path="/skills" element={<Skills />} />
            <Route path="/career-matches" element={<CareerMatches />} />
            <Route path="/skill-gaps" element={<SkillGaps />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          <Route element={<RequireRole allow={[ROLES.university]} />}>
            <Route path="/university" element={<University />} />
          </Route>
          <Route element={<RequireRole allow={[ROLES.recruiter]} />}>
            <Route path="/recruiter" element={<Recruiter />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppProvider>
  );
}

export default App;