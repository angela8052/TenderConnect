import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Logout() {

    const navigate = useNavigate();

    const handleLogout = async () => {

        try {

            await api.post("index.php?route=logout");

        } catch (error) {

            console.error("Logout request failed", error);

        } finally {

            localStorage.removeItem("token");
            localStorage.removeItem("user");

            navigate("/login");

        }

    };

return (
    <button
        onClick={handleLogout}
        style={{
            background: "transparent",
            border: "none",
            color: "#12345a",
            fontSize: "16px",
            cursor: "pointer",
            padding: "0",
            fontWeight: "bold"
        }}
    >
        🚪 Logout
    </button>
);
}
export default Logout;