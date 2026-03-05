import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import { useAuth } from "../../Context/AuthContext";

const loginSchema = z.object({
  login: z.string().min(3, "Must be at least 3 characters"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(data) {
    setServerError("");
    setLoading(true);
    try {
      const res = await axios.post(
        "https://route-posts.routemisr.com/users/signin",
        data,
      );
      login(res.data.data.user, res.data.data.token);
      navigate("/");
    } catch (err) {
      setServerError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
        background: "var(--bg)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 380 }} className="fade-in">
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <i
            className="fa-solid fa-people-group"
            style={{
              fontSize: 40,
              color: "var(--accent)",
              marginBottom: 12,
              display: "block",
            }}
          />
          <h1
            style={{
              fontFamily: "Syne, sans-serif",
              fontWeight: 800,
              fontSize: 32,
              color: "var(--accent)",
            }}
          >
            Social App
          </h1>
          <p style={{ color: "var(--text2)", fontSize: 14, marginTop: 6 }}>
            Sign in to your account
          </p>
        </div>

        <div className="card">
          {serverError && (
            <div
              style={{
                background: "rgba(240,92,92,0.1)",
                border: "1px solid rgba(240,92,92,0.3)",
                borderRadius: 10,
                padding: "10px 14px",
                color: "var(--danger)",
                fontSize: 13,
                marginBottom: 16,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <i className="fa-solid fa-circle-exclamation" /> {serverError}
            </div>
          )}

          <form
            onSubmit={handleSubmit(onSubmit)}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text2)",
                  marginBottom: 6,
                  display: "block",
                }}
              >
                Email or Username
              </label>
              <div style={{ position: "relative" }}>
                <i
                  className="fa-solid fa-user"
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text2)",
                    fontSize: 13,
                  }}
                />
                <input
                  {...register("login")}
                  type="text"
                  placeholder="Enter email or username"
                  className="input"
                  style={{ paddingLeft: 34 }}
                />
              </div>
              {errors.login && (
                <p className="error-msg">
                  <i className="fa-solid fa-circle-exclamation" />{" "}
                  {errors.login.message}
                </p>
              )}
            </div>

            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text2)",
                  marginBottom: 6,
                  display: "block",
                }}
              >
                Password
              </label>
              <div style={{ position: "relative" }}>
                <i
                  className="fa-solid fa-lock"
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text2)",
                    fontSize: 13,
                  }}
                />
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Your password"
                  className="input"
                  style={{ paddingLeft: 34, paddingRight: 36 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  style={{
                    position: "absolute",
                    right: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text2)",
                    cursor: "pointer",
                  }}
                >
                  <i
                    className={`fa-solid ${showPassword ? "fa-eye-slash" : "fa-eye"}`}
                    style={{ fontSize: 13 }}
                  />
                </button>
              </div>
              {errors.password && (
                <p className="error-msg">
                  <i className="fa-solid fa-circle-exclamation" />{" "}
                  {errors.password.message}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ width: "100%", padding: 12 }}
            >
              {loading ? (
                <span
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <i className="fa-solid fa-spinner fa-spin" /> Signing in...
                </span>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>

        <div
          style={{
            marginTop: 14,
            padding: "12px 14px",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            fontSize: 12,
            color: "var(--text2)",
            lineHeight: 1.8,
          }}
        >
          <p style={{ fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>
            <i
              className="fa-solid fa-lightbulb"
              style={{ color: "var(--accent2)", marginRight: 6 }}
            />{" "}
            How to sign in
          </p>
          <p>
            1. Create account from{" "}
            <Link to="/register" style={{ color: "var(--accent)" }}>
              Register
            </Link>{" "}
            first
          </p>
          <p>2. Use email or username in the login field</p>
          <p>
            3. Password example:{" "}
            <span style={{ color: "var(--accent)" }}>Aa@123456</span>
          </p>
        </div>

        <p
          style={{
            textAlign: "center",
            fontSize: 13,
            color: "var(--text2)",
            marginTop: 16,
          }}
        >
          No account?{" "}
          <Link
            to="/register"
            style={{
              color: "var(--accent)",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
