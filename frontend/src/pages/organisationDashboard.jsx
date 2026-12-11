import { useEffect, useState, useRef } from "react";
import api from "../services/api";
import Chart from "chart.js/auto";

function OrganisationDashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const [tenders, setTenders] = useState([]);
    const [bids, setBids] = useState([]);
    const [message, setMessage] = useState("");

    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    const [form, setForm] = useState({
        title: "",
        reference_no: "",
        description: "",
        category: "",
        budget: "",
        deadline: ""
    });

    // Load organisation tenders
    const loadTenders = async () => {
        if (!user?.id) return;

        try {
            const response = await api.get(
                `api/get_organisation_tenders.php?user_id=${user.id}`
            );

            if (response.data.success) {
                setTenders(response.data.tenders || []);
            }
        } catch (error) {
            console.error(error);
            setMessage("Failed to load tenders.");
        }
    };

    // Load supplier bids
    const loadBids = async () => {
        if (!user?.id) return;

        try {
            const response = await api.get(
                `api/get_organisation_bids.php?user_id=${user.id}`
            );

            if (response.data.success) {
                setBids(response.data.bids || []);
            }
        } catch (error) {
            console.error(error);
            setMessage("Failed to load supplier bids.");
        }
    };

    useEffect(() => {
        loadTenders();
        loadBids();
    }, []);

    // Bid statistics
    const pendingBids = bids.filter(
        b => b.status?.toLowerCase() === "pending"
    ).length;

    const acceptedBids = bids.filter(
        b => b.status?.toLowerCase() === "accepted"
    ).length;

    const rejectedBids = bids.filter(
        b => b.status?.toLowerCase() === "rejected"
    ).length;

    // Create bid analytics chart
    useEffect(() => {
        if (!chartRef.current) return;

        if (chartInstance.current) {
            chartInstance.current.destroy();
        }

        chartInstance.current = new Chart(chartRef.current, {
            type: "bar",
            data: {
                labels: ["Pending", "Accepted", "Rejected"],
                datasets: [{
                    label: "Number of Bids",
                    data: [
                        pendingBids,
                        acceptedBids,
                        rejectedBids
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: "bottom"
                    },
                    title: {
                        display: true,
                        text: "Supplier Bid Statistics"
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            precision: 0
                        }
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
    }, [pendingBids, acceptedBids, rejectedBids]);

    // Update bid status
    const updateBidStatus = async (bidId, status) => {
        try {
            const response = await api.post(
                "api/update_bid_status.php",
                {
                    bid_id: bidId,
                    status: status,
                    organisation_id: user.id
                }
            );

            setMessage(response.data.message);

            if (response.data.success) {
                loadBids();
            }
        } catch (error) {
            console.error(error);
            setMessage(
                error.response?.data?.message ||
                "Failed to update bid status."
            );
        }
    };

    // Handle tender form
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    // Publish tender
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("Publishing tender...");

        try {
            const response = await api.post(
                "api/create_tender.php",
                {
                    ...form,
                    created_by: user.id
                }
            );

            setMessage(response.data.message);

            if (response.data.success) {
                setForm({
                    title: "",
                    reference_no: "",
                    description: "",
                    category: "",
                    budget: "",
                    deadline: ""
                });

                loadTenders();
            }
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Failed to publish tender."
            );
        }
    };

    if (!user || user.role !== "organisation") {
        return <h2>Please log in with an organisation account.</h2>;
    }

    return (
        <div style={{
            padding: "30px",
            maxWidth: "1100px",
            margin: "auto"
        }}>

            <h1>Organisation Dashboard</h1>

            <h3>Welcome, {user.name}</h3>
            <p>{user.company_name}</p>

            {message && (
                <p style={{ color: "green" }}>{message}</p>
            )}

            <hr />

            <h2>Organisation Overview</h2>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "15px"
            }}>

                {[
                    ["Published Tenders", tenders.length],
                    ["Bids Received", bids.length],
                    ["Pending Bids", pendingBids],
                    ["Accepted Bids", acceptedBids],
                    ["Rejected Bids", rejectedBids]
                ].map(([label, value]) => (
                    <div key={label} style={{
                        padding: "20px",
                        border: "1px solid #ddd",
                        borderRadius: "10px",
                        textAlign: "center",
                        background: "#f8fafc"
                    }}>
                        <h3>{label}</h3>
                        <h2>{value}</h2>
                    </div>
                ))}
            </div>

            <hr />

            <h2>Bid Analytics</h2>

            <div style={{
                height: "350px",
                maxWidth: "650px",
                padding: "15px",
                border: "1px solid #ddd",
                borderRadius: "10px"
            }}>
                <canvas ref={chartRef}></canvas>
            </div>

            <hr />

            <h2>Publish New Tender</h2>

            <form onSubmit={handleSubmit} style={{
                display: "grid",
                gap: "12px",
                maxWidth: "600px"
            }}>

                <input
                    name="title"
                    placeholder="Tender title"
                    value={form.title}
                    onChange={handleChange}
                    required
                />

                <input
                    name="reference_no"
                    placeholder="Tender reference number"
                    value={form.reference_no}
                    onChange={handleChange}
                    required
                />

                <textarea
                    name="description"
                    placeholder="Tender description"
                    value={form.description}
                    onChange={handleChange}
                    required
                />

                <input
                    name="category"
                    placeholder="Category"
                    value={form.category}
                    onChange={handleChange}
                    required
                />

                <input
                    name="budget"
                    type="number"
                    min="1"
                    placeholder="Estimated budget (KSh)"
                    value={form.budget}
                    onChange={handleChange}
                    required
                />

                <label>Tender deadline</label>

                <input
                    name="deadline"
                    type="date"
                    value={form.deadline}
                    onChange={handleChange}
                    required
                />

                <button type="submit">
                    Publish Tender
                </button>

            </form>

            <hr />

            <h2>My Published Tenders</h2>

            {tenders.length === 0 ? (
                <p>You have not published any tenders yet.</p>
            ) : (
                <div style={{ overflowX: "auto" }}>
                    <table border="1" cellPadding="10" width="100%">
                        <thead>
                            <tr>
                                <th>Reference</th>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Budget (KSh)</th>
                                <th>Deadline</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {tenders.map(tender => (
                                <tr key={tender.id}>
                                    <td>{tender.reference_no}</td>
                                    <td>{tender.title}</td>
                                    <td>{tender.category}</td>
                                    <td>
                                        {Number(tender.budget).toLocaleString()}
                                    </td>
                                    <td>{tender.deadline}</td>
                                    <td>{tender.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <hr />

            <h2>Supplier Bids Received</h2>

            {bids.length === 0 ? (
                <p>No supplier bids received yet.</p>
            ) : (
                <div style={{ overflowX: "auto" }}>
                    <table border="1" cellPadding="10" width="100%">
                        <thead>
                            <tr>
                                <th>Bid ID</th>
                                <th>Tender</th>
                                <th>Supplier</th>
                                <th>Company</th>
                                <th>Quotation (KSh)</th>
                                <th>Status</th>
                                <th>Submitted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {bids.map(bid => (
                                <tr key={bid.bid_id}>
                                    <td>{bid.bid_id}</td>
                                    <td>{bid.tender_title}</td>
                                    <td>{bid.supplier_name}</td>
                                    <td>{bid.company_name}</td>
                                    <td>
                                        {Number(bid.quotation).toLocaleString()}
                                    </td>
                                    <td>{bid.status}</td>
                                    <td>{bid.submitted_at}</td>
                                    <td>
                                        {bid.status?.toLowerCase() === "pending" ? (
                                            <>
                                                <button
                                                    onClick={() =>
                                                        updateBidStatus(
                                                            bid.bid_id,
                                                            "accepted"
                                                        )
                                                    }
                                                >
                                                    Accept
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        updateBidStatus(
                                                            bid.bid_id,
                                                            "rejected"
                                                        )
                                                    }
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        ) : (
                                            <span>Reviewed</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

        </div>
    );
}

export default OrganisationDashboard;