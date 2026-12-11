import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../services/api";

function TenderDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const [tender, setTender] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchTender = async () => {

            try {
                const response = await api.get(
                    `index.php?route=tender&id=${id}`
                );

                if (response.data && response.data.id) {
                    setTender(response.data);
                } else {
                    setError("Tender not found.");
                }

            } catch (err) {
                console.error(err);
                setError("Failed to load tender details.");
            } finally {
                setLoading(false);
            }
        };

        fetchTender();

    }, [id]);

    if (loading) {
        return <div className="page"><p>Loading tender details...</p></div>;
    }

    if (error) {
        return <div className="page"><p>{error}</p></div>;
    }

    return (

        <div className="page">

            <button onClick={() => navigate("/tenders")}>
                Back to Tenders
            </button>

            <h1>{tender.title}</h1>

            <span className="status">OPEN</span>

            <p><strong>Reference:</strong> {tender.reference_no}</p>

            <p><strong>Category:</strong> {tender.category}</p>

            <p><strong>Organisation:</strong> {tender.organisation}</p>

            <p><strong>Budget:</strong> KSh {tender.budget}</p>

            <p><strong>Deadline:</strong> {tender.deadline}</p>

            <h2>Tender Description and Requirements</h2>

            <p>{tender.description}</p>

            <button onClick={() => navigate(`/apply/${tender.id}`)}>
                Apply for Tender
            </button>

        </div>
    );
}

export default TenderDetails;