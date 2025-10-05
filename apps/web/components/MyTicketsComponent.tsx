import React, { useState, useEffect } from 'react';
import { Ticket, Calendar, MapPin, Clock, QrCode, CheckCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';

interface UserTicket {
  id: string;
  ticketCode: string;
  status: 'ACTIVE' | 'USED' | 'EXPIRED' | 'CANCELLED';
  createdAt: string;
  event: {
    name: string;
    startDate: string;
    endDate: string;
    location: string;
    description: string;
    imageUrl?: string;
  };
  transaction: {
    status: string;
    createdAt: string;
  };
}

const getTicketStatusColor = (status: string) => {
  switch (status) {
    case 'ACTIVE':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'USED':
      return 'bg-gray-100 text-gray-800 border-gray-200';
    case 'EXPIRED':
      return 'bg-red-100 text-red-800 border-red-200';
    case 'CANCELLED':
      return 'bg-red-100 text-red-800 border-red-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const MyTicketsComponent: React.FC = () => {
  const [tickets, setTickets] = useState<UserTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<UserTicket | null>(null);

  const fetchUserTickets = async () => {
    try {
      const response = await apiClient.get('/api/tickets/my-tickets');
      setTickets(response.tickets || []);
    } catch (error) {
      console.error('Error fetching user tickets:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserTickets();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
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
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Tickets</h1>
        <p className="text-gray-600">
          View and manage your event tickets
        </p>
      </div>

      {/* Tickets List */}
      {tickets.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-xl">
          <Ticket className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No Tickets Yet
          </h3>
          <p className="text-gray-600">
            Your purchased tickets will appear here once payments are confirmed.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="md:flex">
                {/* Event Image */}
                <div className="md:w-48 h-48 md:h-auto">
                  {ticket.event.imageUrl ? (
                    <img
                      src={ticket.event.imageUrl}
                      alt={ticket.event.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-600 flex items-center justify-center">
                      <Calendar className="w-12 h-12 text-white" />
                    </div>
                  )}
                </div>

                {/* Ticket Content */}
                <div className="flex-1 p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-1">
                        {ticket.event.name}
                      </h3>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          <span>{formatDate(ticket.event.startDate)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span>{formatTime(ticket.event.startDate)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          <span>{ticket.event.location}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium border ${getTicketStatusColor(ticket.status)}`}
                      >
                        {ticket.status}
                      </span>
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                      >
                        View Details
                      </button>
                    </div>
                  </div>

                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Ticket Code</p>
                        <p className="font-mono text-sm font-medium">{ticket.ticketCode}</p>
                      </div>
                      <QrCode className="w-8 h-8 text-gray-400" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-xl font-bold text-gray-900">Ticket Details</h2>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-gray-400 hover:text-gray-600 text-xl font-semibold"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div className="text-center">
                  <h3 className="font-bold text-lg text-gray-900 mb-2">
                    {selectedTicket.event.name}
                  </h3>
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-sm font-medium border ${getTicketStatusColor(selectedTicket.status)}`}
                  >
                    {selectedTicket.status}
                  </span>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <QrCode className="w-24 h-24 mx-auto mb-3 text-gray-600" />
                  <p className="text-xs text-gray-500 mb-1">Ticket Code</p>
                  <p className="font-mono text-lg font-bold">{selectedTicket.ticketCode}</p>
                </div>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Event Date:</span>
                    <span className="font-medium">
                      {formatDate(selectedTicket.event.startDate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Time:</span>
                    <span className="font-medium">
                      {formatTime(selectedTicket.event.startDate)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium">{selectedTicket.event.location}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Purchase Date:</span>
                    <span className="font-medium">
                      {formatDate(selectedTicket.transaction.createdAt)}
                    </span>
                  </div>
                </div>

                {selectedTicket.status === 'ACTIVE' && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-green-800 text-sm">
                      <CheckCircle className="w-4 h-4" />
                      <span>This ticket is valid for entry</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6">
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="w-full bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyTicketsComponent;
