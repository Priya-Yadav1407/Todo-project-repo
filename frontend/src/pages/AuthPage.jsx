import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth.jsx";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const set = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <form className="card auth" onSubmit={submit}>
      <h2>{isLogin ? "Login" : "Create account"}</h2>
      {error && <p className="error">{error}</p>}
      {!isLogin && <input name="name" placeholder="Name" value={form.name} onChange={set} required />}
      <input name="email" type="email" placeholder="Email" value={form.email} onChange={set} required />
      <input name="password" type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set} required />
      <button type="submit">{isLogin ? "Login" : "Register"}</button>
      <p>
        {isLogin ? (
          <>No account? <Link to="/register">Register</Link></>
        ) : (
          <>Already registered? <Link to="/login">Login</Link></>
        )}
      </p>
    </form>
  );
}
