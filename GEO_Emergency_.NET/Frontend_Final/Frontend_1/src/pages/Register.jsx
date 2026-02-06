import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: ""
  });
  const [otp, setOtp] = useState("");
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [canResend, setCanResend] = useState(true);
  const [countdown, setCountdown] = useState(0);
  const navigate = useNavigate();

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateEmail = (email) => {
    return emailRegex.test(email);
  };

  const sendOtp = async () => {
    if (!validateEmail(form.email)) {
      alert("Please enter a valid email address");
      return;
    }

    setLoading(true);
    try {
      await authAPI.sendOtp({ email: form.email });
      setShowOtpScreen(true);
      startCountdown();
      alert("OTP sent to your email!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) {
      alert("Please enter a 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      await authAPI.verifyOtp({ email: form.email, otp });
      setIsEmailVerified(true);
      alert("Email verified successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    if (!canResend) return;
    await sendOtp();
  };

  const startCountdown = () => {
    setCanResend(false);
    setCountdown(60);
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateEmail(form.email)) {
      alert("Please enter a valid email address");
      return;
    }

    if (!isEmailVerified) {
      alert("Please verify your email first");
      return;
    }

    try {
      const response = await authAPI.register(form);
      alert("Registration successful! Please login.");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data || "Registration failed");
    }
  };

  if (showOtpScreen && !isEmailVerified) {
    return (
      <div
        style={{
          minHeight: "calc(100vh - 70px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          background: "#f8f9fa",
          padding: "20px"
        }}
      >
        <div
          className="card shadow-lg p-4"
          style={{
            width: "100%",
            maxWidth: "450px",
            borderRadius: "12px"
          }}
        >
          <h2 className="text-center mb-4">Verify Email</h2>
          <p className="text-center mb-4">Enter the 6-digit OTP sent to {form.email}</p>

          <div className="mb-3">
            <input
              type="text"
              className="form-control form-control-lg text-center"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              style={{ letterSpacing: '0.5em', fontSize: '1.5rem' }}
            />
          </div>

          <button 
            onClick={verifyOtp} 
            className="btn btn-primary btn-lg w-100 mb-3"
            disabled={loading || otp.length !== 6}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>

          <button 
            onClick={resendOtp} 
            className="btn btn-outline-secondary w-100"
            disabled={!canResend || loading}
          >
            {canResend ? "Resend OTP" : `Resend in ${countdown}s`}
          </button>

          <button 
            onClick={() => setShowOtpScreen(false)} 
            className="btn btn-link w-100 mt-2"
          >
            Back to Registration
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "calc(100vh - 70px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f8f9fa",
        padding: "20px"
      }}
    >
      <div
        className="card shadow-lg p-4"
        style={{
          width: "100%",
          maxWidth: "450px",
          borderRadius: "12px"
        }}
      >
        <h2 className="text-center mb-4">Create Account</h2>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input
              type="text"
              name="fullName"
              className="form-control form-control-lg"
              placeholder="Full Name"
              value={form.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <div className="input-group">
              <input
                type="email"
                name="email"
                className={`form-control form-control-lg ${
                  form.email && !validateEmail(form.email) ? 'is-invalid' : ''
                } ${
                  isEmailVerified ? 'is-valid' : ''
                }`}
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                required
                disabled={isEmailVerified}
              />
              {!isEmailVerified && (
                <button
                  type="button"
                  className="btn btn-outline-primary"
                  onClick={sendOtp}
                  disabled={!form.email || !validateEmail(form.email) || loading}
                >
                  {loading ? "Sending..." : "Send OTP"}
                </button>
              )}
              {isEmailVerified && (
                <span className="input-group-text bg-success text-white">
                  ✓ Verified
                </span>
              )}
            </div>
            {form.email && !validateEmail(form.email) && (
              <div className="invalid-feedback d-block">
                Please enter a valid email address
              </div>
            )}
          </div>

          <div className="mb-3">
            <input
              type="text"
              name="phoneNumber"
              className="form-control form-control-lg"
              placeholder="Phone Number"
              value={form.phoneNumber}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-4">
            <input
              type="password"
              name="password"
              className="form-control form-control-lg"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary btn-lg w-100"
            disabled={!isEmailVerified}
          >
            Register
          </button>
        </form>
      </div>
    </div>
  );
}
