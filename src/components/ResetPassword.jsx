import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate

const ResetPassword = () => {
  const navigate = useNavigate(); // Initialize navigate function

  const [formData, setFormData] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
  });

  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState({
    email: '',
    currentPassword: '',
    newPassword: '',
  });

  // Handle form input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Validate form data
  const validateForm = () => {
    let errors = {};
    let isValid = true;

    // Validate email
    if (!formData.email.trim()) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Invalid email format';
      isValid = false;
    }

    // Validate current password
    if (!formData.currentPassword.trim()) {
      errors.currentPassword = 'Current password is required';
      isValid = false;
    } else if (formData.currentPassword.length < 6) {
      errors.currentPassword = 'Current password must be at least 6 characters';
      isValid = false;
    }

    // Validate new password
    if (!formData.newPassword.trim()) {
      errors.newPassword = 'New password is required';
      isValid = false;
    } else if (formData.newPassword.length < 6) {
      errors.newPassword = 'New password must be at least 6 characters';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  };

  // Reset password submit handler
  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      try {
        const response = await fetch('http://localhost:51405/reset-password', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (response.ok) {
          setMessage('Password reset successful! Please log in again.');
          localStorage.removeItem('jwtToken');
          alert('Password reset successful! Please log in again.');
          navigate('/login'); //Navigate to login page
        } else {
          setMessage(data.error || 'Password reset failed!');
        }
      } catch (error) {
        console.error('Error:', error);
        setMessage('Something went wrong!');
      }
    }
  };

  return (
    <form onSubmit={handleResetPasswordSubmit}>
      <h2>Reset Password</h2>

      {/* Email Field */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <i className="fas fa-envelope" style={{ marginRight: '10px' }}></i> 
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={formData.email}
          onChange={handleChange}
          style={{ flex: 1 }}
        />
        {formErrors.email && <p className="error" style={{ color: 'red' }}>{formErrors.email}</p>}
      </div>

      {/* Current Password Field */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <i className="fas fa-lock" style={{ marginRight: '10px' }}></i> 
        <input
          type="password"
          name="currentPassword"
          placeholder="Current Password"
          value={formData.currentPassword}
          onChange={handleChange}
          style={{ flex: 1 }} 
        />
        {formErrors.currentPassword && <p className="error" style={{ color: 'red' }}>{formErrors.currentPassword}</p>}
      </div>

      {/* New Password Field */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
        <i className="fas fa-lock" style={{ marginRight: '10px' }}></i> 
        <input
          type="password"
          name="newPassword"
          placeholder="New Password"
          value={formData.newPassword}
          onChange={handleChange}
          style={{ flex: 1 }} 
        />
        {formErrors.newPassword && <p className="error" style={{ color: 'red' }}>{formErrors.newPassword}</p>}
      </div>

      {/* Reset Password Button */}
      <button type="submit">
        <i className="fas fa-sync-alt" style={{ marginRight: '10px' }}></i> 
        Reset Password
      </button>

      {message && <p>{message}</p>}

      <p>
        Back to{' '}
        <button type="button" onClick={() => navigate('/login')}> {/* Navigate to login */}
          <i className="fas fa-sign-in-alt"></i> 
          Login
        </button>
      </p>
    </form>
  );
};

export default ResetPassword;
