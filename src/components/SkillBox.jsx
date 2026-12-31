import Badge from "./Badge";
import {
  CATEGORY_LABELS,
  LEVEL_TONE,
  OWNED_CONFIDENCE,
  SOURCE_LABELS,
} from "../config/skills";
import "../styles/skills.css";

const cap = (text = "") => text.charAt(0).toUpperCase() + text.slice(1);

// "Machine Learning Library (scikit-learn)" style names are long: show the
// short form inside the parentheses when the base name is too long. The
// full name stays in the tooltip.
const shortName = (name) => {
  const match = name.match(/^(.*?)\s*\((.*)\)$/);
  if (!match) return name;
  const [, base, inner] = match;
  return base.length > 18 && inner.length <= 12 ? inner : base;
};

// Dots reuse the Skills legend look: filled = CV, ring = GitHub.
function SourceDots({ source }) {
  return (
    <span className="dots" aria-hidden="true">
      {(source === "cv" || source === "cv_and_github") && (
        <span className="dot dot--cv" />
      )}
      {(source === "github" || source === "cv_and_github") && (
        <span className="dot dot--github" />
      )}
    </span>
  );
}

function SkillBox({ skill, provided = ["cv", "github"] }) {
  const percent = Math.round(skill.confidence * 100);
  const weak = skill.confidence < OWNED_CONFIDENCE;
  // evidence_details (contract): one line per source, only for the sources
  // the student provided.
  const details = (skill.evidence_details ?? []).filter((d) =>
    provided.includes(d.source),
  );

  return (
    <article className={`skill-box${weak ? " is-weak" : ""}`}>
      <div className="skill-box__top">
        <h3 className="skill-box__name" title={skill.name}>
          {shortName(skill.name)}
        </h3>
        <Badge tone={LEVEL_TONE[skill.level]}>{cap(skill.level)}</Badge>
      </div>

      <div className="skill-box__meta">
        <span>{CATEGORY_LABELS[skill.category] ?? skill.category}</span>
        <span className="skill-box__source">
          <SourceDots source={skill.source} />
          {SOURCE_LABELS[skill.source] ?? skill.source}
        </span>
      </div>

      <div className="skill-box__conf">
        <div
          className="skill-box__bar"
          role="img"
          aria-label={`Confidence ${percent} percent`}
        >
          <span style={{ width: `${percent}%` }} />
        </div>
        <strong>{percent}%</strong>
      </div>

      {details.length ? (
        <ul className="skill-box__details">
          {details.map((d) => (
            <li key={d.source}>
              <strong>{SOURCE_LABELS[d.source] ?? d.source}</strong>
              <span>{Math.round(d.confidence * 100)}%</span>
              <em>{d.detail}</em>
            </li>
          ))}
        </ul>
      ) : (
        <p className="skill-box__evidence">{skill.evidence}</p>
      )}
      {weak && <Badge tone="progress">Weak evidence</Badge>}
    </article>
  );
}

export default SkillBox;
