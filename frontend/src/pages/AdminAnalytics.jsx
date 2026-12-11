import { useEffect, useRef } from "react";
import Chart from "chart.js/auto";

function AdminAnalytics({ users = [], tenders = [], bids = [] }) {
    const userRef = useRef(null);
    const tenderRef = useRef(null);
    const bidRef = useRef(null);

    useEffect(() => {
        const charts = [];

        const createChart = (ref, type, labels, values, title) => {
            if (!ref.current) return;

            const chart = new Chart(ref.current, {
                type,
                data: {
                    labels,
                    datasets: [{
                        label: title,
                        data: values,
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { position: "bottom" }
                    }
                }
            });

            charts.push(chart);
        };

        createChart(
            userRef,
            "doughnut",
            ["Suppliers", "Organisations", "Administrators"],
            [
                users.filter(u => u.role === "supplier").length,
                users.filter(u => u.role === "organisation").length,
                users.filter(u => u.role === "admin").length
            ],
            "Users"
        );

        createChart(
            tenderRef,
            "doughnut",
            ["Open", "Closed", "Other"],
            [
                tenders.filter(t => t.status?.toLowerCase() === "open").length,
                tenders.filter(t => t.status?.toLowerCase() === "closed").length,
                tenders.filter(t =>
                    !["open", "closed"].includes(t.status?.toLowerCase())
                ).length
            ],
            "Tenders"
        );

        createChart(
            bidRef,
            "bar",
            ["Pending", "Accepted", "Rejected"],
            [
                bids.filter(b => (b.bid_status || b.status)?.toLowerCase() === "pending").length,
                bids.filter(b => (b.bid_status || b.status)?.toLowerCase() === "accepted").length,
                bids.filter(b => (b.bid_status || b.status)?.toLowerCase() === "rejected").length
            ],
            "Bids"
        );

        return () => {
            charts.forEach(chart => chart.destroy());
        };
    }, [users, tenders, bids]);

    return (
        <div style={{ marginTop: "35px" }}>
            <h2>System Analytics</h2>

            <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: "25px"
            }}>
                <div style={{ height: "320px", padding: "15px" }}>
                    <h3>User Statistics</h3>
                    <canvas ref={userRef}></canvas>
                </div>

                <div style={{ height: "320px", padding: "15px" }}>
                    <h3>Tender Statistics</h3>
                    <canvas ref={tenderRef}></canvas>
                </div>

                <div style={{ height: "320px", padding: "15px" }}>
                    <h3>Bid Statistics</h3>
                    <canvas ref={bidRef}></canvas>
                </div>
            </div>
        </div>
    );
}

export default AdminAnalytics;