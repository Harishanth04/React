import { useEffect, useMemo, useState } from "react";

function timeAgo(iso) {
  const now = Date.now();
  const t = new Date(iso).getTime();
  const diff = Math.max(0, now - t);

  const sec = Math.floor(diff / 1000);
  const min = Math.floor(sec / 60);
  const hr = Math.floor(min / 60);
  const day = Math.floor(hr / 24);

  if (day > 0) return `${day}d`;
  if (hr > 0) return `${hr}h`;
  if (min > 0) return `${min}m`;
  return `${sec}s`;
}

function Posts() {
  const [posts, setPosts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  // Like state (client-side only)
  const [liked, setLiked] = useState({}); // { [postId]: true/false }
  const [likeCount, setLikeCount] = useState({}); // { [postId]: number }

  // Comment input state (client-side only)
  const [commentText, setCommentText] = useState({}); // { [postId]: "text" }

  useEffect(() => {
    fetch("http://127.0.0.1:3001/posts")
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((data) => {
        setPosts(data);
        // init likes from db
        const initLikes = {};
        data.forEach((p) => (initLikes[p.id] = p.likes ?? 0));
        setLikeCount(initLikes);
        setStatus("ok");
      })
      .catch((err) => {
        setError(err.message);
        setStatus("error");
      });
  }, []);

  const sortedPosts = useMemo(() => {
    // recent first
    return [...posts].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
  }, [posts]);

  function toggleLike(postId) {
    setLiked((prev) => {
      const nextLiked = !prev[postId];
      // update count too
      setLikeCount((cprev) => ({
        ...cprev,
        [postId]: Math.max(0, (cprev[postId] ?? 0) + (nextLiked ? 1 : -1)),
      }));
      return { ...prev, [postId]: nextLiked };
    });
  }

  function submitComment(postId) {
    const text = (commentText[postId] || "").trim();
    if (!text) return;

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const newComment = { user: "hari_bit", comment: text };
        return { ...p, comments: [...(p.comments || []), newComment] };
      })
    );

    setCommentText((prev) => ({ ...prev, [postId]: "" }));
  }

  if (status === "loading") return <div className="p-3">Loading Posts...</div>;
  if (status === "error") return <div className="p-3">Fetch Error: {error}</div>;

  return (
    <div className="d-flex flex-column align-items-center py-3">
      {sortedPosts.map((post) => {
        const isLiked = !!liked[post.id];
        const likes = likeCount[post.id] ?? post.likes ?? 0;
        const comments = post.comments || [];

        return (
          <div
            key={post.id}
            className="border rounded-4 mb-4 bg-white"
            style={{ width: "470px", overflow: "hidden" }}
          >
            {/* Header */}
            <div className="d-flex align-items-center justify-content-between px-3 py-2">
              <div className="d-flex align-items-center gap-2">
                <img
                  src={post.user?.profile_pic}
                  alt="profile"
                  width="34"
                  height="34"
                  className="rounded-circle"
                />
                <div className="d-flex align-items-center gap-2">
                  <strong style={{ fontSize: "0.95rem" }}>
                    {post.user?.username}
                  </strong>
                  <span className="text-muted">•</span>
                  <span className="text-muted" style={{ fontSize: "0.9rem" }}>
                    {timeAgo(post.timestamp)}
                  </span>
                </div>
              </div>

              <button className="btn btn-sm border-0">
                <i className="bi bi-three-dots"></i>
              </button>
            </div>

            {/* Image */}
            <div style={{ background: "#f3f3f3" }}>
              <img
                src={post.image}
                alt="post"
                style={{ width: "100%", display: "block", objectFit: "cover" }}
              />
            </div>

            {/* Action row */}
            <div className="d-flex align-items-center justify-content-between px-3 pt-2">
              <div className="d-flex align-items-center gap-3 fs-4">
                <button
                  className="btn p-0 border-0"
                  onClick={() => toggleLike(post.id)}
                  aria-label="like"
                  title="Like"
                >
                  <i className={isLiked ? "bi bi-heart-fill" : "bi bi-heart"}></i>
                </button>

                <button className="btn p-0 border-0" aria-label="comment" title="Comment">
                  <i className="bi bi-chat"></i>
                </button>

                <button className="btn p-0 border-0" aria-label="share" title="Share">
                  <i className="bi bi-send"></i>
                </button>
              </div>

              <button className="btn p-0 border-0 fs-4" aria-label="save" title="Save">
                <i className="bi bi-bookmark"></i>
              </button>
            </div>

            {/* Likes */}
            <div className="px-3 pt-2" style={{ fontWeight: 600 }}>
              {likes.toLocaleString()} likes
            </div>

            {/* Caption */}
            <div className="px-3 pt-1">
              <span style={{ fontWeight: 600 }}>{post.user?.username}</span>{" "}
              <span>{post.caption}</span>
            </div>

            {/* Comments preview */}
            <div className="px-3 pt-2 text-muted" style={{ fontSize: "0.95rem" }}>
              {comments.length > 0 ? (
                <>
                  <div className="mb-1">View all {comments.length} comments</div>
                  {comments.slice(-2).map((c, idx) => (
                    <div key={idx} className="text-dark">
                      <span style={{ fontWeight: 600 }}>{c.user}</span>{" "}
                      <span style={{ fontWeight: 400 }}>{c.comment}</span>
                    </div>
                  ))}
                </>
              ) : (
                <div>No comments yet</div>
              )}
            </div>

            {/* Add comment */}
            <div className="border-top mt-2 px-3 py-2 d-flex align-items-center gap-2">
              <i className="bi bi-emoji-smile text-muted"></i>

              <input
                className="form-control border-0"
                style={{ boxShadow: "none" }}
                placeholder="Add a comment…"
                value={commentText[post.id] || ""}
                onChange={(e) =>
                  setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") submitComment(post.id);
                }}
              />

              <button
                className="btn btn-sm fw-semibold"
                style={{ color: "#0095f6" }}
                onClick={() => submitComment(post.id)}
              >
                Post
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default Posts;
