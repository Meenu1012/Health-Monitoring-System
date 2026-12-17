
import React, { useCallback, useEffect, useState } from "react";
import "./AdminUsers.css";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const API_URL =
    process.env.REACT_APP_API_URL || "http://localhost:5000";

  const roles = [
    "admin",
    "doctor",
    "nurse",
    "receptionist",
    "patient",
  ];

  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/api/users`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load users");
      }

      setUsers(data.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [API_URL]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const updateRole = async (userId, newRole) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this user's role to ${newRole}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(userId);
      setError("");
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/users/${userId}/role`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Role update failed");
      }

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user._id === userId
            ? { ...user, role: data.user.role }
            : user
        )
      );

      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId("");
    }
  };

  const countByRole = (role) =>
    users.filter((user) => user.role === role).length;

  return (
    <div className="admin-users-page">
      <div className="admin-users-heading">
        <div>
          <span>ADMINISTRATION</span>
          <h1>User Management</h1>
          <p>View registered users and manage their roles.</p>
        </div>

        <button onClick={loadUsers} disabled={loading}>
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {!loading && !error && (
        <div className="user-role-stats">
          <div>
            <span>Total Users</span>
            <strong>{users.length}</strong>
          </div>

          <div>
            <span>Doctors</span>
            <strong>{countByRole("doctor")}</strong>
          </div>

          <div>
            <span>Nurses</span>
            <strong>{countByRole("nurse")}</strong>
          </div>

          <div>
            <span>Receptionists</span>
            <strong>{countByRole("receptionist")}</strong>
          </div>

          <div>
            <span>Patients</span>
            <strong>{countByRole("patient")}</strong>
          </div>
        </div>
      )}

      {message && (
        <div className="user-success">{message}</div>
      )}

      {error && (
        <div className="user-error">{error}</div>
      )}

      <section className="users-table-section">
        <div className="users-table-heading">
          <div>
            <h2>Registered Users</h2>
            <p>Manage user access and responsibilities.</p>
          </div>
          <span>{users.length} users</span>
        </div>

        {loading ? (
          <p className="users-empty">Loading users...</p>
        ) : error && users.length === 0 ? (
          <p className="users-empty">
            Unable to display users.
          </p>
        ) : users.length === 0 ? (
          <p className="users-empty">No users found.</p>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Current Role</th>
                  <th>Change Role</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user, index) => (
                  <tr key={user._id}>
                    <td>{index + 1}</td>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <select
                        value={user.role}
                        disabled={
                          updatingId === user._id ||
                          user._id ===
                            (JSON.parse(
                              localStorage.getItem("user") || "{}"
                            ).id)
                        }
                        onChange={(event) =>
                          updateRole(user._id, event.target.value)
                        }
                      >
                        {roles.map((role) => (
                          <option key={role} value={role}>
                            {role.charAt(0).toUpperCase() +
                              role.slice(1)}
                          </option>
                        ))}
                      </select>

                      {updatingId === user._id && (
                        <small>Updating...</small>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminUsers;



