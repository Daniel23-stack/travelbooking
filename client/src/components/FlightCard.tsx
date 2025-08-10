import React from 'react';

interface FlightCardProps {
  flight: {
    id: string;
    airline: string;
    flightNumber: string;
    departure: string;
    arrival: string;
    departureTime: string;
    arrivalTime: string;
    duration: string;
    price: number;
    stops?: number;
  };
  onSelect?: (flight: any) => void;
}

const FlightCard: React.FC<FlightCardProps> = ({ flight, onSelect }) => {
  return (
    <div className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden group">
      <div className="p-6">
        {/* Airline and Flight Number */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">{flight.airline}</h3>
              <p className="text-sm text-gray-500">{flight.flightNumber}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">${flight.price}</p>
            <p className="text-sm text-gray-500">per person</p>
          </div>
        </div>

        {/* Flight Route */}
        <div className="flex items-center justify-between mb-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{flight.departureTime}</p>
            <p className="text-sm text-gray-500 font-medium">{flight.departure}</p>
          </div>
          
          <div className="flex-1 mx-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center">
                <div className="bg-white px-3">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </div>
              </div>
            </div>
            <div className="text-center mt-2">
              <p className="text-xs text-gray-500">{flight.duration}</p>
              {flight.stops !== undefined && (
                <p className="text-xs text-gray-500">
                  {flight.stops === 0 ? 'Direct' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
                </p>
              )}
            </div>
          </div>

          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{flight.arrivalTime}</p>
            <p className="text-sm text-gray-500 font-medium">{flight.arrival}</p>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => onSelect?.(flight)}
          className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform group-hover:scale-105 focus:ring-4 focus:ring-blue-300 focus:outline-none"
        >
          Select Flight
        </button>
      </div>
    </div>
  );
};

export default FlightCard;
