import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { useApp } from "../context/AppContext";
import { requestPasswordReset } from "../services/auth";
import { isEmail, EMAIL_MAX } from "../services/validation";

// Step 1 of 2: ask for the reset link. The new password is chosen on
// /reset-password, which the link in the email opens.
function ForgotPassword() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(null); // { token } after the request

  if (user) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (!email.trim()) return setError("Email is required.");
    if (!isEmail(email)) return setError("Enter a valid email address.");

    setError("");
    setLoading(true);
    try {
      setSent(await requestPasswordReset(email));
    } catch {
      setError("Could not send the reset link. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthLayout title="Check your email" rings={9}>
        <div className="auth__form">
          <p>
            If an account exists for{" "}
            <strong>{email.trim().toLowerCase()}</strong>, we sent a link to
            reset your password. The link works for 15 minutes.
          </p>

          {/* Demo only: no real email is sent until the backend is connected. */}
          <div className="demo-box">
            <strong>Demo mode</strong>
            <p>
              No real email is sent yet. Use this button instead of the link in
              your inbox.
            </p>
            {sent.token ? (
              <button
                type="button"
                className="btn btn--primary btn--small"
                onClick={() => navigate(`/reset-password?token=${sent.token}`)}
              >
                Open reset link
              </button>
            ) : (
              <p>
                There is no account with this email, so no link was created.
              </p>
            )}
          </div>

          <p className="auth__switch auth__switch--center">
            <Link to="/login">Back to Login</Link>
          </p>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Forgot password" rings={8}>
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        <p className="muted">
          Enter your email and we will send you a link to reset your password.
        </p>
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="off"
          maxLength={EMAIL_MAX}
          error={error}
        />
        <button
          className="btn btn--primary btn--block"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <span className="spinner" aria-label="Loading" />
          ) : (
            "Send reset link"
          )}
        </button>
        <p className="auth__switch auth__switch--center">
          <Link to="/login">Back to Login</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
