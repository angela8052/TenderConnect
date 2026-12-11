import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

function Apply() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [quotation, setQuotation] = useState("");
  const [proposal, setProposal] = useState("");
  const [document, setDocument] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");

  const submitBid = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!user?.id) {
      setMessage("Please log in before submitting a bid.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.post("api/submit_bid.php", {
        tender_id: Number(id),
        supplier_id: Number(user.id),
        quotation: Number(quotation),
        proposal
      });

      if (!response.data.success) {
        setMessage(response.data.message || "Bid submission failed.");
        return;
      }

      const bidId = response.data.bid_id;

      if (document) {
        const formData = new FormData();

        formData.append("document", document);
        formData.append("bid_id", bidId);
        formData.append("supplier_id", user.id);

        const uploadResponse = await api.post(
    "api/upload_document.php",
    formData,
    {
        headers: {
            "Content-Type": undefined
        }
    }
);

        if (!uploadResponse.data.success) {
          setMessage(
            "Your bid was saved, but document upload failed: " +
            uploadResponse.data.message
          );
          return;
        }
      }

      setMessage("Bid and document submitted successfully!");

      setTimeout(() => {
        navigate("/my-bids");
      }, 1500);

    } catch (error) {
      console.error("Submission error:", error);

      setMessage(
        error.response?.data?.message ||
        "Submission failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={submitBid}>
        <h1>Submit Your Bid</h1>

        <p>Present your quotation and proposal.</p>

        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Quotation amount (KSh)"
          value={quotation}
          onChange={(e) => setQuotation(e.target.value)}
          required
        />

        <textarea
          placeholder="Describe your proposal..."
          value={proposal}
          onChange={(e) => setProposal(e.target.value)}
          required
        />

        <label>
          Attach supporting document (PDF, maximum 5MB)
        </label>

        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) =>
            setDocument(e.target.files[0] || null)
          }
        />

        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Application"}
        </button>

        <p>{message}</p>
      </form>
    </div>
  );
}

export default Apply;