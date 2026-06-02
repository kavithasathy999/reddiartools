import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";   
import { FaEye, FaEyeSlash } from "react-icons/fa";
import logoImg from "/Reddiar Tools - LOGO.jpeg"; 
import './LoginPage.css';

const LoginPage = ({ onLoginSuccess }) => {
  const navigate = useNavigate();  

  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setCredentials((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);

    const targetUsername = 'reddiartools@gmail.com';
    const targetPassword = 'reddiartools@2026';

    setTimeout(() => {
      if (credentials.username === targetUsername && credentials.password === targetPassword) {
        setError('');
        setIsLoading(false);

        onLoginSuccess();       
        navigate("/");          
      } else {
        setError('Invalid credentials. Please try again.');
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div id="premium-login-system-root">
      <div className="login-split-container">
        <div className="login-left-brand-panel">
          <div className="brand-visual-overlay"></div>
          <div className="brand-content-wrapper">
            <div className="login-logo-header-wrapper">
              <img 
                src={logoImg} 
                alt="Reddiar Tools Logo" 
                className="login-company-brand-logo" 
              />
            </div>
            <h1 className="brand-display-text">Built for Makers. <br /> Trusted by Industries.</h1>
            <p className="brand-display-subtext">Access your centralized enterprise management console.</p>
          </div>
        </div>
        <div className="login-right-form-panel">
          <div className="login-premium-card">
            <div className="login-top-accent-line"></div>
            <div className="login-header-block">
              <h2 className="login-main-title">Admin Login</h2>
              <p className="login-subtitle">Sign in to manage your premium workspace</p>
            </div>
            <form onSubmit={handleSubmit} className="login-form-element">
              <div className="login-field-group">
                <div className="login-input-wrapper">
                  <label htmlFor="username">Email Address</label>
                  <input
                    id="username"
                    name="username"
                    type="email"
                    autoComplete="email"
                    required
                    value={credentials.username}
                    onChange={handleChange}
                    placeholder="admin@example.com"
                  />
                </div>
                <div className="login-input-wrapper">
                  <label htmlFor="password">Password</label>
                  <div className="password-input-container">
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={credentials.password}
                      onChange={handleChange}
                      placeholder="••••••••••••"
                    />
                    <span
                      className="password-toggle-icon"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <FaEye /> : <FaEyeSlash />}
                    </span>
                  </div>
                </div>
              </div>
              {error && (
                <div className="login-error-alert" role="alert">
                  <span className="login-alert-icon">⚠️</span>
                  <span className="login-alert-text">{error}</span>
                </div>
              )}
              <div className="login-action-container">
                <button type="submit" disabled={isLoading} className="login-submit-btn">
                  {isLoading ? (
                    <div className="login-loading-spinner" />
                  ) : (
                    'Sign In'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;