// The spiral-notebook card used across the whole design.
function NotebookCard({ rings = 8, className = "", children, ...rest }) {
  return (
    <section className={`notebook ${className}`.trim()} {...rest}>
      <div className="notebook__rings" aria-hidden="true">
        {Array.from({ length: rings }).map((_, i) => (
          <span className="notebook__ring" key={i} />
        ))}
      </div>
      <div className="notebook__body">{children}</div>
    </section>
  );
}

export default NotebookCard;
