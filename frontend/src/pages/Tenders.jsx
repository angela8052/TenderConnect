import { useEffect, useState } from "react";
import api from "../services/api";
import { Search, CalendarDays, BriefcaseBusiness } from "lucide-react";

function Tenders() {

    const [tenders, setTenders] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [category, setCategory] = useState("");

    useEffect(() => {

        const fetchTenders = async () => {

            setLoading(true);

            try {
                const response = await api.get(
                    `index.php?route=tenders&search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`
                );

                setTenders(
                    Array.isArray(response.data) ? response.data : []
                );

            } catch (error) {
                console.error("Failed to load tenders:", error);
                setTenders([]);
            } finally {
                setLoading(false);
            }
        };

        fetchTenders();

    }, [search, category]);

    return (

        <div className="page">

            <h1>Explore Tenders</h1>

            <p>Discover new procurement opportunities.</p>

            <div className="search-box">

                <Search />

                <input
                    placeholder="Search tenders, categories or references..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

            </div>

            <div className="filter-box">

                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value="">All Categories</option>
                    <option value="ICT Equipment">ICT Equipment</option>
                    <option value=" Office Furniture">office Furniture</option>
                    <option value="Laboratory Equipments">Laboratory Equipments</option>
                </select>

            </div>

            {loading && <p>Loading tenders...</p>}

            <div className="tender-grid">

                {tenders.map((tender) => (

                    <div className="tender-card" key={tender.id}>

                        <span className="status">OPEN</span>

                        <h3>
    <button onClick={() =>
        window.location.href = `/tender/${tender.id}`
    }>
        {tender.title}
    </button>
</h3>

                        <p>{tender.description}</p>

                        <p>
                            <BriefcaseBusiness size={16} />
                            {" "}{tender.category}
                        </p>

                        <p>
                            <CalendarDays size={16} />
                            {" "}Deadline: {tender.deadline}
                        </p>

                        <p>Reference: {tender.reference_no}</p>

                        <button onClick={() =>
                            window.location.href = `/apply/${tender.id}`
                        }>
                            Apply for Tender
                        </button>

                    </div>

                ))}

            </div>

            {!loading && tenders.length === 0 &&
                <p>No matching tenders found.</p>
            }

        </div>
    );
}

export default Tenders;