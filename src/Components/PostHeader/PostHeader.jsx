import { Link } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function PostHeader({ post, onEdit, onDelete }) {
  const { user } = useAuth();
  const isOwner = user?._id === post?.user?._id;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        marginBottom: 12,
      }}
    >
      <Link
        to={`/profile/${post?.user?._id}`}
        style={{ textDecoration: "none" }}
      >
        <img
          src={
            post?.user?.photo ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${post?.user?.name}`
          }
          alt="avatar"
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            objectFit: "cover",
          }}
        />
      </Link>
      <div style={{ flex: 1 }}>
        <Link
          to={`/profile/${post?.user?._id}`}
          style={{ textDecoration: "none" }}
        >
          <p
            style={{
              fontFamily: "Syne, sans-serif",
              fontWeight: 600,
              fontSize: 14,
              color: "var(--text)",
            }}
          >
            {post?.user?.name}
          </p>
        </Link>
        <p style={{ fontSize: 11, color: "var(--text2)" }}>
          <i className="fa-regular fa-clock" style={{ marginRight: 4 }} />
          {timeAgo(post?.createdAt)}
        </p>
      </div>
      {isOwner && (
        <div style={{ display: "flex", gap: 6 }}>
          <button
            onClick={onEdit}
            style={{
              background: "var(--surface2)",
              border: "none",
              borderRadius: 8,
              padding: "5px 10px",
              color: "var(--text2)",
              cursor: "pointer",
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <i className="fa-solid fa-pen" style={{ fontSize: 11 }} /> Edit
          </button>
          <button
            onClick={onDelete}
            style={{
              background: "rgba(240,92,92,0.1)",
              border: "none",
              borderRadius: 8,
              padding: "5px 10px",
              color: "var(--danger)",
              cursor: "pointer",
              fontSize: 12,
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <i className="fa-solid fa-trash" style={{ fontSize: 11 }} /> Delete
          </button>
        </div>
      )}
    </div>
  );
}
