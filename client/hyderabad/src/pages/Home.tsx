// Home Page Component

import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center">
      {/* Metro Map Header */}
      <div className="w-full max-w-4xl mb-8">
        <div className="bg-gradient-to-r from-blue-700 via-blue-600 to-blue-800 rounded-2xl p-8 text-white shadow-2xl">
          <div className="text-center mb-6">
            <h2 className="text-3xl font-bold mb-2">Hyderabad Metro Rail</h2>
            <p className="text-blue-200">Connecting the city, one journey at a time</p>
          </div>
          
          {/* Metro Line Visualization */}
          <div className="flex items-center justify-center gap-2 py-4 overflow-x-auto">
            {/* Red Line */}
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <div className="w-16 h-1 bg-red-400"></div>
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
              <div className="w-16 h-1 bg-red-400"></div>
              <div className="w-3 h-3 bg-red-400 rounded-full"></div>
            </div>
          </div>
          <div className="flex justify-center gap-8 mt-4 text-sm text-blue-200">
            <span>Red Line</span>
            <span>Blue Line</span>
            <span>Green Line</span>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="text-center">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">
          Book Your Metro Ticket
        </h1>
        <p className="text-gray-600 mb-8 max-w-md">
          Experience seamless metro travel in Hyderabad. Book your tickets online and skip the queue.
        </p>
        
        <Link
          to="/book"
          className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-xl shadow-lg hover:bg-blue-700 hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300"
        >
          <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Book Ticket
        </Link>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 max-w-4xl">
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Quick Booking</h3>
          <p className="text-gray-600 text-sm">Book your tickets in seconds with our easy-to-use interface</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300">
          <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Secure Payments</h3>
          <p className="text-gray-600 text-sm">Safe and secure payment processing for all transactions</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 hover:shadow-lg transition-shadow duration-300">
          <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mb-4">
            <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Digital Tickets</h3>
          <p className="text-gray-600 text-sm">Access your tickets anytime, anywhere on your device</p>
        </div>
      </div>
    </div>
  );
};

export default Home;