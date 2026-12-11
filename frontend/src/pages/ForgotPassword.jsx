import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function ForgotPassword() {

    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");
        setLoading(true);

        try {
            const response = await api.post(
                "api/forgot_password.php",
                { email }
            );

            setMessage(response.data.message);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to process your request. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            <form
                className="auth-card"
                onSubmit={handleSubmit}
            >

                <h1>Forgot Password?</h1>

                <p>
                    Enter your registered email address
                    to request a password reset.
                </p>

                <input
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? "Sending..." : "Reset Password"}
                </button>

                {message && <p>{message}</p>}

                {error && <p>{error}</p>}

                <button
                    type="button"
                    onClick={() => navigate("/login")}
                >
                    Back to Login
                </button>

            </form>

        </div>
    );
}

export default ForgotPassword;