import { useState, useRef, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../../Context/AuthContext";

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function Navbar() {
  const { logout, user, token } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [showNotifs, setShowNotifs] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function getHeaders() {
    return { Authorization: `Bearer ${token}` };
  }

  const { data: unreadData } = useQuery({
    queryKey: ["unread-count"],
    queryFn: () =>
      axios
        .get("https://route-posts.routemisr.com/notifications/unread-count", {
          headers: getHeaders(),
        })
        .then((r) => r.data),
    refetchInterval: 30000,
  });

  const { data: notifsData } = useQuery({
    queryKey: ["notifications"],
    queryFn: () =>
      axios
        .get("https://route-posts.routemisr.com/notifications", {
          headers: getHeaders(),
          params: { limit: 15 },
        })
        .then((r) => r.data),
    enabled: showNotifs,
  });

  const unread = unreadData?.data?.count || 0;
  const notifications = notifsData?.data?.notifications || [];

  const markAllMutation = useMutation({
    mutationFn: () =>
      axios.patch(
        "https://route-posts.routemisr.com/notifications/read-all",
        {},
        { headers: getHeaders() },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unread-count"] });
    },
  });

  const markOneMutation = useMutation({
    mutationFn: (id) =>
      axios.patch(
        `https://route-posts.routemisr.com/notifications/${id}/read`,
        {},
        { headers: getHeaders() },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["unread-count"] });
    },
  });

  function isActive(path) {
    return location.pathname === path;
  }

  return (
    <nav
      style={{
        background: "var(--surface)",
        borderBottom: "1px solid var(--border)",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <div
        style={{
          maxWidth: 680,
          margin: "0 auto",
          padding: "0 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 56,
        }}
      >
        <Link
          to="/"
          style={{
            fontFamily: "Syne, sans-serif",
            fontWeight: 800,
            fontSize: 20,
            color: "var(--accent)",
            textDecoration: "none",
          }}
        >
          Social App
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              borderRadius: 10,
              textDecoration: "none",
              color: isActive("/") ? "var(--accent)" : "var(--text2)",
              background: isActive("/")
                ? "rgba(78,49,170,0.15)"
                : "transparent",
            }}
          >
            <i className="fa-solid fa-house" style={{ fontSize: 16 }} />
          </Link>

          <div ref={notifRef} style={{ position: "relative" }}>
            <button
              onClick={() => setShowNotifs((p) => !p)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 36,
                height: 36,
                borderRadius: 10,
                border: "none",
                cursor: "pointer",
                background: showNotifs ? "rgba(78,49,170,0.15)" : "transparent",
                color: showNotifs ? "var(--accent)" : "var(--text2)",
                position: "relative",
              }}
            >
              <i className="fa-solid fa-bell" style={{ fontSize: 16 }} />
              {unread > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 4,
                    background: "var(--danger)",
                    color: "#fff",
                    fontSize: 9,
                    fontWeight: 700,
                    borderRadius: "50%",
                    width: 14,
                    height: 14,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </button>

            {showNotifs && (
              <div
                className="fade-in"
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  width: 320,
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: 16,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
                  overflow: "hidden",
                  zIndex: 200,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    borderBottom: "1px solid var(--border)",
                  }}
                >
                  <p
                    style={{
                      fontFamily: "Syne, sans-serif",
                      fontWeight: 700,
                      fontSize: 14,
                    }}
                  >
                    Notifications
                  </p>
                  {unread > 0 && (
                    <button
                      onClick={() => markAllMutation.mutate()}
                      style={{
                        background: "none",
                        border: "none",
                        color: "var(--accent)",
                        fontSize: 12,
                        cursor: "pointer",
                      }}
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div style={{ maxHeight: 340, overflowY: "auto" }}>
                  {notifications.length === 0 ? (
                    <div
                      style={{
                        padding: "30px 16px",
                        textAlign: "center",
                        color: "var(--text2)",
                        fontSize: 13,
                      }}
                    >
                      <i
                        className="fa-regular fa-bell-slash"
                        style={{
                          fontSize: 24,
                          marginBottom: 8,
                          display: "block",
                        }}
                      />
                      No notifications yet
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif._id}
                        onClick={() =>
                          !notif.read && markOneMutation.mutate(notif._id)
                        }
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "10px 16px",
                          cursor: notif.read ? "default" : "pointer",
                          background: notif.read
                            ? "transparent"
                            : "rgba(78,49,170,0.08)",
                          borderBottom: "1px solid var(--border)",
                        }}
                      >
                        <img
                          src={
                            notif?.sender?.photo ||
                            `https://api.dicebear.com/7.x/initials/svg?seed=${notif?.sender?.name}`
                          }
                          alt="avatar"
                          style={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            objectFit: "cover",
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <p
                            style={{
                              fontSize: 12,
                              color: "var(--text)",
                              lineHeight: 1.4,
                            }}
                          >
                            {notif?.message}
                          </p>
                          <p
                            style={{
                              fontSize: 11,
                              color: "var(--text2)",
                              marginTop: 2,
                            }}
                          >
                            {timeAgo(notif?.createdAt)}
                          </p>
                        </div>
                        {!notif.read && (
                          <div
                            style={{
                              width: 7,
                              height: 7,
                              borderRadius: "50%",
                              background: "var(--accent)",
                              flexShrink: 0,
                            }}
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/profile"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              borderRadius: 10,
              textDecoration: "none",
              border: isActive("/profile")
                ? "2px solid var(--accent)"
                : "2px solid transparent",
            }}
          >
            <img
              src={
                user?.photo ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`
              }
              alt="avatar"
              style={{
                width: 28,
                height: 28,
                borderRadius: 8,
                objectFit: "cover",
              }}
            />
          </Link>

          <button
            onClick={() => {
              logout();
              navigate("/login");
            }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "transparent",
              border: "none",
              color: "var(--text2)",
              cursor: "pointer",
              transition: "color 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.color = "var(--danger)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text2)")}
          >
            <i
              className="fa-solid fa-arrow-right-from-bracket"
              style={{ fontSize: 16 }}
            />
          </button>
        </div>
      </div>
    </nav>
  );
}
