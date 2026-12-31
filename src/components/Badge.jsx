// Small pill from the design system (.tag styles in index.css).
// tone: "done" (teal) | "progress" (yellow) | "muted" (gray) | "info" (navy line)
const TONES = {
  done: "tag tag--done",
  progress: "tag tag--progress",
  muted: "tag tag--muted",
  info: "tag tag--info",
};

function Badge({ tone = "info", title, children }) {
  return (
    <span className={TONES[tone] ?? TONES.info} title={title}>
      {children}
    </span>
  );
}

export default Badge;
