"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import api from "@/lib/axios";

interface PaymentPageProps {
  transactionId: string;
}

interface TransactionData {
  id: string;
  ticketCount: number;
  totalAmount: number;
  event: {
    name: string;
    price: number;
  };
}

export default function PaymentPage({ transactionId }: PaymentPageProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [transaction, setTransaction] = useState<TransactionData | null>(null);
  const [paymentProof, setPaymentProof] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  // Bank account details (you can move this to env or config)
  const bankDetails = {
    bankName: "Bank BCA",
    accountNumber: "1234567890",
    accountName: "Event Organizer",
  };

  useEffect(() => {
    fetchTransactionDetails();
  }, [transactionId]);

  const fetchTransactionDetails = async () => {
    try {
      const response = await api.get(`/transactions/${transactionId}`);
      setTransaction(response.data.transaction);
    } catch (err: any) {
      setError("Failed to load transaction details");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (file) {
      // Validate file type
      if (!file.type.match(/^image\/(jpeg|jpg|png)$/)) {
        setError("Please upload only JPG or PNG images");
        return;
      }
      
      // Validate file size (2MB)
      if (file.size > 2 * 1024 * 1024) {
        setError("File size must be less than 2MB");
        return;
      }
      
      setPaymentProof(file);
      setError("");
    }
  };

  const handlePaymentConfirmation = async () => {
    if (!paymentProof) {
      setError("Please upload payment proof before confirming");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append("paymentProof", paymentProof);
      formData.append("transactionId", transactionId);

      await api.post("/transactions/upload-payment", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // Redirect to status page
      router.push(`/payment/status/${transactionId}`);
    } catch (err: any) {
      if (err.response?.status === 403) {
        setError("Access denied. Please check your account role.");
      } else {
        setError(err.response?.data?.error || "Failed to upload payment proof");
      }
    } finally {
      setLoading(false);
    }
  };

  if (!transaction) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">Loading Payment Details</h2>
          <p className="text-gray-500">Please wait while we fetch your transaction...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Complete Your Payment</h1>
          <p className="text-gray-600">Follow the steps below to confirm your booking</p>
        </div>

        <Card className="shadow-2xl border-0 rounded-2xl overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8">
            <CardTitle className="text-2xl font-bold text-center">Payment Details</CardTitle>
            <p className="text-blue-100 text-center mt-2">Transaction ID: {transactionId}</p>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r-lg">
                <div className="flex items-center">
                  <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  <p className="font-medium">{error}</p>
                </div>
              </div>
            )}

            {/* Transaction Summary */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-200 p-6 rounded-xl">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-blue-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800">Order Summary</h3>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center py-2 border-b border-blue-200">
                  <span className="text-gray-600">Event:</span>
                  <span className="font-semibold text-gray-800">{transaction.event.name}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-blue-200">
                  <span className="text-gray-600">Quantity:</span>
                  <span className="font-semibold text-gray-800">{transaction.ticketCount} tickets</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-blue-200">
                  <span className="text-gray-600">Price per ticket:</span>
                  <span className="font-semibold text-gray-800">Rp {transaction.event.price.toLocaleString()}</span>
                </div>
                <div className="bg-white p-4 rounded-lg border-2 border-blue-300">
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold text-gray-800">Total Amount:</span>
                    <span className="text-2xl font-bold text-blue-600">Rp {Math.max(0, transaction.totalAmount).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Special case for zero amount */}
            {Math.max(0, transaction.totalAmount) === 0 && (
              <div className="bg-gradient-to-br from-emerald-50 to-green-100 border-2 border-emerald-300 p-6 rounded-xl text-center">
                <div className="flex items-center justify-center mb-4">
                  <svg className="w-12 h-12 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-emerald-800 mb-2">Payment Not Required!</h3>
                <p className="text-emerald-700 text-lg mb-4">
                  Your booking is complete! The total amount is Rp 0 due to applied discounts.
                </p>
                <button
                  onClick={() => router.push(`/payment/status/${transactionId}`)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  View Booking Details
                </button>
              </div>
            )}

            {/* Bank Details - Only show if amount > 0 */}
            {Math.max(0, transaction.totalAmount) > 0 && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 border-2 border-green-200 p-6 rounded-xl">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800">Transfer to:</h3>
              </div>
              <div className="bg-white p-5 rounded-lg shadow-md space-y-4">
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600 font-medium">Bank:</span>
                  <span className="font-bold text-lg text-green-700">{bankDetails.bankName}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600 font-medium">Account Number:</span>
                  <div className="flex items-center">
                    <span className="font-bold text-lg font-mono text-green-700 mr-2">{bankDetails.accountNumber}</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(bankDetails.accountNumber)}
                      className="text-green-600 hover:text-green-800 transition-colors"
                      title="Copy account number"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600 font-medium">Account Name:</span>
                  <span className="font-bold text-lg text-green-700">{bankDetails.accountName}</span>
                </div>
              </div>
              
              {/* Instructions */}
              <div className="mt-4 p-4 bg-green-100 border border-green-300 rounded-lg">
                <p className="text-sm text-green-800">
                  <strong>💡 Instructions:</strong> Please transfer the exact amount to the account above, then upload your payment proof below.
                </p>
              </div>
            </div>
            )}

            {/* Payment Proof Upload - Only show if amount > 0 */}
            {Math.max(0, transaction.totalAmount) > 0 && (
              <div className="bg-gradient-to-br from-purple-50 to-pink-100 border-2 border-purple-200 p-6 rounded-xl">
              <div className="flex items-center mb-4">
                <svg className="w-6 h-6 text-purple-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <h3 className="text-xl font-bold text-gray-800">Upload Payment Proof *</h3>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="border-2 border-dashed border-purple-300 rounded-lg p-6 text-center hover:border-purple-500 transition-colors">
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png"
                    onChange={handleFileChange}
                    className="hidden"
                    id="payment-proof-upload"
                  />
                  <label
                    htmlFor="payment-proof-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <svg className="w-12 h-12 text-purple-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <p className="text-lg font-medium text-gray-700 mb-2">
                      {paymentProof ? "Change File" : "Choose File"}
                    </p>
                    <p className="text-sm text-gray-500">
                      Upload JPG/PNG image, max 2MB
                    </p>
                  </label>
                </div>
                
                {paymentProof && (
                  <div className="mt-4 p-4 bg-green-50 border-2 border-green-200 rounded-lg">
                    <div className="flex items-center">
                      <svg className="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <div>
                        <p className="font-semibold text-green-800">File Selected</p>
                        <p className="text-sm text-green-600">{paymentProof.name}</p>
                        <p className="text-xs text-green-500">
                          Size: {(paymentProof.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-xs text-yellow-800">
                    <strong>Note:</strong> Please ensure your payment proof clearly shows the transfer amount, date, and destination account.
                  </p>
                </div>
              </div>
            </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="flex-1 py-4 text-lg border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-xl font-semibold"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back
              </Button>
              
              {/* Different button logic based on amount */}
              {Math.max(0, transaction.totalAmount) > 0 ? (
                <Button
                  onClick={handlePaymentConfirmation}
                  disabled={loading || !paymentProof}
                  className="flex-1 py-4 text-lg bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                      Uploading...
                    </div>
                  ) : (
                    <div className="flex items-center justify-center">
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Confirm Payment
                    </div>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={() => router.push(`/payment/status/${transactionId}`)}
                  className="flex-1 py-4 text-lg bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  <div className="flex items-center justify-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Complete Booking
                  </div>
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
