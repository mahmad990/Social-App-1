import { useState } from "react";
import { useParams } from "react-router-dom";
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

export default function Profile() {
  const { id } = useParams();
  const { user, login, token } = useAuth();
  const queryClient = useQueryClient();
  const profileId = id || user?._id;
  const isMe = !id || id === user?._id;

  const [passwords, setPasswords] = useState({
    oldPassword: "",
    newPassword: "",
    rePassword: "",
  });
  const [pwMsg, setPwMsg] = useState({ text: "", type: "" });
  const [showPasswords, setShowPasswords] = useState(false);

  function getHeaders() {
    return { Authorization: `Bearer ${token}` };
  }

  const { data: profileData, isLoading: profileLoading } = useQuery({
    queryKey: ["profile", profileId],
    queryFn: () =>
      axios
        .get(`https://route-posts.routemisr.com/users/${profileId}/profile`, {
          headers: getHeaders(),
        })
        .then((r) => r.data),
    enabled: !!profileId,
  });

  const { data: postsData, isLoading: postsLoading } = useQuery({
    queryKey: ["user-posts", profileId],
    queryFn: () =>
      axios
        .get(`https://route-posts.routemisr.com/users/${profileId}/posts`, {
          headers: getHeaders(),
        })
        .then((r) => r.data),
    enabled: !!profileId,
  });

  const profile = profileData?.data?.user;
  const posts = postsData?.data?.posts || [];

  const uploadMutation = useMutation({
    mutationFn: (file) => {
      const formData = new FormData();
      formData.append("photo", file);
      return axios.put(
        "https://route-posts.routemisr.com/users/upload-photo",
        formData,
        { headers: getHeaders() },
      );
    },
    onSuccess: (res) => {
      login(res.data.data.user, token);
      queryClient.invalidateQueries({ queryKey: ["profile", profileId] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (postId) =>
      axios.delete(`https://route-posts.routemisr.com/posts/${postId}`, {
        headers: getHeaders(),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["user-posts", profileId] }),
  });

  const changePwMutation = useMutation({
    mutationFn: () =>
      axios.patch(
        "https://route-posts.routemisr.com/users/change-password",
        passwords,
        { headers: getHeaders() },
      ),
    onSuccess: (res) => {
      login(res.data.data.user, res.data.data.token);
      setPwMsg({ text: "Password changed successfully!", type: "success" });
      setPasswords({ oldPassword: "", newPassword: "", rePassword: "" });
    },
    onError: (err) => {
      setPwMsg({
        text: err.response?.data?.message || "Something went wrong",
        type: "error",
      });
    },
  });

  function handleChangePw(e) {
    e.preventDefault();
    setPwMsg({ text: "", type: "" });
    if (passwords.newPassword !== passwords.rePassword) {
      return setPwMsg({ text: "Passwords don't match", type: "error" });
    }
    changePwMutation.mutate();
  }

  if (profileLoading) return <Loader />;

  return (
    <div>
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ position: "relative" }}>
            <img
              src={
                profile?.photo ||
                `https://api.dicebear.com/7.x/initials/svg?seed=${profile?.name}`
              }
              alt="avatar"
              style={{
                width: 70,
                height: 70,
                borderRadius: "50%",
                objectFit: "cover",
              }}
            />
            {isMe && (
              <label
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  background: "var(--accent)",
                  borderRadius: "50%",
                  width: 22,
                  height: 22,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#fff",
                }}
              >
                <i className="fa-solid fa-camera" style={{ fontSize: 10 }} />
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => uploadMutation.mutate(e.target.files[0])}
                />
              </label>
            )}
          </div>
          <div>
            <h2
              style={{
                fontFamily: "Syne, sans-serif",
                fontWeight: 700,
                fontSize: 20,
              }}
            >
              {profile?.name}
            </h2>
            <p style={{ color: "var(--text2)", fontSize: 13, marginTop: 2 }}>
              <i className="fa-solid fa-envelope" style={{ marginRight: 6 }} />
              {profile?.email}
            </p>
            {profile?.username && (
              <p style={{ color: "var(--text2)", fontSize: 12, marginTop: 2 }}>
                <i className="fa-solid fa-at" style={{ marginRight: 4 }} />
                {profile?.username}
              </p>
            )}
            <p style={{ fontSize: 12, marginTop: 6 }}>
              <i
                className="fa-solid fa-pen-nib"
                style={{ color: "var(--accent)", marginRight: 6 }}
              />
              <span style={{ color: "var(--accent)", fontWeight: 600 }}>
                {posts.length}
              </span>
              <span style={{ color: "var(--text2)" }}> posts</span>
            </p>
          </div>
        </div>
      </div>

      {isMe && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3
            style={{
              fontFamily: "Syne, sans-serif",
              fontWeight: 700,
              fontSize: 15,
              marginBottom: 14,
            }}
          >
            <i
              className="fa-solid fa-key"
              style={{ marginRight: 8, color: "var(--accent)" }}
            />
            Change Password
          </h3>

          {pwMsg.text && (
            <div
              style={{
                background:
                  pwMsg.type === "success"
                    ? "rgba(34,197,94,0.1)"
                    : "rgba(240,92,92,0.1)",
                border: `1px solid ${pwMsg.type === "success" ? "rgba(34,197,94,0.3)" : "rgba(240,92,92,0.3)"}`,
                borderRadius: 10,
                padding: "10px 14px",
                color: pwMsg.type === "success" ? "#22c55e" : "var(--danger)",
                fontSize: 13,
                marginBottom: 14,
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <i
                className={`fa-solid ${pwMsg.type === "success" ? "fa-circle-check" : "fa-circle-exclamation"}`}
              />
              {pwMsg.text}
            </div>
          )}

          <form
            onSubmit={handleChangePw}
            style={{ display: "flex", flexDirection: "column", gap: 10 }}
          >
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text2)",
                  marginBottom: 5,
                  display: "block",
                }}
              >
                Current Password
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
                  type={showPasswords ? "text" : "password"}
                  value={passwords.oldPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, oldPassword: e.target.value })
                  }
                  className="input"
                  style={{ paddingLeft: 34 }}
                  required
                />
              </div>
            </div>
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text2)",
                  marginBottom: 5,
                  display: "block",
                }}
              >
                New Password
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
                  type={showPasswords ? "text" : "password"}
                  value={passwords.newPassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, newPassword: e.target.value })
                  }
                  className="input"
                  style={{ paddingLeft: 34, paddingRight: 36 }}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords((p) => !p)}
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
                    className={`fa-solid ${showPasswords ? "fa-eye-slash" : "fa-eye"}`}
                    style={{ fontSize: 13 }}
                  />
                </button>
              </div>
            </div>
            <div>
              <label
                style={{
                  fontSize: 12,
                  color: "var(--text2)",
                  marginBottom: 5,
                  display: "block",
                }}
              >
                Confirm New Password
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
                  type={showPasswords ? "text" : "password"}
                  value={passwords.rePassword}
                  onChange={(e) =>
                    setPasswords({ ...passwords, rePassword: e.target.value })
                  }
                  className="input"
                  style={{ paddingLeft: 34 }}
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={changePwMutation.isPending}
              style={{
                padding: 10,
                marginTop: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              {changePwMutation.isPending ? (
                <>
                  <i className="fa-solid fa-spinner fa-spin" /> Saving...
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </form>
        </div>
      )}

      <h3
        style={{
          fontFamily: "Syne, sans-serif",
          fontWeight: 700,
          fontSize: 15,
          marginBottom: 12,
        }}
      >
        <i
          className="fa-solid fa-grid-2"
          style={{ marginRight: 8, color: "var(--accent)" }}
        />
        {isMe ? "My Posts" : `${profile?.name}'s Posts`}
      </h3>

      {postsLoading ? (
        <Loader />
      ) : posts.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: "40px 0",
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
          <Post
            key={post._id}
            post={post}
            onDelete={
              isMe ? (postId) => deleteMutation.mutate(postId) : undefined
            }
            queryKey={["user-posts", profileId]}
          />
        ))
      )}
    </div>
  );
}
