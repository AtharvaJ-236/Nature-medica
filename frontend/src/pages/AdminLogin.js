import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Admin.css"; 

function AdminLogin() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!form.email || !form.password) {
      setError("Please enter email and password");
      return;
    }

    try {
      const res = await axios.post(
        "http://localhost:5000/api/admin/login",
        form
      );

      // Assuming login successful
      localStorage.setItem("adminAuth", form.password); // you might want to save token instead
      navigate("/admin-dashboard");
    } catch (err) {
      console.error(err);
      setError("Invalid admin credentials");
    }
  };

  return (
    <div className="admin-container">
      <h2>Admin Login</h2>
      <form className="admin-form" onSubmit={handleLogin}>
        <div className="input-container">
          <input
            type="email"
            placeholder="Admin Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div className="password-container">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Admin Password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>

        <button type="submit">Login</button>

        {error && <p>{error}</p>}
      </form>
    </div>
  );
}

export default AdminLogin;