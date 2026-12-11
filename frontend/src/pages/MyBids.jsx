import React, { useEffect, useState } from "react";
import api from "../services/api";

function MyBids() {
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const user = JSON.parse(localStorage.getItem("user") || "null");

  useEffect(() => {
    if (!user || !user.id) {
      setError("Please log in to view your bids.");
      setLoading(false);
      return;
    }

    api.get(`api/my_bids.php?supplier_id=${user.id}`)
      .then((response) => {
        if (response.data.success) {
          setBids(response.data.bids);
        } else {
          setError(response.data.message);
        }
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load your applications.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="dashboard">
      <h1>My Bids</h1>
      <p>Track your submitted tender applications.</p>

      {loading && <p>Loading your applications...</p>}

      {error && <p>{error}</p>}

      {!loading && !error && bids.length === 0 && (
        <p>You have not submitted any bids yet.</p>
      )}

      {bids.map((bid) => (
        <div className="tender-card" key={bid.id}>
          <h3>{bid.title}</h3>
          <p><strong>Reference:</strong> {bid.reference_no}</p>
          <p><strong>Quotation:</strong> KSh {bid.quotation}</p>
          <p><strong>Proposal:</strong> {bid.proposal}</p>
          <p><strong>Submitted:</strong> {bid.submitted_at}</p>
          <p><strong>Status:</strong> {bid.status}</p>
        </div>
      ))}
    </div>
  );
}

export default MyBids;