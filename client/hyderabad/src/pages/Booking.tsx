// Ticket Booking Page Component

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStations, useFare, useCreateTicket } from '../hooks/useApi';
import { useToast } from '../components/Toast';
import StationSelect from '../components/StationSelect';
import { StationSelectSkeleton } from '../components/Skeleton';

const BOOKING_USER_ID = 'default-user'; // In a real app, this would come from auth

const Booking = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');
  const [fareCalculated, setFareCalculated] = useState(false);

  const { data: stations, isLoading: stationsLoading, error: stationsError } = useStations();
  const { data: fare, isLoading: fareLoading } = useFare(fromStation, toStation);
  const createTicket = useCreateTicket();

  // Load recent stations from localStorage (only if they exist in current station list)
  useEffect(() => {
    if (!stations) return;
    
    const recentFrom = localStorage.getItem('recentFromStation');
    const recentTo = localStorage.getItem('recentToStation');
    
    // Validate that IDs are valid 24-character hex strings (MongoDB ObjectID)
    const isValidObjectID = (id: string) => /^[a-f0-9]{24}$/i.test(id);
    
    // Check if cached IDs exist in current station list
    const stationIds = new Set(stations.map(s => s.id));
    
    if (recentFrom && isValidObjectID(recentFrom) && stationIds.has(recentFrom)) {
      setFromStation(recentFrom);
    }
    if (recentTo && isValidObjectID(recentTo) && stationIds.has(recentTo)) {
      setToStation(recentTo);
    }
  }, [stations]);

  // Save to localStorage when stations change
  useEffect(() => {
    if (fromStation) localStorage.setItem('recentFromStation', fromStation);
    if (toStation) localStorage.setItem('recentToStation', toStation);
  }, [fromStation, toStation]);

  const handleCalculateFare = () => {
    if (!fromStation || !toStation) {
      showToast('Please select both stations', 'error');
      return;
    }
    if (fromStation === toStation) {
      showToast('Please select different stations', 'error');
      return;
    }
    setFareCalculated(true);
  };

  const handleSwapStations = () => {
    const temp = fromStation;
    setFromStation(toStation);
    setToStation(temp);
    setFareCalculated(false);
  };

  const handleBookTicket = async () => {
    if (!fare) return;

    try {
      const ticket = await createTicket.mutateAsync({
        fromStationId: fromStation,
        toStationId: toStation,
        userId: BOOKING_USER_ID,
      });

      // Store the generated userId for future use
      localStorage.setItem('guestUserId', ticket.userId);

      showToast('Ticket booked successfully!', 'success');
      navigate(`/tickets/${ticket.id}`);
    } catch (error) {
      showToast('Failed to book ticket. Please try again.', 'error');
    }
  };

  if (stationsError) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500">Failed to load stations. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Book Your Ticket</h1>

      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        {/* Station Selection */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end">
          <div>
            {stationsLoading ? (
              <StationSelectSkeleton />
            ) : (
              <StationSelect
                stations={stations || []}
                value={fromStation}
                onChange={(id) => {
                  setFromStation(id);
                  setFareCalculated(false);
                }}
                placeholder="From Station"
                label="From"
              />
            )}
          </div>

          {/* Swap Button */}
          <button
            onClick={handleSwapStations}
            className="p-3 rounded-full bg-gray-100 hover:bg-blue-100 text-gray-600 hover:text-blue-600 transition-all duration-300 transform hover:rotate-180"
            title="Swap stations"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
          </button>

          <div>
            {stationsLoading ? (
              <StationSelectSkeleton />
            ) : (
              <StationSelect
                stations={stations || []}
                value={toStation}
                onChange={(id) => {
                  setToStation(id);
                  setFareCalculated(false);
                }}
                placeholder="To Station"
                label="To"
              />
            )}
          </div>
        </div>

        {/* Calculate Fare Button */}
        <button
          onClick={handleCalculateFare}
          disabled={!fromStation || !toStation || fromStation === toStation}
          className="w-full mt-6 px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200"
        >
          Calculate Fare
        </button>

        {/* Fare Result */}
        {fareCalculated && fare && (
          <div className="mt-6 p-6 bg-gradient-to-r from-blue-50 to-green-50 rounded-xl border border-blue-100">
            <div className="text-center">
              <p className="text-gray-600 mb-2">Fare</p>
              <p className="text-4xl font-bold text-blue-600">₹{fare.fare}</p>
              {fare.distance && (
                <p className="text-sm text-gray-500 mt-2">Distance: {fare.distance} km</p>
              )}
            </div>

            {/* Ticket Summary */}
            <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Ticket Summary</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">From:</span>
                  <span className="font-medium text-gray-800">
                    {stations?.find((s) => s.id === fromStation)?.name || fromStation}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">To:</span>
                  <span className="font-medium text-gray-800">
                    {stations?.find((s) => s.id === toStation)?.name || toStation}
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-100">
                  <span className="text-gray-500">Total Fare:</span>
                  <span className="font-bold text-blue-600">₹{fare.fare}</span>
                </div>
              </div>
            </div>

            {/* Book Button */}
            <button
              onClick={handleBookTicket}
              disabled={createTicket.isPending}
              className="w-full mt-4 px-6 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center"
            >
              {createTicket.isPending ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Booking...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
                  </svg>
                  Book Ticket
                </>
              )}
            </button>
          </div>
        )}

        {/* Loading State */}
        {fareLoading && (
          <div className="mt-6 p-6 bg-gray-50 rounded-xl border border-gray-200 text-center">
            <div className="animate-pulse">
              <p className="text-gray-500">Calculating fare...</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Booking;