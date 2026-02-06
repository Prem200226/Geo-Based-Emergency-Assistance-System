import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function LoginModal({ show, onClose }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    if (!show) return null;

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await authAPI.login({ email, password });
            
            console.log('Login response:', response.data);
            
            login({
                userId: response.data.userId,
                name: response.data.fullName,
                email: response.data.email,
                Role: response.data.role,
                Token: response.data.token
            });

            onClose();
            console.log('Navigating to:', response.data.redirectTo);
            navigate(response.data.redirectTo || "/");
        } catch {
            setError("Invalid email or password");
        }
    };

    return (
        <div
            className="d-flex align-items-center justify-content-center"
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                background: "rgba(0,0,0,0.6)",
                zIndex: 1050
            }}
        >
            <div className="card shadow-lg" style={{ width: "450px", padding: "30px" }}>
                <div className="card-body">
                    <h3 className="text-center mb-4">Login</h3>

                    {error && <p className="text-danger text-center">{error}</p>}

                    <form onSubmit={handleLogin}>
                        <div className="mb-3">
                            <label className="form-label">Email</label>
                            <input
                                type="email"
                                className="form-control form-control-lg"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="mb-4">
                            <label className="form-label">Password</label>
                            <input
                                type="password"
                                className="form-control form-control-lg"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button className="btn btn-primary btn-lg w-100">
                            Login
                        </button>
                    </form>

                    <hr />

                    <p className="text-center mb-2">
                        Don’t have an account?
                    </p>

                    <div className="d-grid">
                        <a href="/register" className="btn btn-outline-secondary btn-lg">
                            Create Account
                        </a>
                    </div>

                    <div className="text-center mt-3">
                        <button className="btn btn-link text-danger" onClick={onClose}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
