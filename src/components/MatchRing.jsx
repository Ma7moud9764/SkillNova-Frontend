// Match Score ring from the design system.
// score === null means "not assessed": never drawn as 0 (README rule).
function MatchRing({ score }) {
  const size = 120;
  const stroke = 11;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const assessed = typeof score === "number";
  const offset = assessed ? circumference * (1 - score / 100) : circumference;

  return (
    <div
      className="match-ring"
      role="img"
      aria-label={assessed ? `Match score ${score} percent` : "Not assessed yet"}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--teal-soft)"
          strokeWidth={stroke}
        />
        {assessed && (
          <circle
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
          />
        )}
      </svg>
      <span className={`match-ring__value${assessed ? "" : " is-empty"}`}>
        {assessed ? `${score}%` : "Not assessed"}
      </span>
    </div>
  );
}

export default MatchRing;
