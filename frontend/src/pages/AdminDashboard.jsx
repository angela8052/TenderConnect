import { useEffect, useState } from "react";
import api from "../services/api";
import AdminAnalytics from "./AdminAnalytics";

function AdminDashboard() {
    const [users, setUsers] = useState([]);
    const [tenders, setTenders] = useState([]);
    const [bids, setBids] = useState([]);
    const [documents, setDocuments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    // Load dashboard information
    const fetchDashboard = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("api/admin_dashboard.php");

            setUsers(response.data.users || []);
            setTenders(response.data.tenders || []);
        } catch (err) {
            console.error(err);
            setError("Failed to load dashboard information.");
        }

        try {
            const response = await api.get("api/get_all_bids.php");
            setBids(response.data.bids || response.data.data || []);
        } catch (err) {
            console.error("Bids error:", err);
        }

        try {
            const response = await api.get("api/get_bid_documents.php");
            setDocuments(response.data.documents || []);
        } catch (err) {
            console.error("Documents error:", err);
        }

        setLoading(false);
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    // Activate or deactivate a user
    const updateUserStatus = async (userId, status) => {
        try {
            const response = await api.post(
                "api/update_user_status.php",
                {
                    user_id: userId,
                    status: status
                }
            );

            if (response.data.success) {
                setMessage("User status updated successfully.");
                fetchDashboard();
            } else {
                setError(response.data.message || "Failed to update user.");
            }
        } catch (err) {
            console.error(err);
            setError("Failed to update user status.");
        }
    };

    // Accept or reject a bid
    const updateBidStatus = async (bidId, status) => {
        const confirmed = window.confirm(
            `Are you sure you want to ${status} this bid?`
        );

        if (!confirmed) return;

        try {
            const response = await api.post(
                "api/update_bid_status.php",
                {
                    bid_id: bidId,
                    status: status
                }
            );

            if (response.data.success) {
                setMessage(`Bid ${status} successfully.`);
                fetchDashboard();
            } else {
                setError(response.data.message || "Failed to update bid.");
            }
        } catch (err) {
            console.error(err);
            setError("Failed to update bid status.");
        }
    };

    if (loading) {
        return <h2>Loading Admin Dashboard...</h2>;
    }

    return (
        <div style={{ padding: "25px" }}>
            <h1>Admin Dashboard</h1>
            <p>Manage TenderConnect activities.</p>

            {message && (
                <p style={{ color: "green" }}>{message}</p>
            )}

            {error && (
                <p style={{ color: "red" }}>{error}</p>
            )}

            <button onClick={fetchDashboard}>
                Refresh Dashboard
            </button>

            <hr />

            <h2>System Overview</h2>

            <div style={{
                display: "flex",
                gap: "20px",
                flexWrap: "wrap"
            }}>
                <div className="dashboard-card">
                    <h3>Total Users</h3>
                    <h2>{users.length}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Total Tenders</h3>
                    <h2>{tenders.length}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Total Bids</h3>
                    <h2>{bids.length}</h2>
                </div>

                <div className="dashboard-card">
                    <h3>Documents</h3>
                    <h2>{documents.length}</h2>
                </div>
            </div>
            <AdminAnalytics
            users={users}
            tenders={tenders}
            bids={bids}
            />

            <hr />

            <h2>User Management</h2>

            <div style={{ overflowX: "auto" }}>
                <table border="1" cellPadding="10" width="100%">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td>{user.id}</td>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.role}</td>
                                <td>{user.status}</td>
                                <td>
                                    {user.status === "active" ? (
                                        <button
                                            onClick={() =>
                                                updateUserStatus(
                                                    user.id,
                                                    "inactive"
                                                )
                                            }
                                        >
                                            Deactivate
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() =>
                                                updateUserStatus(
                                                    user.id,
                                                    "active"
                                                )
                                            }
                                        >
                                            Activate
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <hr />

            <h2>Tender Management</h2>

            <div style={{ overflowX: "auto" }}>
                <table border="1" cellPadding="10" width="100%">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Reference</th>
                            <th>Category</th>
                            <th>Deadline</th>
                            <th>Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {tenders.map((tender) => (
                            <tr key={tender.id}>
                                <td>{tender.id}</td>
                                <td>{tender.title}</td>
                                <td>{tender.reference_no}</td>
                                <td>{tender.category}</td>
                                <td>{tender.deadline}</td>
                                <td>{tender.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <hr />

            <h2>Bid Management</h2>

            <div style={{ overflowX: "auto" }}>
                <table border="1" cellPadding="10" width="100%">
                    <thead>
                        <tr>
                            <th>Bid ID</th>
                            <th>Tender</th>
                            <th>Supplier</th>
                            <th>Company</th>
                            <th>Quotation</th>
                            <th>Proposal</th>
                            <th>Status</th>
                            <th>Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {bids.map((bid) => {
                            const bidId = bid.bid_id || bid.id;

                            return (
                                <tr key={bidId}>
                                    <td>{bidId}</td>
                                    <td>{bid.title}</td>
                                    <td>{bid.supplier_name}</td>
                                    <td>{bid.company_name}</td>
                                    <td>{bid.quotation}</td>
                                    <td>{bid.proposal}</td>
                                    <td>{bid.bid_status}</td>
                                    <td>
                                        <button
                                            onClick={() =>
                                                updateBidStatus(
                                                    bidId,
                                                    "accepted"
                                                )
                                            }
                                        >
                                            Accept
                                        </button>

                                        <button
                                            onClick={() =>
                                                updateBidStatus(
                                                    bidId,
                                                    "rejected"
                                                )
                                            }
                                        >
                                            Reject
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <hr />

            <h2>Uploaded Bid Documents</h2>

            <div style={{ overflowX: "auto" }}>
                <table border="1" cellPadding="10" width="100%">
                    <thead>
                        <tr>
                            <th>Document ID</th>
                            <th>Tender</th>
                            <th>Supplier</th>
                            <th>File Name</th>
                            <th>Uploaded At</th>
                            <th>Download</th>
                        </tr>
                    </thead>

                    <tbody>
                        {documents.map((doc) => {
                            const fileUrl = new URL(
                                doc.file_path,
                                api.defaults.baseURL
                            ).href;

                            return (
                                <tr key={doc.document_id}>
                                    <td>{doc.document_id}</td>
                                    <td>{doc.tender_title}</td>
                                    <td>{doc.supplier_name}</td>
                                    <td>{doc.file_name}</td>
                                    <td>{doc.uploaded_at}</td>
                                    <td>
                                        <a
                                            href={fileUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                        >
                                            View / Download
                                        </a>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AdminDashboard;