// My Tickets Page Component

import { useState, useMemo } from 'react';
import { useUserTickets, useCancelTicket, useValidateTicket } from '../hooks/useApi';
import { useToast } from '../components/Toast';
import TicketCard from '../components/TicketCard';
import { TicketCardSkeleton } from '../components/Skeleton';

// Get or generate guest user ID
const getGuestUserId = () => {
  return localStorage.getItem('guestUserId') || 'default-guest-' + Math.random().toString(36).substr(2, 9);
};

const MyTickets = () => {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'all' | 'ACTIVE' | 'VALIDATED' | 'CANCELLED'>('all');
  const guestUserId = useMemo(() => getGuestUserId(), []);

  const { data: userTickets, isLoading, error } = useUserTickets(guestUserId);
  const cancelTicket = useCancelTicket();
  const validateTicket = useValidateTicket();

  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this ticket?')) return;
    
    try {
      await cancelTicket.mutateAsync(id);
      showToast('Ticket cancelled successfully', 'success');
    } catch (err) {
      showToast('Failed to cancel ticket', 'error');
    }
  };

  const handleValidate = async (id: string) => {
    try {
      await validateTicket.mutateAsync(id);
      showToast('Ticket validated successfully', 'success');
    } catch (err) {
      showToast('Failed to validate ticket', 'error');
    }
  };

  const tickets = userTickets?.tickets || [];
  
  const filteredTickets = activeTab === 'all' 
    ? tickets 
    : tickets.filter(t => t.status === activeTab);

  const tabs = [
    { key: 'all', label: 'All Tickets', count: tickets.length },
    { key: 'ACTIVE', label: 'Active', count: tickets.filter(t => t.status === 'ACTIVE').length },
    { key: 'VALIDATED', label: 'Validated', count: tickets.filter(t => t.status === 'VALIDATED').length },
    { key: 'CANCELLED', label: 'Cancelled', count: tickets.filter(t => t.status === 'CANCELLED').length },
  ] as const;

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Failed to load tickets. Please try again later.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">My Tickets</h1>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 mb-6 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all duration-200 ${
              activeTab === tab.key
                ? 'bg-blue-600 text-white shadow-md'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {tab.label}
            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
              activeTab === tab.key ? 'bg-white/20' : 'bg-gray-100'
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tickets List */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <TicketCardSkeleton />
          <TicketCardSkeleton />
          <TicketCardSkeleton />
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="text-gray-500">No tickets found</p>
          <p className="text-sm text-gray-400 mt-1">
            {activeTab === 'all' 
              ? 'Book your first ticket to get started' 
              : `No ${activeTab.toLowerCase()} tickets`}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onCancel={ticket.status === 'ACTIVE' ? handleCancel : undefined}
              onValidate={ticket.status === 'ACTIVE' ? handleValidate : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTickets;