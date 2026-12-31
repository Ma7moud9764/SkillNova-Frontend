import "../styles/dashboard.css";

// Navy hero banner shared by the pages that open with a big summary
// (same look as the Dashboard hero). `ring` is optional.
function HeroRing({ score, label, emptyLabel = "Not assessed" }) {
  const size = 176;
  const stroke = 14;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const assessed = typeof score === "number";
  const offset = assessed ? circumference * (1 - score / 100) : circumference;

  return (
    <div
      className="dx-ring"
      role="img"
      aria-label={assessed ? `${label} ${score} percent` : emptyLabel}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth={stroke}
        />
        {assessed && (
          <circle
            className="dx-ring__arc"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--teal)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ "--dx-c": circumference }}
          />
        )}
      </svg>
      <div className="dx-ring__text">
        {assessed ? (
          <>
            <strong>{score}%</strong>
            <small>{label}</small>
          </>
        ) : (
          <small>{emptyLabel}</small>
        )}
      </div>
    </div>
  );
}

function PageHero({ hello, title, tags = [], lead, ring, children, actions }) {
  return (
    <section className="dx-hero hx-hero">
      <svg className="dx-hero__art" viewBox="0 0 520 260" aria-hidden="true">
        <path
          d="M10 220 C 120 240, 170 120, 270 140 S 420 40, 510 70"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="3"
          strokeDasharray="8 10"
          strokeLinecap="round"
        />
        <circle cx="270" cy="140" r="7" fill="var(--yellow)" />
        <circle cx="510" cy="70" r="7" fill="var(--teal)" />
      </svg>

      <div className="dx-hero__text">
        {hello && <p className="dx-hero__hello">{hello}</p>}
        <h1 className="dx-hero__title">{title}</h1>
        {tags.length > 0 && (
          <div className="dx-hero__tags">
            {tags.map((tag) => (
              <span
                key={tag.text}
                className={`dx-pill${tag.ghost ? " dx-pill--ghost" : ""}`}
              >
                {tag.text}
              </span>
            ))}
          </div>
        )}
        {lead && <p className="dx-hero__lead">{lead}</p>}
        {children}
        {actions && <div className="dx-hero__actions">{actions}</div>}
      </div>

      {ring && <HeroRing {...ring} />}
    </section>
  );
}

export default PageHero;
