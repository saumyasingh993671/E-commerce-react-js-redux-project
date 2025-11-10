import React from 'react'

const Register = ({ openLogin }) => {
  return (
    <div className="w-full">
      {/* Title */}
      <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Sign Up</h2>

      {/* Form */}
      <form className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-gray-700 font-medium mb-1">Name</label>
          <input
            type="text"
            name="name"
            placeholder="Enter Name"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-400 focus:outline-none"
          />
        </div>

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

        {/* Sign Up Button */}
        <div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition" 
          >
            Sign Up
          </button>
        </div>
      </form>

      {/* Switch to Login */}
      <div className="mt-6 text-center">
        <span className="text-gray-600">Already have an account?</span>
        <button
          className="ml-2 text-blue-600 font-semibold hover:underline"
          onClick={openLogin}
        >
          Login
        </button>
      </div>
    </div>
  )
}

export default Register
