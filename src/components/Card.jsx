import NotebookCard from "./NotebookCard";

// Notebook card with the standard title, so pages do not repeat the markup.
function Card({ title, rings = 5, className = "", children }) {
  return (
    <NotebookCard rings={rings} className={className}>
      {title && <h2 className="card-title">{title}</h2>}
      {children}
    </NotebookCard>
  );
}

export default Card;
