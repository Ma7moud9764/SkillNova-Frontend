import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import Field from "../components/Field";
import { useApp } from "../context/AppContext";
import { homeFor, roleOf } from "../config/roles";
import { login } from "../services/auth";
import { isEmail, EMAIL_MAX, PASSWORD_MAX } from "../services/validation";

// A one-time message left by another page (for example after Delete account,
// where the route guard sends the student to Login by itself).
const FLASH_KEY = "skillnova.flash.v1";

function Login() {
  const { user, signIn } = useApp();
  const navigate = useNavigate();
  const fromState = useLocation().state;
  const [flash] = useState(() => {
    try {
      return sessionStorage.getItem(FLASH_KEY);
    } catch {
      return null;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.removeItem(FLASH_KEY);
    } catch {
      // ignore
    }
  }, []);
  const notice = fromState?.registered
    ? "Account created successfully. Please log in."
    : fromState?.passwordReset
      ? "Password updated. Please log in with your new password."
      : flash === "accountDeleted"
        ? "Your account has been deleted."
        : "";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={homeFor(roleOf(user))} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();

    const next = {};
    if (!email.trim()) next.email = "Email is required.";
    else if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!password) next.password = "Password is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const result = await login({ email, password });
      signIn(result.user, { githubUrl: result.githubUrl });
      navigate(homeFor(roleOf(result.user)), { replace: true });
    } catch {
      setErrors({ password: "Incorrect email or password. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" rings={10}>
      {notice && (
        <p className="banner-success" role="status">
          {notice}
        </p>
      )}
      <form className="auth__form" onSubmit={handleSubmit} noValidate>
        <Field
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          placeholder="you@example.com"
          autoComplete="off"
          maxLength={EMAIL_MAX}
          error={errors.email}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          maxLength={PASSWORD_MAX}
          error={errors.password}
        />
        <div className="auth__forgot">
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <button
          className="btn btn--primary btn--block"
          type="submit"
          disabled={loading}
        >
          {loading ? (
            <span className="spinner" aria-label="Loading" />
          ) : (
            "Login"
          )}
        </button>

        <p className="auth__switch">
          Don't have an account? <Link to="/register">Register.</Link>
        </p>
      </form>
    </AuthLayout>
  );
}

export default Login;
