import { useMotion } from "../hooks/useTheme";
import "../styles/auth.css";

const CHIPS = [
  { text: "Python", x: 101, y: 142 },
  { text: "React", x: 322, y: 122 },
  { text: "Power BI", x: 105, y: 310 },
  { text: "SQL", x: 342, y: 285 },
];

const STARS = [
  [8, 12], [4, 44], [36, 89], [44, 8], [57, 79], [61, 18],
  [68, 92], [83, 76], [91, 14], [95, 58], [27, 30], [18, 69],
];

const ORBIT = "M126 211a98 40 0 1 0 196 0a98 40 0 1 0 -196 0";

// Inline styles keep the shooting star out of the grid
const SHOOT_STYLE = {
  position: "absolute",
  top: "8%",
  left: "-160px",
  width: "140px",
  height: "2px",
  background: "linear-gradient(90deg, transparent, #4cc3b3)",
  opacity: 0,
  pointerEvents: "none",
  animation: "nv-shoot 7s ease-in infinite",
};

const SHOOT_KEYFRAMES = `
  @keyframes nv-shoot {
    0%, 70% { opacity: 0; transform: translate(0, 0) rotate(18deg); }
    75% { opacity: 1; }
    100% { opacity: 0; transform: translate(900px, 290px) rotate(18deg); }
  }
`;

function Art({ moving }) {
  return (
    <svg className="nv-art" viewBox="40 90 380 300" aria-hidden="true">
      {CHIPS.map((c) => (
        <line key={c.text} className="nv-link" x1="224" y1="211" x2={c.x} y2={c.y} />
      ))}

      <g className="nv-orbits">
        <ellipse cx="224" cy="211" rx="98" ry="40" transform="rotate(-14 224 211)" />
        <ellipse cx="224" cy="211" rx="98" ry="40" transform="rotate(14 224 211)" strokeDasharray="3 6" />
      </g>

      <g className="nv-star">
        <path fill="#4cc3b3" d="M224 114C230 180 250 205 312 211C250 217 230 242 224 312C218 242 198 217 136 211C198 205 218 180 224 114Z" />
        <path fill="#fff" d="M224 173C227 198 237 208 262 211C237 214 227 224 224 249C221 224 211 214 186 211C211 208 221 198 224 173Z" />
        <circle cx="224" cy="211" r="8" fill="#0b2a57" />
      </g>

      {moving && (
        <>
          <g transform="rotate(-14 224 211)">
            <circle r="4.5" fill="#4cc3b3">
              <animateMotion dur="9s" repeatCount="indefinite" path={ORBIT} />
            </circle>
          </g>
          <g transform="rotate(14 224 211)">
            <circle r="6" fill="#b6bcc6">
              <animateMotion dur="13s" repeatCount="indefinite" path={ORBIT} />
            </circle>
          </g>
        </>
      )}

      {CHIPS.map((c, i) => (
        <g key={c.text} className="nv-chip" style={{ animationDelay: `${i * -1.3}s` }}>
          <rect x={c.x - 37} y={c.y - 14} width="74" height="28" rx="14" />
          <text x={c.x} y={c.y + 4}>{c.text}</text>
        </g>
      ))}

      <path className="nv-book" d="M163 360q30-20 61 0q31-20 61 0" />
      <path className="nv-book nv-book--teal" d="M173 373q25-16 51 0q26-16 51 0" />
    </svg>
  );
}

export default function AuthLayout({ title, children }) {
  const { motion } = useMotion();
  const moving =
    motion !== "reduced" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <main className="nv-auth">
      {moving && <span style={SHOOT_STYLE} aria-hidden="true" />}
      <style>{SHOOT_KEYFRAMES}</style>

      {STARS.map(([left, top], i) => (
        <span
          key={i}
          className="nv-twinkle"
          style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${i * -0.6}s` }}
          aria-hidden="true"
        />
      ))}

      <section className="nv-side">
        <Art moving={moving} />
        <p className="nv-slogan">Every skill is a star.</p>
        <p className="nv-sub">Connect yours and find where they lead.</p>
      </section>

      <section className="nv-main">
        <p className="nv-brand">SkillNova</p>
        <div className="nv-card">
          <h1>{title}</h1>
          {children}
        </div>
      </section>
    </main>
  );
}