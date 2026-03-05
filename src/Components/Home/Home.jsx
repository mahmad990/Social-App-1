import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useAuth } from "../../Context/AuthContext";
import Post from "../Post/Post";

function Loader() {
  return (
    <div
      style={{ display: "flex", justifyContent: "center", padding: "40px 0" }}
    >
      <div className="spinner" />
    </div>
  );
}

export default function Home() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [body, setBody] = useState("");
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [filter, setFilter] = useState("all");

  function getHeaders() {
    return { Authorization: `Bearer ${localStorage.getItem("token")}` };
  }

  const { data, isLoading } = useQuery({
    queryKey: ["posts", filter],
    queryFn: () => {
      if (filter === "explore") {
        return axios
          .get("https://route-posts.routemisr.com/posts", {
            headers: getHeaders(),
          })
          .then((r) => r.data);
      }
      return axios
        .get("https://route-posts.routemisr.com/posts/feed", {
          headers: getHeaders(),
          params: { only: filter, limit: 20 },
        })
        .then((r) => r.data);
    },
  });

  const posts = data?.data?.posts || [];

  const createMutation = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append("body", body);
      if (image) formData.append("image", image);
      return axios.post("https://route-posts.routemisr.com/posts", formData, {
        headers: getHeaders(),
      });
    },
    onSuccess: () => {
      setBody("");
      setImage(null);
      setImagePreview(null);
      queryClient.invalidateQueries({ queryKey: ["posts"] });
    },
  });

  function handleImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  }

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 12 }}>
          <img
            src={
              user?.photo ||
              `https://api.dicebear.com/7.x/initials/svg?seed=${user?.name}`
            }
            alt="avatar"
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              objectFit: "cover",
              flexShrink: 0,
            }}
          />
          <div style={{ flex: 1 }}>
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What's on your mind?"
              rows={3}
              className="input"
              style={{ resize: "none", marginBottom: 10 }}
            />
            {imagePreview && (
              <div style={{ position: "relative", marginBottom: 10 }}>
                <img
                  src={imagePreview}
                  alt="preview"
                  style={{
                    width: "100%",
                    borderRadius: 10,
                    maxHeight: 200,
                    objectFit: "cover",
                  }}
                />
                <button
                  onClick={() => {
                    setImage(null);
                    setImagePreview(null);
                  }}
                  style={{
                    position: "absolute",
                    top: 6,
                    right: 6,
                    background: "rgba(0,0,0,0.6)",
                    border: "none",
                    color: "#fff",
                    borderRadius: "50%",
                    width: 24,
                    height: 24,
                    cursor: "pointer",
                  }}
                >
                  <i className="fa-solid fa-xmark" />
                </button>
              </div>
            )}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  color: "var(--text2)",
                  fontSize: 13,
                  cursor: "pointer",
                }}
              >
                <i
                  className="fa-solid fa-image"
                  style={{ color: "var(--accent)" }}
                />
                Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  style={{ display: "none" }}
                />
              </label>
              <button
                className="btn-primary"
                onClick={() => createMutation.mutate()}
                disabled={!body.trim() || createMutation.isPending}
                style={{
                  padding: "7px 18px",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {createMutation.isPending ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin" /> Posting...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-paper-plane" /> Post
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap" }}
      >
        {[
          { key: "all", label: "All", icon: "fa-solid fa-bars" },
          {
            key: "following",
            label: "Following",
            icon: "fa-solid fa-user-group",
          },
          { key: "me", label: "Mine", icon: "fa-solid fa-user" },
          { key: "explore", label: "Explore", icon: "fa-solid fa-compass" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              background: filter === f.key ? "var(--accent)" : "var(--surface)",
              border: `1px solid ${filter === f.key ? "var(--accent)" : "var(--border)"}`,
              borderRadius: 20,
              padding: "5px 14px",
              color: filter === f.key ? "#fff" : "var(--text2)",
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "Syne, sans-serif",
              fontWeight: 600,
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <i className={f.icon} style={{ fontSize: 12 }} />
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Loader />
      ) : posts.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "50px 0",
            color: "var(--text2)",
          }}
        >
          <i
            className="fa-regular fa-newspaper"
            style={{ fontSize: 32, marginBottom: 12, display: "block" }}
          />
          <p>No posts yet</p>
        </div>
      ) : (
        posts.map((post) => (
          <Post key={post._id} post={post} queryKey={["posts", filter]} />
        ))
      )}
    </div>
  );
}
