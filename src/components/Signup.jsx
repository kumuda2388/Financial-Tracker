import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Signup = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  // Use navigate hook for routing
  const navigate = useNavigate();

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Validate form inputs
  const validateForm = () => {
    let newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First Name is required';
    }
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last Name is required';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
    }
    if (!formData.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSignupSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      try {
        const response = await fetch('http://localhost:51405/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (response.ok) {
          setMessage('Signup Successful! You can now log in.');
          setFormData({ firstName: '', lastName: '', email: '', password: '' });
          setErrors({});
          setTimeout(() => {
            // Navigate to login page after 3 seconds
            navigate('/login');
          }, 3000);
        } else {
          setMessage(data.error || 'Signup Failed!');
        }
      } catch (error) {
        console.error('Error:', error);
        setMessage('Something went wrong!');
      }
    }
  };

  return (
    <form onSubmit={handleSignupSubmit}>
      <h2>Sign Up</h2>

      {message && <p className="message">{message}</p>}

      {/* First Name Input */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <i className="fas fa-user" style={{ marginRight: '10px' }}></i> {/* User icon */}
        <input
          type="text"
          name="firstName"
          placeholder="First Name"
          value={formData.firstName}
          onChange={handleChange}
          style={{ flex: 1 }}  // Added padding to avoid overlap with icon
        />
        {errors.firstName && <p className="error">{errors.firstName}</p>}
      </div>

      {/* Last Name Input */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <i className="fas fa-user" style={{ marginRight: '10px' }}></i> {/* User icon */}
        <input
          type="text"
          name="lastName"
          placeholder="Last Name"
          value={formData.lastName}
          onChange={handleChange}
          style={{ flex: 1 }} // Added padding to avoid overlap with icon
        />
        {errors.lastName && <p className="error">{errors.lastName}</p>}
      </div>

      {/* Email Input */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <i className="fas fa-envelope" style={{ marginRight: '10px' }}></i> {/* Envelope icon */}
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          style={{ flex: 1 }}  // Added padding to avoid overlap with icon
        />
        {errors.email && <p className="error">{errors.email}</p>}
      </div>

      {/* Password Input */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <i className="fas fa-lock" style={{ marginRight: '10px' }}></i> {/* Lock icon */}
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={formData.password}
          onChange={handleChange}
          style={{ flex: 1 }}  // Added padding to avoid overlap with icon
        />
        {errors.password && <p className="error">{errors.password}</p>}
      </div>

      {/* Submit Button */}
      <button type="submit">
        <i className="fas fa-sign-in-alt"></i> {/* Sign-in icon */}
        Sign Up
      </button>

      {/* Redirect to Login */}
      <p>
        Already have an account?{' '}
        <button type="button" onClick={() => navigate('/login')}>
          Login
        </button>
      </p>
    </form>
  );
};

export default Signup;
