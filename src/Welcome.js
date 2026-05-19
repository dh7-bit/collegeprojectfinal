import React from "react";
import { useNavigate } from "react-router-dom";

function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-slate-800 to-black px-4">

      <div className="w-full max-w-xl bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-8 text-center">

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-white">
          Face Detection System
        </h1>

        <p className="text-gray-300 mt-3 text-sm md:text-base">
          AI-powered Attendance & Identity Verification System
        </p>

        {/* Features */}
        <div className="mt-6 space-y-3">
          <div className="bg-white/10 text-white p-3 rounded-lg">
            🎯 Real-time Face Recognition
          </div>
          <div className="bg-white/10 text-white p-3 rounded-lg">
            🔐 Secure Google Authentication
          </div>
          <div className="bg-white/10 text-white p-3 rounded-lg">
            📊 Smart Attendance Tracking
          </div>
        </div>

        {/* Button */}
        <button
          onClick={() => navigate("/login")}
          className="mt-6 w-full bg-cyan-400 hover:bg-cyan-500 text-black font-semibold py-3 rounded-lg transition duration-300"
        >
          Get Started
        </button>

      </div>
    </div>
  );
}

export default Welcome;