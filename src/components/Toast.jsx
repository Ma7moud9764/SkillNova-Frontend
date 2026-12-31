import { useEffect } from "react";
import { IconCheck, IconClose } from "./Icons";

// Success / error toast from the design system. Auto-dismisses.
function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;
  const isError = toast.type === "error";

  return (
    <div className={`toast ${isError ? "is-error" : "is-success"}`} role="status">
      <span className="toast__icon">
        {isError ? <IconClose width={14} height={14} /> : <IconCheck width={14} height={14} />}
      </span>
      <div>
        <strong>{toast.title}</strong>
        <p>{toast.message}</p>
      </div>
    </div>
  );
}

export default Toast;
