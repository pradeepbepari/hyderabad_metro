// Ticket Details Page Component

import { useParams, Link } from 'react-router-dom';
import { useTicketById } from '../hooks/useApi';
import { TicketCardSkeleton } from '../components/Skeleton';

const TicketDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { data: ticket, isLoading, error } = useTicketById(id || '');

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const usedScans = ticket?.usedScans || 0;
  const maxScans = ticket?.maxScans || 2;
  const isFullyScanned = usedScans >= maxScans;

  const statusColors = {
    ACTIVE: 'bg-green-100 text-green-800 border-green-200',
    CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    VALIDATED: 'bg-blue-100 text-blue-800 border-blue-200',
    EXPIRED: 'bg-red-200 text-red-900 border-red-300',
  };

  const statusLabels = {
    ACTIVE: 'Active',
    CANCELLED: 'Cancelled',
    VALIDATED: 'Validated',
    EXPIRED: 'Expired',
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Link to="/tickets" className="text-blue-600 hover:text-blue-700 flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to My Tickets
          </Link>
        </div>
        <TicketCardSkeleton />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="max-w-2xl mx-auto text-center py-12">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Ticket Not Found</h2>
        <p className="text-gray-500 mb-6">The ticket you're looking for doesn't exist or has been removed.</p>
        <Link
          to="/tickets"
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors duration-200"
        >
          Go to My Tickets
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back Link */}
      <div className="mb-6">
        <Link to="/tickets" className="text-blue-600 hover:text-blue-700 flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to My Tickets
        </Link>
      </div>

      {/* Ticket Details Card */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-200 text-sm">Ticket ID</p>
              <p className="text-2xl font-bold font-mono">{ticket.id}</p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-medium border ${statusColors[ticket.status]}`}>
              {statusLabels[ticket.status]}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Journey Details */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Journey Details</h3>
            
            <div className="relative">
              {/* Timeline */}
              <div className="absolute left-4 top-4 bottom-4 w-0.5 bg-gray-200"></div>
              
              <div className="space-y-6">
                {/* From */}
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center z-10">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-xs text-gray-400">From</p>
                    <p className="text-lg font-semibold text-gray-800">
                      {ticket.fromStationName || ticket.fromStationId}
                    </p>
                  </div>
                </div>

                {/* To */}
                <div className="flex items-start">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center z-10">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                  </div>
                  <div className="ml-4">
                    <p className="text-xs text-gray-400">To</p>
                    <p className="text-lg font-semibold text-gray-800">
                      {ticket.toStationName || ticket.toStationId}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Fare & Date Details */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-400 mb-1">Fare</p>
              <p className="text-2xl font-bold text-blue-600">₹{ticket.fare}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-xs text-gray-400 mb-1">Scans Used</p>
              <p className="text-2xl font-bold text-gray-800">
                {usedScans}/{maxScans}
              </p>
              {isFullyScanned && (
                <p className="text-xs text-red-600 font-semibold mt-1">Fully Scanned - Invalid</p>
              )}
            </div>
          </div>

          {/* Validated At */}
          {ticket.validatedAt && (
            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
              <p className="text-xs text-green-600 mb-1">Validated On</p>
              <p className="text-sm font-medium text-green-800">{formatDate(ticket.validatedAt)}</p>
            </div>
          )}

          {/* QR Code - Active State */}
          {(ticket.status === 'ACTIVE' || ticket.status === 'VALIDATED') && ticket.qrCode && (
            <div className="mt-6 p-6 bg-white border-2 border-dashed border-green-200 rounded-xl text-center">
              <img
                src={`data:image/png;base64,${ticket.qrCode}`}
                alt="Ticket QR Code"
                className="w-40 h-40 mx-auto mb-3 rounded-lg shadow-md"
              />
              <p className="text-sm text-gray-500">Show this QR code at the station to validate your ticket</p>
              {ticket.expiresAt && (
                <p className="text-xs text-gray-400 mt-2">Valid until {formatDate(ticket.expiresAt)}</p>
              )}
            </div>
          )}

          {/* QR Code - Expired State */}
          {ticket.status === 'EXPIRED' && ticket.qrCode && (
            <div className="mt-6 p-6 bg-red-50 border-2 border-red-300 rounded-xl text-center relative">
              {/* Blurred QR Code Container */}
              <div className="relative inline-block">
                <img
                  src={`data:image/png;base64,${ticket.qrCode}`}
                  alt="Expired Ticket QR Code"
                  className="w-40 h-40 mx-auto mb-3 rounded-lg opacity-30 blur-sm"
                />
                {/* Overlay Text */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="bg-red-600 text-white px-4 py-3 rounded-lg shadow-lg text-center transform -rotate-12">
                    <p className="text-lg font-bold">NO LONGER</p>
                    <p className="text-lg font-bold">VALID</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-red-700 font-semibold mt-4">This ticket has expired</p>
              <p className="text-xs text-red-600 mt-2">Maximum scan limit ({usedScans}/{maxScans}) has been reached.</p>
            </div>
          )}

          {/* QR Code - Cancelled State */}
          {ticket.status === 'CANCELLED' && ticket.qrCode && (
            <div className="mt-6 p-6 bg-gray-50 border-2 border-gray-300 rounded-xl text-center">
              <img
                src={`data:image/png;base64,${ticket.qrCode}`}
                alt="Cancelled Ticket QR Code"
                className="w-40 h-40 mx-auto mb-3 rounded-lg opacity-50 grayscale"
              />
              <p className="text-sm text-gray-600 font-semibold">Ticket has been cancelled</p>
              <p className="text-xs text-gray-500 mt-2">This ticket cannot be used.</p>
            </div>
          )}

          {/* QR Code Unavailable */}
          {(ticket.status === 'ACTIVE' || ticket.status === 'VALIDATED') && !ticket.qrCode && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
              <p className="text-sm text-yellow-800">QR code is being generated. Please refresh the page.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TicketDetails;