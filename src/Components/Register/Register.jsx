import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import axios from "axios";
import { useAuth } from "../../Context/AuthContext";

const registerSchema = z
  .object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    username: z
      .string()
      .min(3, "Username must be at least 3 characters")
      .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers and underscore"),
    email: z.string().email("Invalid email address"),
    dateOfBirth: z.string().min(1, "Date of birth is required"),
    gender: z.enum(["male", "female"]),
    password: z
      .string()
      .min(8, "At least 8 characters")
      .regex(/[A-Z]/, "Must include a capital letter")
      .regex(/[0-9]/, "Must include a number")
      .regex(/[^a-zA-Z0-9]/, "Must include a special character"),
    rePassword: z.string(),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "Passwords don't match",
    path: ["rePassword"],
  });

export default function Register() {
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
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(data) {
    setServerError("");
    setLoading(true);
    try {
      const res = await axios.post(
        "https://route-posts.routemisr.com/users/signup",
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

  function Field({ name, label, icon, type = "text", placeholder, children }) {
    return (
      <div>
        <label
          style={{
            fontSize: 12,
            color: "var(--text2)",
            marginBottom: 6,
            display: "block",
          }}
        >
          {label}
        </label>
        <div style={{ position: "relative" }}>
          <i
            className={icon}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--text2)",
              fontSize: 13,
            }}
          />
          {children || (
            <input
              {...register(name)}
              type={
                type === "password"
                  ? showPassword
                    ? "text"
                    : "password"
                  : type
              }
              placeholder={placeholder}
              className="input"
              style={{
                paddingLeft: 34,
                paddingRight: type === "password" ? 36 : 14,
              }}
            />
          )}
          {type === "password" && (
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
          )}
        </div>
        {errors[name] && (
          <p className="error-msg">
            <i className="fa-solid fa-circle-exclamation" />{" "}
            {errors[name].message}
          </p>
        )}
      </div>
    );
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
      <div style={{ width: "100%", maxWidth: 400 }} className="fade-in">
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
            Create your account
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
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <Field
              name="name"
              label="Full Name"
              icon="fa-solid fa-id-card"
              placeholder="Your full name"
            />
            <Field
              name="username"
              label="Username"
              icon="fa-solid fa-at"
              placeholder="your_username"
            />
            <Field
              name="email"
              label="Email"
              icon="fa-solid fa-envelope"
              type="email"
              placeholder="your@email.com"
            />
            <Field
              name="dateOfBirth"
              label="Date of Birth"
              icon="fa-solid fa-calendar"
              type="date"
            />

            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text2)",
                  marginBottom: 6,
                  display: "block",
                }}
              >
                Gender
              </label>
              <div style={{ position: "relative" }}>
                <i
                  className="fa-solid fa-venus-mars"
                  style={{
                    position: "absolute",
                    left: 12,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text2)",
                    fontSize: 13,
                  }}
                />
                <select
                  {...register("gender")}
                  className="input"
                  style={{ paddingLeft: 34 }}
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              {errors.gender && (
                <p className="error-msg">{errors.gender.message}</p>
              )}
            </div>

            <Field
              name="password"
              label="Password"
              icon="fa-solid fa-lock"
              type="password"
              placeholder="e.g. Aa@123456"
            />
            <Field
              name="rePassword"
              label="Confirm Password"
              icon="fa-solid fa-lock"
              type="password"
              placeholder="Repeat password"
            />

            <p
              style={{
                fontSize: 11,
                color: "var(--text2)",
                background: "var(--surface2)",
                padding: "8px 12px",
                borderRadius: 8,
              }}
            >
              <i
                className="fa-solid fa-shield-halved"
                style={{ color: "var(--accent)", marginRight: 6 }}
              />
              Password needs: capital + number + special char — e.g.{" "}
              <span style={{ color: "var(--accent)" }}>Aa@123456</span>
            </p>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={{ width: "100%", padding: 12, marginTop: 4 }}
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
                  <i className="fa-solid fa-spinner fa-spin" /> Creating
                  account...
                </span>
              ) : (
                "Create Account"
              )}
            </button>
          </form>
        </div>

        <p
          style={{
            textAlign: "center",
            fontSize: 13,
            color: "var(--text2)",
            marginTop: 16,
          }}
        >
          Already have an account?{" "}
          <Link
            to="/login"
            style={{
              color: "var(--accent)",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
