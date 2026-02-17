import React, { useEffect, useState } from "react";

function Suggestions() {

  const [profile, setProfile] = useState(null);
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    // Fetch profile
    fetch("http://127.0.0.1:3001/profile")
      .then(res => res.json())
      .then(data => setProfile(data))
      .catch(err => console.log(err));

    // Fetch suggestions
    fetch("http://127.0.0.1:3001/suggestions")
      .then(res => res.json())
      .then(data => setSuggestions(data))
      .catch(err => console.log(err));

  }, []);

  return (
    <div className="p-3" style={{ width: "300px" }}>

      {/* Profile Section */}
      {profile && (
        <div className="d-flex align-items-center mb-4">
          <img
            src={profile.profile_pic}
            alt="profile"
            width="50"
            height="50"
            className="rounded-circle me-2"
          />
          <div>
            <div className="fw-bold">{profile.username}</div>
            <div className="text-muted" style={{ fontSize: "0.9rem" }}>
              {profile.full_name}
            </div>
          </div>
        </div>
      )}

      {/* Suggestions Title */}
      <div className="fw-bold mb-2 text-muted">
        Suggestions for you
      </div>

      {/* Suggestions List */}
      {suggestions.map((user) => (
        <div
          key={user.id}
          className="d-flex justify-content-between align-items-center mb-3"
        >
          <div className="d-flex align-items-center">
            <img
              src={user.profile_pic}
              alt=""
              width="40"
              height="40"
              className="rounded-circle me-2"
            />
            <div>
              <div className="fw-semibold">{user.username}</div>
              <div className="text-muted" style={{ fontSize: "0.8rem" }}>
                {user.mutual} mutual
              </div>
            </div>
          </div>

          <button className="btn btn-sm text-primary fw-bold">
            Follow
          </button>
        </div>
      ))}

    </div>
  );
}

export default Suggestions;
