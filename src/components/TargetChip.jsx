import { trackName } from "./trackUtils";

// "Target Career: Data Analyst" pill. `inline` is the single-line variant
// used on the Dashboard header; the stacked one is used on Career Goal.
function TargetChip({ trackId, inline = false }) {
  const name = trackName(trackId);

  if (inline) {
    return (
      <div className="target-inline">
        <span>Target Career:</span>
        <span className={`target-inline__value${name ? " is-set" : ""}`}>
          {name ?? "Not set"}
        </span>
      </div>
    );
  }

  return (
    <div className="target-chip">
      <small>Target Career</small>
      <strong>{name ?? "Not set"}</strong>
    </div>
  );
}

export default TargetChip;
