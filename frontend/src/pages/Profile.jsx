import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../auth.jsx";

export default function Profile() {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "" });
  const [msg, setMsg] = useState({ profile: "", password: "" });

  useEffect(() => {
    api("/profile").then((u) => setForm({ name: u.name, email: u.email })).catch(() => {});
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      updateUser(await api("/profile", { method: "PUT", body: form }));
      setMsg((m) => ({ ...m, profile: "Profile updated ✔" }));
    } catch (err) {
      setMsg((m) => ({ ...m, profile: err.message }));
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api("/profile/password", { method: "PUT", body: pw });
      setPw({ currentPassword: "", newPassword: "" });
      setMsg((m) => ({ ...m, password: "Password changed ✔" }));
    } catch (err) {
      setMsg((m) => ({ ...m, password: err.message }));
    }
  };

  return (
    <>
      <form className="card stack" onSubmit={saveProfile}>
        <h2>Profile</h2>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" required />
        <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" required />
        <button type="submit">Save</button>
        {msg.profile && <p className="note">{msg.profile}</p>}
      </form>

      <form className="card stack" onSubmit={changePassword}>
        <h2>Change password</h2>
        <input type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required />
        <input type="password" placeholder="New password (min 6 chars)" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required />
        <button type="submit">Update password</button>
        {msg.password && <p className="note">{msg.password}</p>}
      </form>
    </>
  );
}
