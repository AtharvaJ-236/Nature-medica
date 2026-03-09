import React, { useState } from "react";
import axios from "axios";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import "./Register-Login.css";

function Auth() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [popup, setPopup] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const err = {};

    if (activeTab === "register") {
      if (!form.name.trim() || /\d/.test(form.name)) {
        err.name = "Name should contain only letters";
      }
    }

    if (!form.email.includes("@")) {
      err.email = "Invalid email format";
    }

    if (form.password.length < 6 || form.password.length > 12) {
      err.password = "Password must be 6–12 characters";
    }

    return err;
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({});
    setPopup("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (Object.keys(err).length) {
      setErrors(err);
      return;
    }

    // ---------------- REGISTER ----------------
    if (activeTab === "register") {
      try {
        console.log("Sending form:", form);

        const res = await axios.post(
          "http://localhost:5000/api/register",
          {
            name: form.name,
            email: form.email,
            password: form.password
          }
        );

        setPopup(res.data.message);
        setActiveTab("login");
        setForm({ name: "", email: "", password: "" });

      } catch (error) {
        console.log("REGISTER ERROR:", error.response?.data);

        if (error.response?.status === 409) {
          setPopup("Email already exists. Please login.");
        } else {
          setPopup(error.response?.data?.message || "Registration failed.");
        }
      }
    }

    // ---------------- LOGIN ----------------
    if (activeTab === "login") {
      try {
        const res = await axios.post(
          "http://localhost:5000/api/login",
          form
        );

        if (res.data.message === "Login successful") {
          localStorage.setItem("user", JSON.stringify(res.data.user));
          navigate("/home", { replace: true });
        }
      } catch {
        setPopup("Invalid email or password");
      }
    }
  };

  return (
    <div className="auth-container">
      <img src="/Logo.jpg" alt="Logo" className="logo" />

      <h1 className="welcom-heading">
        Welcome to <span className="highlight">NatureMedica</span>
      </h1>

      <div className="tab-box">
        <div className="tabs">
          <span
            className={activeTab === "login" ? "active" : ""}
            onClick={() => setActiveTab("login")}
          >
            Login
          </span>
          <span
            className={activeTab === "register" ? "active" : ""}
            onClick={() => setActiveTab("register")}
          >
            Register
          </span>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {activeTab === "register" && (
            <>
              <div className="input-container">
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={handleChange}
                />
              </div>
              {errors.name && <p className="error">{errors.name}</p>}
            </>
          )}

          <div className="input-container">
            <input
              type="email"
              name="email"
              placeholder="Enter your email"
              value={form.email}
              onChange={handleChange}
            />
          </div>
          {errors.email && <p className="error">{errors.email}</p>}

          <div className="password-container">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
            />
            <span className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </span>
          </div>
          {errors.password && <p className="error">{errors.password}</p>}

          <button type="submit">
            {activeTab === "login" ? "Log In" : "Sign Up"}
          </button>

          {/* ===== Admin Login Link ===== */}
          {activeTab === "login" && (
            <span
              className="admin-login-link"
              style={{ display: "block", marginTop: "10px", cursor: "pointer", color: "#007bff" }}
              onClick={() => window.location.href = "/admin-login"}
            >
              Login as Admin
            </span>
          )}
        </form>
      </div>

      {popup && <p className="popup">{popup}</p>}
    </div>
  );
}

export default Auth;