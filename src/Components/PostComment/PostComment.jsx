import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../../Context/AuthContext";

export default function PostComment({ comment, postId }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isOwner = user?._id === comment?.user?._id;

  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(comment?.content || "");
  const [liked, setLiked] = useState(comment?.isLiked || false);
  const [likeCount, setLikeCount] = useState(comment?.likesCount || 0);
  const [showReplies, setShowReplies] = useState(false);
  const [replyText, setReplyText] = useState("");

  function getHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem("token")}` };
  }

  const { data: repliesData } = useQuery({
    queryKey: ["replies", postId, comment._id],
    queryFn: () =>
      axios
        .get(
          `https://route-posts.routemisr.com/posts/${postId}/comments/${comment._id}/replies`,
          { headers: getHeaders() },
        )
        .then((r) => r.data),
    enabled: showReplies,
  });

  const replies = repliesData?.data?.replies || [];

  const editMutation = useMutation({
    mutationFn: () =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${comment._id}`,
        { content: text },
        { headers: getHeaders() },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comments", postId] });
      setEditing(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () =>
      axios.delete(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${comment._id}`,
        { headers: getHeaders() },
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["comments", postId] }),
  });

  const likeMutation = useMutation({
    mutationFn: () =>
      axios.put(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${comment._id}/like`,
        {},
        { headers: getHeaders() },
      ),
    onMutate: () => {
      setLiked((p) => !p);
      setLikeCount((p) => (liked ? p - 1 : p + 1));
    },
  });

  const replyMutation = useMutation({
    mutationFn: () =>
      axios.post(
        `https://route-posts.routemisr.com/posts/${postId}/comments/${comment._id}/replies`,
        { content: replyText },
        { headers: getHeaders() },
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["replies", postId, comment._id],
      });
      setReplyText("");
    },
  });

  return (
    <div style={{ padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "flex", gap: 10 }}>
        <img
          src={
            comment?.user?.photo ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${comment?.user?.name}`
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
        <div style={{ flex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 4,
            }}
          >
            <p
              style={{
                fontFamily: "Syne, sans-serif",
                fontWeight: 600,
                fontSize: 13,
              }}
            >
              {comment?.user?.name}
            </p>
            {isOwner && (
              <div style={{ display: "flex", gap: 8, marginLeft: "auto" }}>
                <button
                  onClick={() => {
                    setEditing(!editing);
                    setText(comment?.content);
                  }}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--accent)",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  <i className="fa-solid fa-pen" />
                </button>
                <button
                  onClick={() => deleteMutation.mutate()}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--danger)",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            )}
          </div>

          {editing ? (
            <div style={{ display: "flex", gap: 8 }}>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="input"
                style={{ fontSize: 13 }}
              />
              <button
                className="btn-primary"
                onClick={() => editMutation.mutate()}
                style={{ padding: "8px 14px", whiteSpace: "nowrap" }}
              >
                Save
              </button>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "var(--text)", lineHeight: 1.5 }}>
              {comment?.content}
            </p>
          )}

          <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
            <button
              onClick={() => likeMutation.mutate()}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                background: "none",
                border: "none",
                cursor: "pointer",
                color: liked ? "#f05c5c" : "var(--text2)",
                fontSize: 12,
              }}
            >
              <i className={`fa-${liked ? "solid" : "regular"} fa-heart`} />
              {likeCount > 0 && likeCount}
            </button>

            <button
              onClick={() => setShowReplies(!showReplies)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "var(--text2)",
                fontSize: 12,
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <i className="fa-regular fa-comment" />
              {showReplies
                ? "Hide"
                : `Reply${comment?.repliesCount > 0 ? ` (${comment.repliesCount})` : ""}`}
            </button>
          </div>

          {showReplies && (
            <div
              style={{
                marginTop: 10,
                paddingLeft: 12,
                borderLeft: "2px solid var(--border)",
              }}
            >
              {replies.map((reply) => (
                <div
                  key={reply._id}
                  style={{ display: "flex", gap: 8, marginBottom: 8 }}
                >
                  <img
                    src={
                      reply?.user?.photo ||
                      `https://api.dicebear.com/7.x/initials/svg?seed=${reply?.user?.name}`
                    }
                    alt="avatar"
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                  <div>
                    <p
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "var(--text)",
                      }}
                    >
                      {reply?.user?.name}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text2)" }}>
                      {reply?.content}
                    </p>
                  </div>
                </div>
              ))}
              <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply..."
                  className="input"
                  style={{ fontSize: 12 }}
                />
                <button
                  className="btn-primary"
                  onClick={() => replyMutation.mutate()}
                  disabled={!replyText.trim()}
                  style={{ padding: "8px 12px", whiteSpace: "nowrap" }}
                >
                  Reply
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
