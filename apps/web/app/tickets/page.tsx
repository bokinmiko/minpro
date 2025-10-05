'use client';

import MyTicketsComponent from '@/components/MyTicketsComponent';
import ProtectedRoute from '@/components/ProtectedRoute';

export default function TicketsPage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <MyTicketsComponent />
        </div>
      </div>
    </ProtectedRoute>
  );
}
