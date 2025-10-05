"use client";

import React, { useState, useEffect } from "react";
import axios from "@/lib/axios";
import { useAuth } from "@/contexts/AuthContext";
import { calculateSafeTotalPrice } from "@/lib/pricing";

interface BookingModalProps {
  event: {
    id: string;
    name: string;
    price: number;
    availableSeats: number;
  };
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (transactionId: string) => void;
}

export default function BookingModal({
  event,
  isOpen,
  onClose,
  onSuccess,
}: BookingModalProps) {
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [voucherCode, setVoucherCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [discount, setDiscount] = useState(0);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [pointsDiscount, setPointsDiscount] = useState(0);

  // Calculate total price with both voucher discount and points discount
  const subtotal = event.price * quantity;
  const totalDiscount = discount + pointsDiscount;
  const totalPrice = calculateSafeTotalPrice(event.price, quantity, totalDiscount);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setError("");
      setDiscount(0);
      setPointsToUse(0);
      setPointsDiscount(0);
      setVoucherCode("");
      setQuantity(1);
    }
  }, [isOpen]);

  // Component state validation

  const handleQuantityChange = (value: number) => {
    if (value >= 1 && value <= event.availableSeats) {
      setQuantity(value);
    }
  };

  const handlePointsChange = (value: number) => {
    const userPoints = user?.pointsBalance || 0;
    const maxPoints = Math.min(userPoints, subtotal); // Can't use more points than subtotal
    const actualPoints = Math.max(0, Math.min(value, maxPoints));
    
    setPointsToUse(actualPoints);
    setPointsDiscount(actualPoints); // 1 point = 1 rupiah discount
  };

  const handleVoucherCheck = async () => {
    if (!voucherCode) return;
    
    try {
      const response = await axios.post(`/vouchers/validate`, {
        eventId: event.id,
        code: voucherCode,
        totalAmount: event.price * quantity,
      });
      
      setDiscount(response.data.discount);
    } catch (err: any) {
      setError(err.response?.data?.error || "Invalid voucher code");
      setDiscount(0);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      setError("Please log in to book tickets");
      return;
    }

    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const requestData = {
        eventId: event.id,
        ticketCount: quantity,
        voucherCode: voucherCode || undefined,
        pointsToUse: pointsToUse || 0,
      };

      const response = await axios.post("/transactions", requestData);
      
      if (response.data.transactionId) {
        onSuccess(response.data.transactionId);
        onClose();
      }
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create booking");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto border border-gray-100 animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-blue-700 p-6 text-white">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 hover:bg-white/20 rounded-full transition-all duration-200 hover:rotate-90"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="pr-12">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a1 1 0 001 1h1a1 1 0 001-1V7a2 2 0 00-2-2H5zM5 14a2 2 0 00-2 2v3a1 1 0 001 1h1a1 1 0 001-1v-3a2 2 0 00-2-2H5z" />
                </svg>
              </div>
              <h2 className="text-xl font-bold">Book Tickets</h2>
            </div>
            <p className="text-blue-100 text-sm font-medium">{event.name}</p>
          </div>
          <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-white rotate-45"></div>
        </div>
        {/* Content */}
        <div className="p-6 space-y-6 pt-8">
          {error && (
            <div className="bg-gradient-to-r from-red-50 to-pink-50 border-l-4 border-red-500 rounded-r-xl p-4 flex items-start gap-3 shadow-sm">
              <div className="w-6 h-6 text-red-500 mt-0.5 flex-shrink-0">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <p className="font-semibold text-red-800 text-sm">Error</p>
                <p className="text-sm text-red-700 mt-1">{error}</p>
              </div>
            </div>
          )}

          {!user && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6 text-center shadow-sm">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-2">Login Required</h3>
              <p className="text-sm text-gray-600 mb-4">Please sign in to your account to book tickets for this event</p>
              <button
                onClick={() => window.location.href = "/auth"}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all font-semibold shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
              >
                Sign In Now
              </button>
            </div>
          )}



          <div className="space-y-4">
            <label className="block text-lg font-bold text-gray-800 text-center mb-2">
              Select Quantity
            </label>
            <div className="bg-gray-50 rounded-2xl p-6">
              <div className="flex items-center justify-center gap-6">
                <button
                  onClick={() => handleQuantityChange(quantity - 1)}
                  disabled={quantity <= 1}
                  className="w-12 h-12 rounded-xl bg-white shadow-md hover:shadow-lg disabled:opacity-30 disabled:hover:shadow-md flex items-center justify-center font-bold text-gray-700 hover:bg-blue-50 transition-all transform hover:scale-105"
                >
                  −
                </button>
                <div className="bg-gradient-to-br from-blue-500 to-purple-600 text-white px-8 py-4 rounded-2xl shadow-lg min-w-[100px] text-center">
                  <span className="text-2xl font-bold">{quantity}</span>
                </div>
                <button
                  onClick={() => handleQuantityChange(quantity + 1)}
                  disabled={quantity >= event.availableSeats}
                  className="w-12 h-12 rounded-xl bg-white shadow-md hover:shadow-lg disabled:opacity-30 disabled:hover:shadow-md flex items-center justify-center font-bold text-gray-700 hover:bg-blue-50 transition-all transform hover:scale-105"
                >
                  +
                </button>
              </div>
              <div className="text-center mt-4">
                <div className="inline-flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-semibold">{event.availableSeats} tickets available</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <label className="block text-lg font-bold text-gray-800 mb-3">
              🎟️ Promo Code (Optional)
            </label>
            <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-2xl p-4">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={voucherCode}
                  onChange={(e) => setVoucherCode(e.target.value)}
                  placeholder="Enter your promo code"
                  className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 bg-white shadow-sm transition-all"
                />
                <button 
                  onClick={handleVoucherCheck}
                  disabled={!voucherCode}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:from-gray-300 disabled:to-gray-400 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                >
                  Apply
                </button>
              </div>
            </div>
            {discount > 0 && (
              <div className="bg-gradient-to-r from-green-100 to-emerald-100 border-l-4 border-green-500 rounded-r-xl p-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-lg">🎉</span>
                  </div>
                  <div>
                    <p className="font-bold text-green-800">Discount Applied!</p>
                    <p className="text-sm text-green-700">You saved Rp {discount.toLocaleString()}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {user && user.pointsBalance > 0 && (
            <div className="space-y-4">
              <label className="block text-lg font-bold text-gray-800 mb-3">
                💰 Use Your Points
              </label>
              <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-2xl p-4">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-emerald-800">Available Points:</span>
                  <span className="text-lg font-bold text-emerald-600">{user.pointsBalance.toLocaleString()} points</span>
                </div>
                <div className="flex gap-3">
                  <input
                    type="number"
                    min="0"
                    max={Math.min(user.pointsBalance, subtotal)}
                    value={pointsToUse}
                    onChange={(e) => handlePointsChange(Number(e.target.value))}
                    placeholder="Points to use"
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 bg-white shadow-sm transition-all"
                  />
                  <button 
                    onClick={() => handlePointsChange(Math.min(user.pointsBalance, subtotal))}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:from-emerald-600 hover:to-teal-600 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02]"
                  >
                    Use Max
                  </button>
                </div>
                <p className="text-xs text-emerald-700 mt-2">1 point = Rp 1 discount</p>
              </div>
              {pointsDiscount > 0 && (
                <div className="bg-gradient-to-r from-emerald-100 to-teal-100 border-l-4 border-emerald-500 rounded-r-xl p-4 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-lg">💰</span>
                    </div>
                    <div>
                      <p className="font-bold text-emerald-800">Points Applied!</p>
                      <p className="text-sm text-emerald-700">You saved Rp {pointsDiscount.toLocaleString()} using {pointsToUse} points</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="bg-gradient-to-br from-slate-50 to-blue-50 border-2 border-blue-100 p-6 rounded-2xl space-y-4 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h3 className="font-bold text-gray-900 text-xl">Order Summary</h3>
            </div>
            
            <div className="bg-white rounded-xl p-4 space-y-3 shadow-sm">
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Price per ticket</span>
                <span className="font-semibold text-gray-800 text-lg">Rp {event.price.toLocaleString()}</span>
              </div>
              
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-600">Quantity</span>
                <span className="font-semibold text-gray-800 text-lg">×{quantity}</span>
              </div>
              
              <div className="flex justify-between items-center py-2 border-t border-gray-100">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold text-gray-800 text-lg">Rp {(event.price * quantity).toLocaleString()}</span>
              </div>
              
              {discount > 0 && (
                <div className="flex justify-between items-center py-2 text-green-600 bg-green-50 -mx-2 px-2 rounded-lg">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Voucher Discount
                  </span>
                  <span className="font-bold text-lg">-Rp {discount.toLocaleString()}</span>
                </div>
              )}
              
              {pointsDiscount > 0 && (
                <div className="flex justify-between items-center py-2 text-emerald-600 bg-emerald-50 -mx-2 px-2 rounded-lg">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                    Points Discount
                  </span>
                  <span className="font-bold text-lg">-Rp {pointsDiscount.toLocaleString()}</span>
                </div>
              )}
            </div>
            
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 rounded-2xl shadow-lg">
              <div className="flex justify-between items-center">
                <span className="text-xl font-bold">Total Payment</span>
                <span className="text-3xl font-bold">
                  Rp {totalPrice.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-6">
            <button 
              onClick={onClose} 
              className="flex-1 py-4 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 rounded-xl font-semibold transition-all shadow-sm hover:shadow-md"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </span>
            </button>
            <button
              onClick={handleBooking}
              disabled={loading || !user}
              className="flex-2 py-4 px-6 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-700 hover:from-blue-700 hover:via-purple-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-xl hover:shadow-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-xl transform hover:scale-[1.02] disabled:hover:scale-100"
              title={!user ? "Please login first" : loading ? "Processing..." : "Click to confirm booking"}
            >
              {loading ? (
                <div className="flex items-center justify-center gap-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Processing...</span>
                </div>
              ) : !user ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  Please Login First
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Confirm Booking
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
