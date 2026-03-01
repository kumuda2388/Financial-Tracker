import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; // Import useNavigate

const Login = ({ errors, onToggleForm, onLoginSuccess }) => {
  const navigate = useNavigate(); // Initialize navigate function

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [formErrors, setFormErrors] = useState({});
  const [message, setMessage] = useState("");

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Validate Form Inputs
  const validateForm = () => {
    let errors = {};
    let isValid = true;

    if (!formData.email.trim()) {
      errors.email = "Email is required";
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Invalid email format";
      isValid = false;
    }

    if (!formData.password.trim()) {
      errors.password = "Password is required";
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = "Password must be at least 6 characters";
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  // Handle form submission
  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      try {
        const response = await fetch("http://localhost:51405/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData),
        });

        const data = await response.json();
        if (response.ok) {
          setMessage("Login Successful!");
          localStorage.setItem("userLoggedIn", "true"); // Store login state
          localStorage.setItem("jwtToken", data.token);
          localStorage.setItem("userid",data.userId);
          onLoginSuccess(); // Notify parent component
          navigate("/dashboard"); // Redirect to Dashboard
        } else {
          setMessage(data.error || "Invalid email or password!");
        }
      } catch (error) {
        console.error("Error:", error);
        setMessage("Something went wrong!");
      }
    }
  };

  return (
    <form onSubmit={handleLoginSubmit}>
      <h1>Welcome to your finance tracking buddy, because every penny matters! 💰</h1>
      <h2>Already a user? Login to proceed</h2>

      <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
        <i className="fas fa-envelope" style={{ marginRight: "10px" }}></i>
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          style={{ flex: 1 }}
        />
        {formErrors.email && <p className="error">{formErrors.email}</p>}
      </div>

      <div style={{ display: "flex", alignItems: "center", marginBottom: "15px" }}>
        <i className="fas fa-lock" style={{ marginRight: "10px" }}></i>
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          style={{ flex: 1 }}
        />
        {formErrors.password && <p className="error">{formErrors.password}</p>}
      </div>

      <button type="submit">
        <i className="fas fa-sign-in-alt"></i> Login
      </button>

      {message && <p>{message}</p>}

      <p>
        Forgot your password?{" "}
        <button type="button" onClick={() => navigate("/reset-password")}>
          <i className="fas fa-sync-alt"></i> Reset Password
        </button>
      </p>

      <p>
        Don't have an account?{" "}
        <button type="button" onClick={() => navigate("/signup")}>
          <i className="fas fa-user-plus"></i> Sign Up
        </button>
      </p>
    </form>
  );
};

export default Login;
