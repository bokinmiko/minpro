"use client";

import React from "react";

export default function TestColorPage() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold mb-8">Color Test Page</h1>
      
      {/* Test sky and mint colors */}
      <div className="space-y-4 mb-8">
        <div className="text-sky text-xl">Sky Text Color (should be blue)</div>
        <div className="text-mint text-xl">Mint Text Color (should be green)</div>
        <div className="bg-sky text-white p-4 rounded">Sky Background</div>
        <div className="bg-mint text-white p-4 rounded">Mint Background</div>
        <div className="bg-gradient-to-r from-sky to-mint text-white p-4 rounded">
          Gradient from Sky to Mint
        </div>
      </div>

      {/* Test button similar to auth */}
      <div className="space-y-4">
        <button className="w-full py-4 px-6 bg-gradient-to-r from-sky to-mint text-white font-semibold rounded-xl hover:from-sky-600 hover:to-mint-600 focus:outline-none focus:ring-2 focus:ring-sky/50 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl">
          Test Login Button (should have blue-green gradient)
        </button>
        
        <button className="w-full py-4 px-6 bg-gradient-to-r from-mint to-sky text-white font-semibold rounded-xl hover:from-mint-600 hover:to-sky-600 focus:outline-none focus:ring-2 focus:ring-mint/50 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl">
          Test Register Button (should have green-blue gradient)
        </button>
      </div>

      {/* Fallback with standard colors */}
      <div className="mt-8 space-y-4">
        <h2 className="text-xl font-bold">Fallback with standard Tailwind colors:</h2>
        <button className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-green-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl">
          Fallback Button (blue to green)
        </button>
      </div>
    </div>
  );
}
