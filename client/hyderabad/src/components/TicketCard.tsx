// Ticket Card Component

import { Link } from 'react-router-dom';
import type { Ticket } from '../types/api';

interface TicketCardProps {
  ticket: Ticket;
  onCancel?: (id: string) => void;
  onValidate?: (id: string) => void;
  showActions?: boolean;
}

const statusColors = {
  ACTIVE: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
  VALIDATED: 'bg-blue-100 text-blue-800',
  EXPIRED: 'bg-red-200 text-red-900',
};

const statusLabels = {
  ACTIVE: 'Active',
  CANCELLED: 'Cancelled',
  VALIDATED: 'Validated',
  EXPIRED: 'Expired',
};

const TicketCard = ({ ticket, onCancel, onValidate, showActions = true }: TicketCardProps) => {
  const usedScans = ticket.usedScans || 0;
  const maxScans = ticket.maxScans || 2;
  const isFullyScanned = usedScans >= maxScans;

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5 hover:shadow-lg transition-shadow duration-300">
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs text-gray-400 font-mono">Ticket ID</p>
          <p className="text-sm font-semibold text-gray-700">{ticket.id}</p>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            statusColors[ticket.status]
          }`}
        >
          {statusLabels[ticket.status]}
        </span>
      </div>

      <div className="space-y-3 mb-4">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
            <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-gray-400">From</p>
            <p className="text-sm font-medium text-gray-800">
              {ticket.fromStationName || ticket.fromStationId}
            </p>
          </div>
        </div>

        <div className="flex items-center">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <p className="text-xs text-gray-400">To</p>
            <p className="text-sm font-medium text-gray-800">
              {ticket.toStationName || ticket.toStationId}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div>
          <p className="text-xs text-gray-400">Fare</p>
          <p className="text-lg font-bold text-blue-600">₹{ticket.fare}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">Scans Used</p>
          <p className="text-sm font-medium text-gray-800">
            {usedScans}/{maxScans}
            {isFullyScanned && (
              <span className="ml-2 text-xs text-red-600 font-semibold">Invalid</span>
            )}
          </p>
        </div>
      </div>

      {showActions && (ticket.status === 'ACTIVE' || ticket.status === 'VALIDATED') && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
          <Link
            to={`/tickets/${ticket.id}`}
            className="flex-1 px-4 py-2 text-center text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200"
          >
            View Details
          </Link>
          {onValidate && ticket.status === 'ACTIVE' && (
            <button
              onClick={() => onValidate(ticket.id)}
              disabled={isFullyScanned}
              className={`flex-1 px-4 py-2 text-center text-sm font-medium rounded-lg transition-colors duration-200 ${
                isFullyScanned
                  ? 'text-gray-400 bg-gray-50 cursor-not-allowed'
                  : 'text-green-600 bg-green-50 hover:bg-green-100'
              }`}
            >
              {isFullyScanned ? 'Fully Scanned' : 'Validate'}
            </button>
          )}
          {onCancel && (
            <button
              onClick={() => onCancel(ticket.id)}
              className="flex-1 px-4 py-2 text-center text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors duration-200"
            >
              Cancel
            </button>
          )}
        </div>
      )}

      {showActions && ticket.status === 'EXPIRED' && (
        <div className="mt-4 pt-4 border-t border-red-200 bg-red-50 rounded-lg p-4">
          <p className="text-sm font-semibold text-red-800">Ticket Expired</p>
          <p className="text-xs text-red-600 mt-1">This ticket has reached its maximum scan limit and is no longer valid.</p>
          <Link
            to={`/tickets/${ticket.id}`}
            className="block w-full mt-3 px-4 py-2 text-center text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200"
          >
            View Details
          </Link>
        </div>
      )}

      {showActions && ticket.status === 'CANCELLED' && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Link
            to={`/tickets/${ticket.id}`}
            className="block w-full px-4 py-2 text-center text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors duration-200"
          >
            View Details
          </Link>
        </div>
      )}
    </div>
  );
};

export default TicketCard;