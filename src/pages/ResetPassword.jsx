import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import PasswordStrength from "../components/PasswordStrength";
import { useApp } from "../context/AppContext";
import { resetPassword, verifyResetToken } from "../services/auth";
import {
  passwordStrength,
  PASSWORD_MIN,
  PASSWORD_MAX,
} from "../services/validation";

// Opened from the reset link: choose the new password.
function ResetPassword() {
  const { user } = useApp();
  const navigate = useNavigate();
  const token = useSearchParams()[0].get("token");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const email = verifyResetToken(token);

  if (!email) {
    return (
      <AuthLayout title="Link not valid" rings={7}>
        <div className="auth__form">
          <p>This reset link is invalid or has expired.</p>
          <Link to="/forgot-password" className="btn btn--primary btn--block">
            Request a new link
          </Link>
        </div>
      </AuthLayout>
    );
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;

    const next = {};
    if (password.length < PASSWORD_MIN || password.length > PASSWORD_MAX) {
      next.password = `Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`;
    } else if (passwordStrength(password) < 2) {
      next.password = "Create a strong password to continue.";
    }
    if (!confirmPassword) next.confirmPassword = "Confirm your password.";
    else if (confirmPassword !== password) {
      next.confirmPassword = "Passwords do not match.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await resetPassword({ token, password });
      navigate("/login", { replace: true, state: { passwordReset: true } });
    } catch {
      setErrors({ password: "This reset link is invalid or has expired." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="New password" rings={9}>
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        <p className="muted">
          Choose a new password for <strong>{email}</strong>.
        </p>
        <Field
          id="password"
          label="New password"
          type="password"
          value={password}
          onChange={setPassword}
          placeholder="Enter your new password"
          autoComplete="new-password"
          hint={`Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters with uppercase, lowercase, a number and a symbol.`}
          maxLength={PASSWORD_MAX}
          error={errors.password}
        />
        <PasswordStrength value={password} />
        <Field
          id="confirmPassword"
          label="Confirm new password"
          type="password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          placeholder="Enter your new password again"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX}
          error={errors.confirmPassword}
        />
        <button
          className="btn btn--primary btn--block"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <span className="spinner" aria-label="Loading" />
          ) : (
            "Update password"
          )}
        </button>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
