import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import api from "../services/api";

function Register() {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const selectedRole = searchParams.get("role");
    const role =
        selectedRole === "organisation" ? "organisation" : "supplier";

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        company_name: "",
        phone: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        if (form.password.length < 8) {
            setMessage("Password must contain at least 8 characters.");
            return;
        }

        if (form.password !== form.confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        setLoading(true);

        try {
            const { confirmPassword, ...registrationData } = form;

            const response = await api.post("api/register.php", {
                ...registrationData,
                role
            });

            setMessage(response.data.message);

            if (response.data.success) {
                setTimeout(() => navigate("/login"), 1500);
            }
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const passwordField = (name, placeholder, visible, toggle) => (
        <div
            style={{
                position: "relative",
                width: "100%",
                marginBottom: "15px"
            }}
        >
            <button
                type="button"
                onClick={toggle}
                aria-label={visible ? "Hide password" : "Show password"}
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
                {visible ? (
                    // OPEN EYE: PASSWORD IS VISIBLE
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
                    // CLOSED EYE: PASSWORD IS HIDDEN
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
                type={visible ? "text" : "password"}
                name={name}
                placeholder={placeholder}
                value={form[name]}
                onChange={handleChange}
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
    );

    return (
        <div className="auth-container">
            <form
                onSubmit={handleSubmit}
                className="auth-card"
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
                        fontSize: "clamp(21px, 5vw, 28px)",
                        lineHeight: "1.3",
                        whiteSpace: "normal",
                        overflowWrap: "break-word",
                        marginBottom: "10px"
                    }}
                >
                    {role === "organisation"
                        ? "Organisation Registration"
                        : "Supplier Registration"}
                </h1>

                <p style={{ textAlign: "center" }}>
                    {role === "organisation"
                        ? "Create your buyer account"
                        : "Create your supplier account"}
                </p>

                <input
                    name="name"
                    type="text"
                    placeholder="Full Name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    style={{
                        width: "100%",
                        boxSizing: "border-box"
                    }}
                />

                <input
                    name="company_name"
                    type="text"
                    placeholder="Company Name"
                    value={form.company_name}
                    onChange={handleChange}
                    required={role === "organisation"}
                    style={{
                        width: "100%",
                        boxSizing: "border-box"
                    }}
                />

                <input
                    name="email"
                    type="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={handleChange}
                    required
                    style={{
                        width: "100%",
                        boxSizing: "border-box"
                    }}
                />

                <input
                    name="phone"
                    type="tel"
                    placeholder="Phone Number"
                    value={form.phone}
                    onChange={handleChange}
                    required
                    style={{
                        width: "100%",
                        boxSizing: "border-box"
                    }}
                />

                {passwordField(
                    "password",
                    "Create Password",
                    showPassword,
                    () => setShowPassword(!showPassword)
                )}

                {passwordField(
                    "confirmPassword",
                    "Confirm Password",
                    showConfirmPassword,
                    () => setShowConfirmPassword(!showConfirmPassword)
                )}

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        width: "100%",
                        display: "block",
                        marginTop: "10px",
                        padding: "13px",
                        boxSizing: "border-box"
                    }}
                >
                    {loading ? "Registering..." : "Create Account"}
                </button>

                {message && (
                    <p
                        style={{
                            textAlign: "center",
                            overflowWrap: "break-word"
                        }}
                    >
                        {message}
                    </p>
                )}

                <p style={{ textAlign: "center", marginTop: "15px" }}>
                    Already have an account?{" "}
                    <a href="/login">Login here</a>
                </p>
            </form>
        </div>
    );
}

export default Register;