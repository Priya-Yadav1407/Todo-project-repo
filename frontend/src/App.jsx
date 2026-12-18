import { Routes, Route, Navigate, Link } from "react-router-dom";
import { useAuth } from "./auth.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import Tasks from "./pages/Tasks.jsx";
import Profile from "./pages/Profile.jsx";

function Protected({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      {user && (
        <header className="nav">
          <strong>📝 My Tasks</strong>
          <nav>
            <Link to="/">Tasks</Link>
            <Link to="/profile">Profile</Link>
            <button className="link" onClick={logout}>
              Logout ({user.name})
            </button>
          </nav>
        </header>
      )}
      <main className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage mode="login" />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <AuthPage mode="register" />} />
          <Route path="/" element={<Protected><Tasks /></Protected>} />
          <Route path="/profile" element={<Protected><Profile /></Protected>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
