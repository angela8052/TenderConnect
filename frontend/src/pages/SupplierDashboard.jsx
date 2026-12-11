import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import Chart from "chart.js/auto";
import api from "../services/api";
import Logout from "../components/logout";

function SupplierDashboard() {
  const [tenders, setTenders] = useState([]);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);

  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!user?.id) {
      setError("Please log in to view your dashboard.");
      setLoading(false);
      return;
    }

    // Load available tenders
    api.get("api/get_tenders.php")
      .then((response) => {
        if (response.data.success) {
          setTenders(response.data.tenders || []);
        }
      })
      .catch((err) => {
        console.error("Tender loading error:", err);
        setError("Could not load available tenders.");
      });

    // Load supplier bids
    api.get(`api/my_bids.php?supplier_id=${user.id}`)
      .then((response) => {
        if (response.data.success) {
          setBids(response.data.bids || []);
        }
      })
      .catch((err) => {
        console.error("Bid loading error:", err);
      });

    // Load notifications
    api.get(`api/get_notifications.php?user_id=${user.id}`)
      .then((response) => {
        if (response.data.success) {
          const notifications = response.data.notifications || [];

          setUnreadCount(
            notifications.filter(
              (notification) => Number(notification.is_read) === 0
            ).length
          );
        }
      })
      .catch((err) => {
        console.error("Notification loading error:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Calculate application statistics
  const accepted = bids.filter(
    (bid) => bid.status?.toLowerCase() === "accepted"
  ).length;

  const rejected = bids.filter(
    (bid) => bid.status?.toLowerCase() === "rejected"
  ).length;

  const pending = bids.length - accepted - rejected;

  // Application status chart
  useEffect(() => {
    if (!chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    chartInstance.current = new Chart(chartRef.current, {
      type: "doughnut",
      data: {
        labels: ["Pending", "Accepted", "Rejected"],
        datasets: [{
          data: [pending, accepted, rejected],
          backgroundColor: ["#f0ad4e", "#28a745", "#dc3545"],
          borderWidth: 1
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom"
          }
        }
      }
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [pending, accepted, rejected]);

  const cardStyle = {
    background: "white",
    padding: "22px",
    borderRadius: "10px",
    boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
    flex: "1",
    minWidth: "140px"
  };

  return (
    <div style={{
      fontFamily: "Arial",
      minHeight: "100vh",
      background: "#f4f6f9"
    }}>

      {/* TOP NAVIGATION */}
      <nav style={{
        background: "#12345a",
        color: "white",
        padding: "18px 25px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center"
      }}>
        <h2 style={{ margin: 0 }}>TenderConnect</h2>

        <div style={{ display: "flex", gap: "20px" }}>
          <Link to="/supplier-dashboard" style={{ color: "white" }}>
            Dashboard
          </Link>

          <Link to="/notifications" style={{ color: "white" }}>
            🔔 Notifications ({unreadCount})
          </Link>
        </div>
      </nav>

      <div style={{ display: "flex", minHeight: "90vh" }}>

        {/* SIDEBAR */}
        <aside style={{
          width: "210px",
          background: "white",
          padding: "25px 15px",
          borderRight: "1px solid #ddd"
        }}>
          <h3>Supplier Menu</h3>

          <p><Link to="/supplier-dashboard">🏠 Dashboard</Link></p>
          <p><Link to="/my-bids">📄 My Bids</Link></p>
          <p><Link to="/notifications">🔔 Notifications ({unreadCount})</Link></p>
          <p><Logout /></p>
        </aside>

        {/* MAIN CONTENT */}
        <main style={{ padding: "25px", flex: 1, minWidth: 0 }}>

          <h1>Supplier Dashboard</h1>
          <p>Welcome to TenderConnect.</p>

          {loading && <p>Loading dashboard...</p>}

          {error && (
            <p style={{ color: "red" }}>{error}</p>
          )}

          {/* SUMMARY CARDS */}
          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "15px",
            marginTop: "25px"
          }}>

            <div style={cardStyle}>
              <h3>Available Tenders</h3>
              <h1 style={{ color: "#12345a" }}>{tenders.length}</h1>
            </div>

            <div style={cardStyle}>
              <h3>Total Applications</h3>
              <h1 style={{ color: "#12345a" }}>{bids.length}</h1>
            </div>

            <div style={cardStyle}>
              <h3>Pending</h3>
              <h1 style={{ color: "#f0ad4e" }}>{pending}</h1>
            </div>

            <div style={cardStyle}>
              <h3>Accepted</h3>
              <h1 style={{ color: "#28a745" }}>{accepted}</h1>
            </div>

            <div style={cardStyle}>
              <h3>Rejected</h3>
              <h1 style={{ color: "#dc3545" }}>{rejected}</h1>
            </div>

          </div>

          {/* APPLICATION CHART */}
          <div style={{
            background: "white",
            padding: "20px",
            marginTop: "25px",
            borderRadius: "10px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.08)"
          }}>
            <h2>Application Status Overview</h2>

            <div style={{
              maxWidth: "400px",
              height: "300px",
              margin: "auto"
            }}>
              <canvas ref={chartRef}></canvas>
            </div>
          </div>

          {/* RECENT APPLICATIONS */}
          <div style={{ marginTop: "30px" }}>
            <h2>My Recent Applications</h2>

            {bids.length === 0 ? (
              <p>You have not submitted any applications yet.</p>
            ) : (
              bids.slice(0, 5).map((bid) => (
                <div key={bid.id} style={{
                  background: "white",
                  padding: "15px",
                  marginBottom: "12px",
                  borderRadius: "8px"
                }}>
                  <h3>{bid.title}</h3>
                  <p>Reference: {bid.reference_no}</p>
                  <p>Quotation: KSh {bid.quotation}</p>
                  <p>
                    Status: <strong>{bid.status}</strong>
                  </p>
                </div>
              ))
            )}

            <Link to="/my-bids">View All My Applications →</Link>
          </div>

          {/* AVAILABLE TENDERS */}
          <div style={{ marginTop: "35px" }}>
            <h2>Available Tenders</h2>

            {tenders.length === 0 && !loading && (
              <p>No tenders are currently available.</p>
            )}

            {tenders.map((tender) => (
              <div key={tender.id} style={{
                background: "white",
                padding: "20px",
                marginBottom: "15px",
                borderRadius: "8px",
                boxShadow: "0 2px 5px rgba(0,0,0,0.1)"
              }}>
                <h3>{tender.title}</h3>

                <p><strong>Reference:</strong> {tender.reference_no}</p>
                <p><strong>Description:</strong> {tender.description}</p>
                <p><strong>Category:</strong> {tender.category}</p>
                <p><strong>Budget:</strong> KSh {tender.budget}</p>
                <p><strong>Deadline:</strong> {tender.deadline}</p>
                <p><strong>Status:</strong> {tender.status}</p>

                <Link
                  to={`/apply/${tender.id}`}
                  style={{
                    display: "inline-block",
                    background: "#12345a",
                    color: "white",
                    padding: "10px 18px",
                    textDecoration: "none",
                    borderRadius: "5px",
                    marginTop: "10px"
                  }}
                >
                  Apply for Tender
                </Link>
              </div>
            ))}
          </div>

        </main>
      </div>
    </div>
  );
}

export default SupplierDashboard;