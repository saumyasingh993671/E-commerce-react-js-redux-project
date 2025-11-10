import React from 'react'

const Login = ({ openSignUp }) => {
  return (
    <div className="w-full">
      {/* Title */}
      <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Login</h2>

      {/* Form */}
      <form className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">Email</label>
          <input
            type="email"
            name="email"
            placeholder="Enter Email"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>

        {/* Password */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">Password</label>
          <input
            type="password"
            name="password"
            placeholder="Enter Password"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>

        {/* Remember & Forgot */}
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center space-x-2">
            <input type="checkbox" name="checkbox" className="w-4 h-4 text-blue-600 rounded" />
            <span className="text-gray-600">Remember Me</span>
          </label>
          <a href="#" className="text-blue-500 hover:underline">Forgot Password?</a>
        </div>

        {/* Login Button */}
        <div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
          >
            Login
          </button>
        </div>
      </form>

      {/* Switch to Register */}
      <div className="mt-6 text-center">
        <span className="text-gray-600">Don't have an account?</span>
        <button
          className="ml-2 text-blue-600 font-semibold hover:underline"
          onClick={openSignUp}
        >
          Sign Up
        </button>
      </div>
    </div>
  )
}

export default Login
