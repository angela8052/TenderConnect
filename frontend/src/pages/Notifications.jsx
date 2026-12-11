import React, { useEffect, useState } from "react";
import api from "../services/api";

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const fetchNotifications = async () => {
    try {
      if (!user?.id) {
        setError("Please log in to view notifications.");
        return;
      }

      const response = await api.get(
        `api/get_notifications.php?user_id=${user.id}`
      );

      if (response.data.success) {
        setNotifications(response.data.notifications || []);
        setError("");
      } else {
        setError(response.data.message || "Unable to load notifications.");
      }
    } catch (err) {
      setError("Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (notificationId) => {
    try {
      const response = await api.post(
        "api/mark_notification_read.php",
        {
          notification_id: notificationId,
          user_id: user.id
        }
      );

      if (response.data.success) {
        setNotifications((previous) =>
          previous.map((notification) =>
            notification.id === notificationId
              ? { ...notification, is_read: 1 }
              : notification
          )
        );
      } else {
        setError(response.data.message || "Could not mark as read.");
      }
    } catch (err) {
      setError("Failed to update notification.");
    }
  };

  if (loading) return <p>Loading notifications...</p>;

  return (
    <div className="notifications-page">
      <h1>My Notifications</h1>

      {error && <p>{error}</p>}

      {notifications.length === 0 ? (
        <p>You have no notifications yet.</p>
      ) : (
        notifications.map((notification) => (
          <div
            key={notification.id}
            className="notification-card"
            style={{
              padding: "15px",
              marginBottom: "12px",
              border: "1px solid #ddd",
              borderRadius: "8px",
              backgroundColor:
                Number(notification.is_read) === 0 ? "#eef6ff" : "white"
            }}
          >
            <h3>
              {notification.message.includes("accepted")
                ? "Bid Accepted"
                : notification.message.includes("rejected")
                ? "Bid Rejected"
                : "Notification"}
            </h3>

            <p>{notification.message}</p>

            <small>
              {new Date(notification.created_at).toLocaleString()}
            </small>

            <p>
              {Number(notification.is_read) === 0 ? "Unread" : "Read"}
            </p>

            {Number(notification.is_read) === 0 && (
              <button onClick={() => markAsRead(notification.id)}>
                Mark as Read
              </button>
            )}
          </div>
        ))
      )}
    </div>
  );
}

export default Notifications;