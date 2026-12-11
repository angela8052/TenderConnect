import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post("api/login.php", {
                email,
                password
            });

            if (!response.data.user) {
                setError("Invalid login response.");
                return;
            }

            localStorage.setItem(
                "user",
                JSON.stringify(response.data.user)
            );

            if (response.data.token) {
                localStorage.setItem("token", response.data.token);
            }

            if (response.data.user.role === "admin") {
                navigate("/admin-dashboard");
            } else if (response.data.user.role === "organisation") {
                navigate("/organisation-dashboard");
            } else if (response.data.user.role === "supplier") {
                navigate("/supplier-dashboard");
            } else {
                setError("Unknown account role.");
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please check your email and password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <form
                className="auth-card"
                onSubmit={handleLogin}
                style={{
                    width: "100%",
                    maxWidth: "430px",
                    boxSizing: "border-box",
                    padding: "25px",
                    margin: "20px auto",
                    overflow: "hidden"
                }}
            >
                <h1
                    style={{
                        textAlign: "center",
                        fontSize: "28px",
                        lineHeight: "1.3",
                        marginBottom: "10px"
                    }}
                >
                    Welcome Back
                </h1>

                <p style={{ textAlign: "center" }}>
                    Sign in to TenderConnect
                </p>

                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    style={{
                        width: "100%",
                        boxSizing: "border-box"
                    }}
                />

                {/* PASSWORD FIELD */}
                <div
                    style={{
                        position: "relative",
                        width: "100%",
                        marginBottom: "15px"
                    }}
                >
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={
                            showPassword ? "Hide password" : "Show password"
                        }
                        style={{
                            position: "absolute",
                            left: "8px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            width: "38px",
                            height: "38px",
                            padding: "0",
                            margin: "0",
                            border: "none",
                            background: "transparent",
                            color: "#333333",
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            zIndex: 5
                        }}
                    >
                        {showPassword ? (
                            /* OPEN EYE: PASSWORD VISIBLE */
                            <svg
                                width="23"
                                height="23"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#333333"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        ) : (
                            /* CLOSED EYE: PASSWORD HIDDEN */
                            <svg
                                width="23"
                                height="23"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="#333333"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M3 3l18 18" />
                                <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                                <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 5 9 7a9 9 0 01-2.1 3.1" />
                                <path d="M6.2 6.2C3.9 7.6 2 10 2 12c0 2 4 7 10 7 1 0 2-.2 2.9-.6" />
                            </svg>
                        )}
                    </button>

                    <input
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            boxSizing: "border-box",
                            padding: "13px 12px 13px 55px",
                            margin: "0",
                            height: "48px"
                        }}
                    />
                </div>

                {error && (
                    <p
                        style={{
                            color: "red",
                            textAlign: "center",
                            overflowWrap: "break-word"
                        }}
                    >
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        display: "block",
                        padding: "13px",
                        boxSizing: "border-box"
                    }}
                >
                    {loading ? "Logging in..." : "Login"}
                </button>

                <button
                    type="button"
                    onClick={() => navigate("/forgot-password")}
                    style={{
                        width: "100%",
                        display: "block",
                        marginTop: "12px",
                        padding: "10px",
                        boxSizing: "border-box"
                    }}
                >
                    Forgot Password?
                </button>

                <p style={{ textAlign: "center", marginTop: "15px" }}>
                    Don't have an account?{" "}
                    <a href="/register">Register here</a>
                </p>

            </form>
        </div>
    );
}

export default Login;