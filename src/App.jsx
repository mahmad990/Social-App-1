import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./Context/AuthContext";
import Layout from "./Components/Layout/Layout";
import Home from "./Components/Home/Home";
import Login from "./Components/Login/Login";
import Register from "./Components/Register/Register";
import PostDetails from "./Components/PostDetails/PostDetails";
import Profile from "./Components/Profile/Profile";
import ProtectedRoute from "./Components/ProtectedRoute/ProtectedRoute";
import AllSuggestions from "./Components/AllSuggestions/AllSuggestions";

function GuestRoute({ children }) {
  const { token } = useAuth();
  return !token ? children : <Navigate to="/" replace />;
}

function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--bg)",
        textAlign: "center",
        padding: 16,
      }}
    >
      <i
        className="fa-solid fa-triangle-exclamation"
        style={{ fontSize: 60, color: "var(--border)", marginBottom: 16 }}
      />
      <h1
        style={{
          fontFamily: "Syne, sans-serif",
          fontWeight: 800,
          fontSize: 100,
          color: "var(--border)",
          lineHeight: 1,
          letterSpacing: "-4px",
        }}
      >
        404
      </h1>
      <p
        style={{
          fontFamily: "Syne, sans-serif",
          fontWeight: 600,
          fontSize: 20,
          color: "var(--text)",
          marginTop: 12,
        }}
      >
        Page not found
      </p>
      <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 8 }}>
        The page you're looking for doesn't exist.
      </p>
      <a
        href="/"
        style={{
          marginTop: 28,
          background: "var(--accent)",
          color: "#fff",
          textDecoration: "none",
          padding: "10px 24px",
          borderRadius: 10,
          fontFamily: "Syne, sans-serif",
          fontWeight: 600,
          fontSize: 14,
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        <i className="fa-solid fa-house" /> Go Home
      </a>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <Login />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <Register />
          </GuestRoute>
        }
      />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Home />} />
        <Route path="/posts/:id" element={<PostDetails />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/suggestions" element={<AllSuggestions />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
