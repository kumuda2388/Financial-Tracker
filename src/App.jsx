import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
//to import different components
import Login from "./components/Login";
import ResetPassword from "./components/ResetPassword";
import Signup from "./components/SignUp";
import Dashboard from "./components/Dashboard";
import EditForm from "./components/EditForm"; 
import AddForm from "./components/AddForm";
import "@fortawesome/fontawesome-free/css/all.min.css";

function App() {
  const [userLoggedIn, setUserLoggedIn] = useState(() => !!localStorage.getItem("jwtToken"));
  //to make sure state is not set to false everytime app is reloaded
  const [errors, setErrors] = useState({});

  // Check if a valid JWT token exists in localStorage on initial load
  useEffect(() => {
    const token = localStorage.getItem("jwtToken");
    setUserLoggedIn(!!token); // Set user login status based on token presence
  }, []);

  // Handle logout logic
  const handleLogout = () => {
    localStorage.removeItem("jwtToken");
    setUserLoggedIn(false);
  };

  return (
    <Router>
      <div className="app-container">
        <Routes>
          {/* Default route */}
          <Route path="/" element={userLoggedIn ? <Navigate to="/dashboard" /> : <Navigate to="/login" />}/>
          {/* Explicit dashboard route */}
          <Route path="/dashboard" element={userLoggedIn ? <Dashboard onLogout={handleLogout} /> : <Navigate to="/login" />}/>
          {/* EditForm route */}
          <Route path="/edit" element={userLoggedIn ? <EditForm /> : <Navigate to="/login" />} />
           {/* AddForm route */}
          <Route path="/add" element={userLoggedIn ? <AddForm /> : <Navigate to="/login" />} />
           {/* Login route */}
          <Route path="/login" element={<Login errors={errors} onLoginSuccess={() => setUserLoggedIn(true)} />} />
             {/* Signup route */}
          <Route path="/signup" element={<Signup errors={errors} />} />
           {/* Reset-Password route */}
          <Route path="/reset-password" element={<ResetPassword errors={errors} />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
