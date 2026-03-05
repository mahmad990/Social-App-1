import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import axios from "axios";

export default function Suggestions() {
  const { data, isLoading } = useQuery({
    queryKey: ["suggestions"],
    queryFn: () =>
      axios
        .get("https://route-posts.routemisr.com/users/suggestions", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          params: { limit: 10 },
        })
        .then((r) => r.data),
  });

  const suggestions = data?.data?.suggestions || [];

  if (isLoading) {
    return (
      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "20px 0",
          }}
        >
          <div className="spinner" />
        </div>
      </div>
    );
  }

  if (suggestions.length === 0) return null;

  return (
    <div className="card">
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 14,
        }}
      >
        <h3
          style={{
            fontFamily: "Syne, sans-serif",
            fontWeight: 700,
            fontSize: 15,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          <i
            className="fa-solid fa-user-plus"
            style={{ color: "var(--accent)" }}
          />
          Suggested Friends
        </h3>
        <span
          style={{
            background: "rgba(78,49,170,0.15)",
            color: "var(--accent)",
            fontSize: 11,
            fontWeight: 700,
            borderRadius: 20,
            padding: "2px 8px",
            fontFamily: "Syne, sans-serif",
          }}
        >
          {suggestions.length}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {suggestions.slice(0, 5).map((user) => (
          <div key={user._id}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                marginBottom: 6,
              }}
            >
              <Link
                to={`/profile/${user._id}`}
                style={{
                  textDecoration: "none",
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flex: 1,
                }}
              >
                <img
                  src={
                    user?.photo ||
                    `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`
                  }
                  alt={user?.name}
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: "50%",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
                <div>
                  <p
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontWeight: 600,
                      fontSize: 13,
                      color: "var(--text)",
                    }}
                  >
                    {user?.name}
                  </p>
                  {user?.username && (
                    <p style={{ fontSize: 11, color: "var(--text2)" }}>
                      @{user?.username}
                    </p>
                  )}
                </div>
              </Link>
              <Link
                to={`/profile/${user._id}`}
                style={{
                  background: "rgba(78,49,170,0.15)",
                  border: "1px solid var(--accent)",
                  borderRadius: 8,
                  padding: "4px 10px",
                  color: "var(--accent)",
                  fontSize: 11,
                  fontFamily: "Syne, sans-serif",
                  fontWeight: 600,
                  textDecoration: "none",
                  whiteSpace: "nowrap",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <i className="fa-solid fa-user-plus" style={{ fontSize: 10 }} />
                Follow
              </Link>
            </div>
            {user?.followersCount !== undefined && (
              <p
                style={{ fontSize: 11, color: "var(--text2)", paddingLeft: 48 }}
              >
                {user.followersCount} followers
              </p>
            )}
          </div>
        ))}
      </div>

      <Link
        to="/suggestions"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 16,
          paddingTop: 14,
          borderTop: "1px solid var(--border)",
          color: "var(--accent)",
          fontSize: 13,
          fontFamily: "Syne, sans-serif",
          fontWeight: 600,
          textDecoration: "none",
          gap: 6,
        }}
      >
        View more{" "}
        <i className="fa-solid fa-arrow-right" style={{ fontSize: 11 }} />
      </Link>
    </div>
  );
}
