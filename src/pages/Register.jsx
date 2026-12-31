import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import PasswordStrength from "../components/PasswordStrength";
import { useApp } from "../context/AppContext";
import { register } from "../services/auth";
import {
  isEmail,
  isGithubProfileUrl,
  misspelledEmailDomain,
  passwordStrength,
  EMAIL_MAX,
  PASSWORD_MIN,
  PASSWORD_MAX,
} from "../services/validation";

function Register() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    githubUrl: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const set = (key) => (value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) next.fullName = "Full name is required.";
    if (!form.email.trim()) next.email = "Email is required.";
    else if (!isEmail(form.email)) next.email = "Enter a valid email address.";
    else if (misspelledEmailDomain(form.email)) {
      next.email = `This email looks misspelled. Did you mean ${misspelledEmailDomain(form.email)}?`;
    }
    if (
      form.password.length < PASSWORD_MIN ||
      form.password.length > PASSWORD_MAX
    ) {
      next.password = `Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters.`;
    } else if (passwordStrength(form.password) < 2) {
      next.password = "Create a strong password to register.";
    }
    if (!form.confirmPassword) next.confirmPassword = "Confirm your password.";
    else if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Passwords do not match.";
    }
    // GitHub is optional: only validate when something was typed.
    if (form.githubUrl.trim() && !isGithubProfileUrl(form.githubUrl)) {
      next.githubUrl = "Use a profile link like https://github.com/username.";
    }
    return next;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return; // blocks repeated clicks while the account is created
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      await register({ ...form, fullName: form.fullName.trim() });
      navigate("/login", { replace: true, state: { registered: true } });
    } catch (error) {
      setErrors({
        email:
          error.message === "EMAIL_TAKEN"
            ? "An account with this email already exists."
            : "Could not create the account. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Register" rings={11}>
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        <Field
          id="fullName"
          label="Full name"
          value={form.fullName}
          onChange={set("fullName")}
          placeholder="Enter your full name"
          autoComplete="name"
          error={errors.fullName}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          value={form.email}
          onChange={set("email")}
          placeholder="you@example.com"
          autoComplete="email"
          maxLength={EMAIL_MAX}
          error={errors.email}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          value={form.password}
          onChange={set("password")}
          placeholder="Enter your password"
          autoComplete="new-password"
          hint={`Use ${PASSWORD_MIN} to ${PASSWORD_MAX} characters with uppercase, lowercase, a number and a symbol.`}
          maxLength={PASSWORD_MAX}
          error={errors.password}
        />
        <PasswordStrength value={form.password} />
        <Field
          id="confirmPassword"
          label="Confirm password"
          type="password"
          value={form.confirmPassword}
          onChange={set("confirmPassword")}
          placeholder="Enter your password again"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX}
          error={errors.confirmPassword}
        />
        <Field
          id="githubUrl"
          label="GitHub URL (optional)"
          value={form.githubUrl}
          onChange={set("githubUrl")}
          placeholder="https://github.com/username"
          hint="Optional, you can add it later."
          error={errors.githubUrl}
        />

        <button
          className="btn btn--primary btn--block"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <span className="spinner" aria-label="Loading" />
          ) : (
            "Create Account"
          )}
        </button>

        <p className="auth__switch auth__switch--center">
          Already have an account? <Link to="/login">Login.</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Register;
