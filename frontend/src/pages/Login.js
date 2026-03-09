import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FaEye, FaEyeSlash } from 'react-icons/fa';
import './Register-Login.css';

function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [popup, setPopup] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
    setPopup('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      const res = await axios.post('http://localhost:5000/api/login', form);

      // Use the response to show user details or store session
      if (res.status === 200 && res.data.message === 'Login successful') {
        setPopup(`Welcome back, ${res.data.user.name}!`);
        
        // Optionally store user info in localStorage
        localStorage.setItem('user', JSON.stringify(res.data.user));

        // Navigate to Home after a short delay
        setTimeout(() => {
          navigate('/Home');
        }, 1200);
      }
    } catch (err) {
      setError("Invalid email or password.");
    }
  };

  return (
    <div className="register-login-container">
      <img src="/Logo.jpg" alt="Logo" className="logo" />

      <form onSubmit={handleSubmit} className="register-login-box">
        <h2>Log In</h2>

        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />

        <div className="password-container">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
          />
          <span className="toggle-eye" onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>

        <button type="submit">Log In</button>

        <div className="Register_Forgot_Password">
          <span onClick={() => navigate('/Register')} style={{ cursor: "pointer" }}>Sign Up</span>
        </div>

        {error && <p className="error">{error}</p>}
        {popup && <p className="popup">{popup}</p>}
      </form>
    </div>
  );
}

export default Login;