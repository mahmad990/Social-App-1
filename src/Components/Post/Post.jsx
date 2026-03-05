import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import PostHeader from "../PostHeader/PostHeader";

export default function Post({ post, queryKey = ["posts"], onDelete }) {
  const queryClient = useQueryClient();

  const [liked, setLiked] = useState(post?.isLiked || false);
  const [likeCount, setLikeCount] = useState(post?.likesCount || 0);
  const [bookmarked, setBookmarked] = useState(post?.isBookmarked || false);
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(post?.body || "");

  function getHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem("token")}` };
  }

  const likeMutation = useMutation({
    mutationFn: () =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${post._id}/like`,
        {},
        { headers: getHeaders() },
      ),
    onMutate: () => {
      setLiked((p) => !p);
      setLikeCount((p) => (liked ? p - 1 : p + 1));
    },
  });

  const bookmarkMutation = useMutation({
    mutationFn: () =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${post._id}/bookmark`,
        {},
        { headers: getHeaders() },
      ),
    onMutate: () => setBookmarked((p) => !p),
  });

  const shareMutation = useMutation({
    mutationFn: () =>
      axios.post(
        `https://route-posts.routemisr.com/posts/${post._id}/share`,
        {},
        { headers: getHeaders() },
      ),
    onSuccess: () => queryClient.invalidateQueries({ queryKey }),
  });

  const editMutation = useMutation({
    mutationFn: () =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${post._id}`,
        { body: editBody },
        { headers: getHeaders() },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey });
      setEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () =>
      axios.delete(`https://route-posts.routemisr.com/posts/${post._id}`, {
        headers: getHeaders(),
      }),
    onSuccess: () => {
      if (onDelete) onDelete(post._id);
      else queryClient.invalidateQueries({ queryKey });
    },
  });

  return (
    <div className="card fade-in" style={{ marginBottom: 12 }}>
      <PostHeader
        post={post}
        onEdit={() => {
          setEditing(!editing);
          setEditBody(post?.body);
        }}
        onDelete={() => deleteMutation.mutate()}
      />

      {editing ? (
        <div style={{ marginBottom: 12 }}>
          <textarea
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            rows={3}
            className="input"
            style={{ resize: "none", marginBottom: 8 }}
          />
          <div style={{ display: "flex", gap: 8 }}>
            <button
              className="btn-primary"
              onClick={() => editMutation.mutate()}
              disabled={editMutation.isPending}
              style={{ padding: "7px 16px" }}
            >
              {editMutation.isPending ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin" /> Saving...
                </>
              ) : (
                "Save"
              )}
            </button>
            <button className="btn-ghost" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <Link to={`/posts/${post._id}`} style={{ textDecoration: "none" }}>
          <p
            style={{
              fontSize: 14,
              lineHeight: 1.6,
              color: "var(--text)",
              marginBottom: post?.image ? 12 : 0,
            }}
          >
            {post?.body}
          </p>
          {post?.image && (
            <img
              src={post.image}
              alt="post"
              style={{
                width: "100%",
                borderRadius: 12,
                maxHeight: 300,
                objectFit: "cover",
                marginTop: 10,
              }}
            />
          )}
        </Link>
      )}

      <div
        style={{
          display: "flex",
          gap: 14,
          marginTop: 14,
          paddingTop: 12,
          borderTop: "1px solid var(--border)",
        }}
      >
        <button
          onClick={() => likeMutation.mutate()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: liked ? "#f05c5c" : "var(--text2)",
            fontSize: 13,
          }}
        >
          <i className={`fa-${liked ? "solid" : "regular"} fa-heart`} />
          {likeCount || ""}
        </button>

        <Link
          to={`/posts/${post._id}`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            color: "var(--text2)",
            textDecoration: "none",
            fontSize: 13,
          }}
        >
          <i className="fa-regular fa-comment" />
          {post?.commentsCount || ""}
        </Link>

        <button
          onClick={() => shareMutation.mutate()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "var(--text2)",
            fontSize: 13,
          }}
        >
          <i className="fa-solid fa-share-nodes" />
        </button>

        <button
          onClick={() => bookmarkMutation.mutate()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: bookmarked ? "var(--accent2)" : "var(--text2)",
            fontSize: 13,
            marginLeft: "auto",
          }}
        >
          <i className={`fa-${bookmarked ? "solid" : "regular"} fa-bookmark`} />
        </button>
      </div>
    </div>
  );
}
