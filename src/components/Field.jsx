import { useState } from "react";
import { IconEye, IconEyeOff } from "./Icons";

// Labelled input from the design system. Pass `hint` for helper text and
// `error` for the red validation message (error replaces the hint).
function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
  hint,
  error,
  autoComplete,
  maxLength,
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const describedBy = error || hint ? `${id}-note` : undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className={`field__control${error ? " is-error" : ""}`}>
        <input
          id={id}
          name={id}
          type={isPassword && visible ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          maxLength={maxLength}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={describedBy}
        />
        {isPassword && (
          <button
            type="button"
            className="field__eye"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <IconEyeOff /> : <IconEye />}
          </button>
        )}
      </div>
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={`field__note ${error ? "is-error" : "is-hint"}`}
          role={error ? "alert" : undefined}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}

export default Field;
