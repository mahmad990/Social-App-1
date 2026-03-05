import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import axios from "axios";

export default function AllSuggestions() {
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["suggestions-all"],
    queryFn: () =>
      axios
        .get("https://route-posts.routemisr.com/users/suggestions", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          params: { limit: 40 },
        })
        .then((r) => r.data),
  });

  const all = data?.data?.suggestions || [];

  const filtered = all.filter(
    (u) =>
      u?.name?.toLowerCase().includes(search.toLowerCase()) ||
      u?.username?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <h2
          style={{
            fontFamily: "Syne, sans-serif",
            fontWeight: 700,
            fontSize: 20,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <i
            className="fa-solid fa-user-group"
            style={{ color: "var(--accent)" }}
          />
          All Suggested Friends
        </h2>
        <span
          style={{
            background: "rgba(78,49,170,0.15)",
            color: "var(--accent)",
            fontSize: 13,
            fontWeight: 700,
            borderRadius: 20,
            padding: "4px 12px",
            fontFamily: "Syne, sans-serif",
          }}
        >
          {all.length}
        </span>
      </div>

      <div style={{ position: "relative", marginBottom: 20 }}>
        <i
          className="fa-solid fa-magnifying-glass"
          style={{
            position: "absolute",
            left: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text2)",
            fontSize: 13,
          }}
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or username..."
          className="input"
          style={{ paddingLeft: 38 }}
        />
      </div>

      {isLoading ? (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            padding: "40px 0",
          }}
        >
          <div className="spinner" />
        </div>
      ) : filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "40px 0",
            color: "var(--text2)",
          }}
        >
          <i
            className="fa-solid fa-users-slash"
            style={{ fontSize: 32, marginBottom: 12, display: "block" }}
          />
          <p>No results found</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 1fr)",
            gap: 12,
          }}
        >
          {filtered.map((user) => (
            <div key={user._id} className="card">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 8,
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
                      width: 44,
                      height: 44,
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
                        fontSize: 14,
                        color: "var(--text)",
                      }}
                    >
                      {user?.name}
                    </p>
                    {user?.username ? (
                      <p style={{ fontSize: 12, color: "var(--text2)" }}>
                        @{user?.username}
                      </p>
                    ) : (
                      <p style={{ fontSize: 12, color: "var(--text2)" }}>
                        route user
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
                    padding: "5px 12px",
                    color: "var(--accent)",
                    fontSize: 12,
                    fontFamily: "Syne, sans-serif",
                    fontWeight: 600,
                    textDecoration: "none",
                    display: "flex",
                    alignItems: "center",
                    gap: 5,
                    whiteSpace: "nowrap",
                  }}
                >
                  <i
                    className="fa-solid fa-user-plus"
                    style={{ fontSize: 11 }}
                  />
                  Follow
                </Link>
              </div>
              {user?.followersCount !== undefined && (
                <p style={{ fontSize: 12, color: "var(--text2)" }}>
                  <i
                    className="fa-solid fa-users"
                    style={{ marginRight: 5, fontSize: 11 }}
                  />
                  {user.followersCount} followers
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
