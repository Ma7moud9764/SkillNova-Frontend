import { NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { trackName } from "../config/tracks";
import { useTheme } from "../hooks/useTheme";
import { ROLES, roleOf } from "../config/roles";
import {
  IconGrid,
  IconTarget,
  IconBook,
  IconMatches,
  IconGaps,
  IconRoadmap,
  IconGear,
  IconLogout,
} from "./Icons";

// Same items as the Figma sidebar. Only the pages in the current scope
// are links; the rest keep their place but are not clickable yet.
const ITEMS = [
  { label: "Dashboard", to: "/dashboard", Icon: IconGrid },
  { label: "Career Goal", to: "/career-goal", Icon: IconTarget },
  { label: "Skills", to: "/skills", Icon: IconBook },
  { label: "Career Matches", to: "/career-matches", Icon: IconMatches },
  { label: "Skill Gaps", to: "/skill-gaps", Icon: IconGaps },
  { label: "Roadmap", to: "/roadmap", Icon: IconRoadmap },
];

// The SkillNova emblem: a four-point "nova" star rising over an open book,
// with an orbit that keeps moving. Drawn here so it needs no image file.
function NovaEmblem() {
  return (
    <svg
      className="nova"
      viewBox="0 0 240 240"
      role="img"
      aria-label="SkillNova emblem"
    >
      <defs>
        <radialGradient id="nova-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#5bbfae" stopOpacity="0.55" />
          <stop offset="0.6" stopColor="#5bbfae" stopOpacity="0.12" />
          <stop offset="1" stopColor="#5bbfae" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nova-star" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8be3d3" />
          <stop offset="0.55" stopColor="#5bbfae" />
          <stop offset="1" stopColor="#f5b82e" />
        </linearGradient>
      </defs>

      <circle
        className="nova__glow"
        cx="120"
        cy="112"
        r="104"
        fill="url(#nova-glow)"
      />

      <g fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5">
        <ellipse
          cx="120"
          cy="112"
          rx="92"
          ry="34"
          transform="rotate(-24 120 112)"
        />
        <ellipse
          cx="120"
          cy="112"
          rx="92"
          ry="34"
          transform="rotate(24 120 112)"
          strokeDasharray="3 7"
        />
      </g>

      <g className="nova__orbit">
        <circle cx="212" cy="112" r="6" fill="#f5b82e" />
        <circle cx="28" cy="112" r="3.5" fill="#8be3d3" />
      </g>

      <g className="nova__star">
        <path
          d="M120 30 C125 82 150 107 202 112 C150 117 125 142 120 194 C115 142 90 117 38 112 C90 107 115 82 120 30Z"
          fill="url(#nova-star)"
        />
        <path
          d="M120 72 C122 98 134 110 160 112 C134 114 122 126 120 152 C118 126 106 114 80 112 C106 110 118 98 120 72Z"
          fill="#fff"
          opacity="0.92"
        />
        <circle cx="120" cy="112" r="6" fill="#0b2a57" />
      </g>

      <g className="nova__twinkle" fill="#fff">
        <path d="M44 42l2.4 6.6 6.6 2.4-6.6 2.4L44 60l-2.4-6.6L35 51l6.6-2.4z" />
        <path d="M200 176l1.8 4.8 4.8 1.8-4.8 1.8-1.8 4.8-1.8-4.8-4.8-1.8 4.8-1.8z" />
        <circle cx="196" cy="48" r="2.5" />
      </g>

      <path
        d="M52 214 C84 196 108 198 120 208 C132 198 156 196 188 214"
        fill="none"
        stroke="#d3eee9"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M64 224 C90 210 110 211 120 219 C130 211 150 210 176 224"
        fill="none"
        stroke="#5bbfae"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ThemeSwitch() {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      type="button"
      className="sidebar__item sidebar__theme"
      role="switch"
      aria-checked={dark}
      onClick={toggle}
    >
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {dark ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" />
        )}
      </svg>
      <span>{dark ? "Light mode" : "Dark mode"}</span>
      <span className="sidebar__switch" aria-hidden="true">
        <i />
      </span>
    </button>
  );
}

// The menu is different for each role. University and Recruiter have one
// page each for now.
const ROLE_ITEMS = {
  [ROLES.student]: ITEMS,
  [ROLES.university]: [
    { label: "Overview", to: "/university", Icon: IconGrid },
  ],
  [ROLES.recruiter]: [
    { label: "Candidates", to: "/recruiter", Icon: IconMatches },
  ],
};

const initials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("") || "SN";

function Sidebar() {
  const { user, careerGoal, signOut } = useApp();
  const role = roleOf(user);
  const isStudent = role === ROLES.student;
  const target = isStudent ? trackName(careerGoal) : null;
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">SkillNova</div>

      <nav className="sidebar__nav" aria-label="Main">
        {ROLE_ITEMS[role].map(({ label, to, Icon }) =>
          to ? (
            <NavLink
              key={label}
              to={to}
              className={({ isActive }) =>
                `sidebar__item${isActive ? " is-active" : ""}`
              }
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          ) : (
            <span
              key={label}
              className="sidebar__item is-disabled"
              aria-disabled="true"
              title="Coming soon"
            >
              <Icon />
              <span>{label}</span>
            </span>
          ),
        )}
      </nav>

      <div className="sidebar__art" aria-hidden={target ? undefined : "true"}>
        <NovaEmblem />
        <p className="sidebar__tagline">Discover · Learn · Grow</p>
        {target && (
          <p className="sidebar__target">
            <small>Heading to</small>
            <strong>{target}</strong>
          </p>
        )}
      </div>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <span className="avatar">{initials(user?.name)}</span>
          <div className="sidebar__user-text">
            <strong>{user?.name}</strong>
            <small>{user?.email}</small>
          </div>
          <button
            type="button"
            className="sidebar__logout"
            onClick={handleSignOut}
            aria-label="Log out"
            title="Log out"
          >
            <IconLogout />
          </button>
        </div>
        <ThemeSwitch />
        {isStudent && (
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `sidebar__item${isActive ? " is-active" : ""}`
            }
          >
            <IconGear />
            <span>Settings</span>
          </NavLink>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
