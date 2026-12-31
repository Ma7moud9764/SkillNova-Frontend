import { passwordStrength } from "../services/validation";

const LABELS = ["Weak", "Medium", "Strong"];

// Shows only the word (Weak / Medium / Strong) under the password field.
// Register accepts the password only when it is Strong.
function PasswordStrength({ value }) {
  if (!value) return null;
  const level = passwordStrength(value);

  return (
    <p className={`strength strength--${level}`} aria-live="polite">
      Password strength: <strong>{LABELS[level]}</strong>
    </p>
  );
}

export default PasswordStrength;
