import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../../Context/AuthContext";
import PostComment from "../PostComment/PostComment";

function Loader() {
  return (
    <div
      style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}
    >
      <div className="spinner" />
    </div>
  );
}

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 60) return "now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h`;
  return `${Math.floor(diff / 86400)}d`;
}

export default function PostDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [comment, setComment] = useState("");

  function getHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem("token")}` };
  }

  const { data: postData, isLoading } = useQuery({
    queryKey: ["post", id],
    queryFn: () =>
      axios
        .get(`https://route-posts.routemisr.com/posts/${id}`, {
          headers: getHeaders(),
        })
        .then((r) => r.data),
  });

  const { data: commentsData, isLoading: commentsLoading } = useQuery({
    queryKey: ["comments", id],
    queryFn: () =>
      axios
        .get(`https://route-posts.routemisr.com/posts/${id}/comments`, {
          headers: getHeaders(),
        })
        .then((r) => r.data),
  });

  const post = postData?.data?.post;
  const comments = commentsData?.data?.comments || [];
  const isOwner = user?._id === post?.user?._id;

  const addCommentMutation = useMutation({
    mutationFn: () =>
      axios.post(
        `https://route-posts.routemisr.com/posts/${id}/comments`,
        { content: comment },
        { headers: getHeaders() },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", id] });
      setComment("");
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: () =>
      axios.delete(`https://route-posts.routemisr.com/posts/${id}`, {
        headers: getHeaders(),
      }),
    onSuccess: () => navigate("/"),
  });

  if (isLoading) return <Loader />;
  if (!post)
    return (
      <p style={{ textAlign: "center", color: "var(--text2)", padding: 40 }}>
        Post not found
      </p>
    );

  return (
    <div>
      <button
        onClick={() => navigate(-1)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "none",
          border: "none",
          color: "var(--text2)",
          cursor: "pointer",
          fontSize: 14,
          marginBottom: 16,
        }}
      >
        <i className="fa-solid fa-arrow-left" />
        Back
      </button>

      <div className="card" style={{ marginBottom: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 14,
          }}
        >
          <img
            src={
              post?.user?.photo ||
              `https://api.dicebear.com/7.x/initials/svg?seed=${post?.user?.name}`
            }
            alt="avatar"
            style={{
              width: 42,
              height: 42,
              borderRadius: "50%",
              objectFit: "cover",
            }}
          />
          <div style={{ flex: 1 }}>
            <p
              style={{
                fontFamily: "Syne, sans-serif",
                fontWeight: 700,
                fontSize: 15,
              }}
            >
              {post?.user?.name}
            </p>
            <p style={{ fontSize: 12, color: "var(--text2)" }}>
              <i className="fa-regular fa-clock" style={{ marginRight: 4 }} />
              {timeAgo(post?.createdAt)}
            </p>
          </div>
          {isOwner && (
            <button
              onClick={() => deletePostMutation.mutate()}
              style={{
                background: "rgba(240,92,92,0.1)",
                border: "none",
                borderRadius: 8,
                padding: "6px 12px",
                color: "var(--danger)",
                fontSize: 13,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <i className="fa-solid fa-trash" /> Delete
            </button>
          )}
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.65, color: "var(--text)" }}>
          {post?.body}
        </p>
        {post?.image && (
          <img
            src={post.image}
            alt="post"
            style={{
              width: "100%",
              borderRadius: 12,
              maxHeight: 360,
              objectFit: "cover",
              marginTop: 12,
            }}
          />
        )}
      </div>

      <div className="card">
        <h3
          style={{
            fontFamily: "Syne, sans-serif",
            fontWeight: 700,
            fontSize: 15,
            marginBottom: 14,
          }}
        >
          <i
            className="fa-regular fa-comments"
            style={{ marginRight: 8, color: "var(--accent)" }}
          />
          Comments ({comments.length})
        </h3>

        <div style={{ display: "flex", gap: 10, marginBottom: 16 }}>
          <img
            src={
              user?.photo ||
              `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`
            }
            alt="avatar"
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              objectFit: "cover",
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1, display: "flex", gap: 8 }}>
            <input
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment..."
              className="input"
              style={{ fontSize: 13 }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && comment.trim())
                  addCommentMutation.mutate();
              }}
            />
            <button
              className="btn-primary"
              onClick={() => addCommentMutation.mutate()}
              disabled={!comment.trim() || addCommentMutation.isPending}
              style={{ padding: "8px 14px", whiteSpace: "nowrap" }}
            >
              <i className="fa-solid fa-paper-plane" />
            </button>
          </div>
        </div>

        {commentsLoading ? (
          <Loader />
        ) : comments.length === 0 ? (
          <p
            style={{
              textAlign: "center",
              color: "var(--text2)",
              fontSize: 13,
              padding: "20px 0",
            }}
          >
            <i
              className="fa-regular fa-comment"
              style={{ display: "block", fontSize: 24, marginBottom: 8 }}
            />
            No comments yet
          </p>
        ) : (
          comments.map((c) => (
            <PostComment key={c._id} comment={c} postId={id} />
          ))
        )}
      </div>
    </div>
  );
}
