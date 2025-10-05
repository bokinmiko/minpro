import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Eye, Clock, User, Calendar, MapPin, DollarSign } from 'lucide-react';
import { apiClient, organizerAPI } from '@/lib/api';

interface Transaction {
  id: string;
  ticketCount: number;
  totalAmount: number;
  paymentProof: string;
  status: string;
  createdAt: string;
  event: {
    name: string;
    price: number;
  };
  user: {
    name: string;
    email: string;
  };
}

interface PaymentModalProps {
  transaction: Transaction;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string, reason: string) => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ 
  transaction, 
  onClose, 
  onApprove, 
  onReject 
}) => {
  const [rejectReason, setRejectReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleApprove = async () => {
    setIsProcessing(true);
    await onApprove(transaction.id);
    setIsProcessing(false);
    onClose();
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }
    setIsProcessing(true);
    await onReject(transaction.id, rejectReason);
    setIsProcessing(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Payment Confirmation</h2>
              <p className="text-gray-600 mt-1">Review and approve payment proof</p>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-xl font-semibold"
            >
              ×
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Transaction Details */}
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">Transaction Details</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transaction ID:</span>
                    <span className="font-mono text-sm">{transaction.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Event:</span>
                    <span className="font-medium">{transaction.event.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Quantity:</span>
                    <span>{transaction.ticketCount} tickets</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Amount:</span>
                    <span className="font-semibold">Rp {transaction.totalAmount.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Date:</span>
                    <span>{new Date(transaction.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-gray-900 mb-3">Customer Information</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-blue-600" />
                    <span>{transaction.user.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-4 h-4 flex items-center justify-center text-blue-600">@</span>
                    <span className="text-gray-600">{transaction.user.email}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                <button
                  onClick={handleApprove}
                  disabled={isProcessing}
                  className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <CheckCircle className="w-5 h-5" />
                  {isProcessing ? 'Processing...' : 'Approve Payment'}
                </button>

                <div className="border-t pt-3">
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Reason for rejection (required)"
                    className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    rows={3}
                  />
                  <button
                    onClick={handleReject}
                    disabled={isProcessing || !rejectReason.trim()}
                    className="w-full mt-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition-colors"
                  >
                    <XCircle className="w-5 h-5" />
                    {isProcessing ? 'Processing...' : 'Reject Payment'}
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column - Payment Proof */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Payment Proof</h3>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                {transaction.paymentProof ? (
                  <div className="space-y-3">
                    <img
                      src={transaction.paymentProof.startsWith('data:') 
                        ? transaction.paymentProof 
                        : `http://localhost:5000/${transaction.paymentProof}`}
                      alt="Payment Proof"
                      className="w-full h-auto rounded-lg shadow-sm max-h-96 object-contain"
                    />
                    <div className="text-center">
                      <a
                        href={transaction.paymentProof.startsWith('data:') 
                          ? transaction.paymentProof 
                          : `http://localhost:5000/${transaction.paymentProof}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:text-blue-700 text-sm underline"
                      >
                        View Full Size
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Clock className="w-8 h-8 mx-auto mb-2" />
                    <p>Payment proof not uploaded yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const PaymentConfirmationContent: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const fetchPendingTransactions = async () => {
    try {
      console.log("🔄 Fetching pending transactions...");
      console.log("📝 User info:", { 
        token: !!localStorage.getItem("authToken"),
        user: JSON.parse(localStorage.getItem("authUser") || "null") 
      });
      
      const response = await organizerAPI.getPendingTransactions();
      console.log("✅ API Response:", response);
      setTransactions(response.transactions || []);
    } catch (error: any) {
      console.error('❌ Error fetching pending transactions:', error);
      console.log("Error details:", {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingTransactions();
  }, []);

  const handleApprovePayment = async (transactionId: string) => {
    try {
      console.log('🟢 Approving payment for transaction:', transactionId);
      await organizerAPI.approvePayment(transactionId);
      
      // Remove the approved transaction from the list
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
      
      alert('Payment approved successfully!');
    } catch (error: any) {
      console.error('❌ Error approving payment:', error);
      alert(`Failed to approve payment: ${error.message || 'Please try again.'}`);
    }
  };

  const handleRejectPayment = async (transactionId: string, reason: string) => {
    try {
      console.log('🔴 Rejecting payment for transaction:', transactionId, 'Reason:', reason);
      await organizerAPI.rejectPayment(transactionId);
      
      // Remove the rejected transaction from the list
      setTransactions(prev => prev.filter(t => t.id !== transactionId));
      
      alert('Payment rejected successfully!');
    } catch (error: any) {
      console.error('❌ Error rejecting payment:', error);
      alert(`Failed to reject payment: ${error.message || 'Please try again.'}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Payment Confirmations</h2>
          <p className="text-gray-600 mt-1">
            Review and approve payment proofs from customers
          </p>
        </div>
        <div className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
          {transactions.length} Pending
        </div>
      </div>

      {/* Transactions List */}
      {transactions.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Pending Payments
          </h3>
          <p className="text-gray-600">
            All payments have been processed. New payment confirmations will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="bg-orange-100 p-2 rounded-lg">
                      <Clock className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">
                        {transaction.event.name}
                      </h3>
                      <p className="text-sm text-gray-600">
                        Order by {transaction.user.name}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>{new Date(transaction.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      <span>{transaction.ticketCount} tickets</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span>Rp {transaction.totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-orange-600 font-medium">Waiting Confirmation</span>
                    </div>
                  </div>
                </div>

                <div className="ml-6">
                  <button
                    onClick={() => setSelectedTransaction(transaction)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-2 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    Review
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Payment Modal */}
      {selectedTransaction && (
        <PaymentModal
          transaction={selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          onApprove={handleApprovePayment}
          onReject={handleRejectPayment}
        />
      )}
    </div>
  );
};
