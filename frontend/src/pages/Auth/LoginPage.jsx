import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Eye, EyeOff } from 'lucide-react';

// Define your backend API URL
const API_BASE_URL = 'http://localhost:5000/api/auth'; // Adjust if your backend runs elsewhere

const LoginPage = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false); // Add loading state

  const handleSubmit = async (e) => { // Make the handler async
    e.preventDefault();
    setError('');
    setIsLoading(true); // Start loading

    try {
      // --- Call the Backend API ---
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }), // Send username and password
      });

      const data = await response.json(); // Get the response body

      if (!response.ok) {
        // Handle login errors from the backend (e.g., 401 Unauthorized)
        throw new Error(data.message || 'Login failed. Please check your credentials.');
      }

      // --- Login Successful ---
      // 1. Store token and role from the backend response
      localStorage.setItem('userToken', data.token); // Store the JWT
      localStorage.setItem('userRole', data.role);   // Store the role ('admin' or 'employee')
      // You might also store username, _id, boss_id if needed elsewhere
      // localStorage.setItem('userId', data._id);
      // localStorage.setItem('username', data.username);

      // 2. Navigate to the dashboard
      navigate('/dashboard');

    } catch (err) {
      // Display the error message from the backend or a default message
      setError(err.message);
      console.error('Login error:', err);
    } finally {
      setIsLoading(false); // Stop loading regardless of success/failure
    }
  };

  return (
    <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md mx-auto text-center">

      {/* ... (Logo/Icon and Headers remain the same) ... */}
       <div className="w-20 h-20 mx-auto bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
         <User className="w-10 h-10 text-white" />
       </div>

       <h2 className="text-3xl font-bold text-gray-800 mb-2 font-sans">Welcome Back!</h2>
       <p className="text-gray-500 mb-8 font-sans">Log in to manage your CRM</p>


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
            disabled={isLoading} // Disable input while loading
            className="shadow-sm border border-gray-300 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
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
            disabled={isLoading} // Disable input while loading
            className="shadow-sm border border-gray-300 rounded-lg w-full py-3 px-4 text-gray-700 leading-tight focus:ring-2 focus:ring-indigo-500 pr-10 disabled:bg-gray-100"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading} // Disable button while loading
            className="absolute inset-y-0 right-0 pr-3 pt-8 flex items-center text-gray-500 hover:text-gray-700 disabled:cursor-not-allowed"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        {/* Error Message */}
        {error && <p className="text-red-500 text-sm font-medium text-center">{error}</p>}

        {/* Sign In Button */}
        <button
          className={`w-full bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-lg shadow-lg font-sans transition duration-200 ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          type="submit"
          disabled={isLoading} // Disable button while loading
        >
          {isLoading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>

      {/* You can remove the static credentials guide now */}
      {/*
       <div className="mt-6 p-3 bg-gray-50 rounded-lg border border-gray-200">
         <p className="text-xs font-semibold text-gray-600 mb-1">Log in using your backend credentials.</p>
       </div>
      */}

    </div>
  );
};

export default LoginPage;