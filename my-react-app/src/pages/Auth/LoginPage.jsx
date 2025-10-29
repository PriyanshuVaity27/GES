import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Eye, EyeOff } from 'lucide-react'; // Assuming lucide-react is installed

const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // --- STATIC CREDENTIALS ---
  const ADMIN_USER = { username: 'admin', password: 'admin', role: 'admin' };
  const BASIC_USER = { username: 'user', password: 'user', role: 'user' };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const lowerUsername = username.toLowerCase();
    
    let userRole = null;

    if (lowerUsername === ADMIN_USER.username && password === ADMIN_USER.password) {
      userRole = 'admin';
    } else if (lowerUsername === BASIC_USER.username && password === BASIC_USER.password) {
      userRole = 'user';
    } else {
      setError('Invalid username or password.');
      return;
    }

    // 1. Set the mock role in local storage (CRITICAL STEP)
    localStorage.setItem('userRole', userRole);

    // 2. Navigate away (ProtectedRoute will handle the final redirect)
    navigate('/dashboard'); 
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md mx-auto text-center">
      
      {/* Top Icon/Logo (Placeholder) */}
      <div className="w-20 h-20 mx-auto bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mb-6">
        <User className="w-10 h-10 text-white" />
      </div>

      <h2 className="text-3xl font-bold text-gray-800 mb-2 font-sans">Welcome to BuilderCRM</h2>
      <p className="text-gray-500 mb-8 font-sans">Your Construction Management Hub</p>

      <form onSubmit={handleSubmit} className="space-y-5 text-left">
        
        {/* Username Field */}
        <div>
          <label htmlFor="username" className="block text-gray-700 text-sm font-semibold mb-2 font-sans">Username</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            required
            className="shadow-sm border border-gray-300 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:ring-2 focus:ring-green-500"
          />
        </div>

        {/* Password Field */}
        <div className="relative">
          <label htmlFor="password" className="block text-gray-700 text-sm font-semibold mb-2 font-sans">Password</label>
          <input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            className="shadow-sm border border-gray-300 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:ring-2 focus:ring-green-500 pr-10"
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-3 pt-8 flex items-center text-gray-500 hover:text-gray-700">
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        
        {/* Error Message */}
        {error && <p className="text-red-500 text-sm font-medium text-center">{error}</p>}

        {/* Sign In Button */}
        <button
          className="w-full bg-gradient-to-br from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg font-sans"
          type="submit"
        >
          Sign In
        </button>
      </form>

      {/* User Guide for static credentials */}
      <div className="mt-6 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-xs font-semibold text-gray-600 mb-1">Static Credentials:</p>
          <p className="text-xs text-left text-gray-500">Admin: `admin` / `admin`</p>
          <p className="text-xs text-left text-gray-500">User: `user` / `user`</p>
      </div>

    </div>
  );
};

export default LoginPage;