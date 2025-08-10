import React, { useState } from 'react';
import { useHistory, useLocation } from 'react-router-dom';
import FlightCard from '../components/FlightCard';
import HotelCard from '../components/HotelCard';

type LocationState = {
  origin?: string;
  destination?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  searchType?: 'flights' | 'hotels';
};

const ItineraryPage: React.FC = () => {
  const location = useLocation<LocationState>();
  const history = useHistory();
  const { origin, destination, checkIn, checkOut, guests, searchType } = location.state || {};
  const [selectedTab, setSelectedTab] = useState<'results' | 'trips'>('results');

  // Mock data for demonstration
  const mockFlights = [
    {
      id: '1',
      airline: 'Delta Airlines',
      flightNumber: 'DL 123',
      departure: 'JFK',
      arrival: 'LHR',
      departureTime: '08:30',
      arrivalTime: '20:45',
      duration: '7h 15m',
      price: 899,
      stops: 0
    },
    {
      id: '2',
      airline: 'American Airlines',
      flightNumber: 'AA 456',
      departure: 'JFK',
      arrival: 'LHR',
      departureTime: '14:20',
      arrivalTime: '02:15+1',
      duration: '6h 55m',
      price: 759,
      stops: 0
    },
    {
      id: '3',
      airline: 'United Airlines',
      flightNumber: 'UA 789',
      departure: 'JFK',
      arrival: 'LHR',
      departureTime: '22:10',
      arrivalTime: '10:30+1',
      duration: '7h 20m',
      price: 679,
      stops: 1
    }
  ];

  const mockHotels = [
    {
      id: '1',
      name: 'The Ritz London',
      location: 'Piccadilly, London',
      rating: 5,
      price: 450,
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      amenities: ['Free WiFi', 'Spa', 'Restaurant', 'Gym'],
      description: 'Luxury hotel in the heart of London with exceptional service and elegant rooms.'
    },
    {
      id: '2',
      name: 'Covent Garden Hotel',
      location: 'Covent Garden, London',
      rating: 4,
      price: 320,
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      amenities: ['Free WiFi', 'Restaurant', 'Bar', 'Concierge'],
      description: 'Boutique hotel with unique character in the vibrant Covent Garden area.'
    },
    {
      id: '3',
      name: 'Premier Inn London',
      location: 'Tower Bridge, London',
      rating: 3,
      price: 120,
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
      amenities: ['Free WiFi', 'Restaurant', 'Parking'],
      description: 'Comfortable and affordable accommodation near Tower Bridge.'
    }
  ];

  const hasSearchParams = origin || destination || checkIn;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {hasSearchParams ? 'Search Results' : 'My Trips'}
          </h1>
          {hasSearchParams && (
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
              {origin && <span className="flex items-center"><strong>From:</strong> {origin}</span>}
              {destination && <span className="flex items-center"><strong>To:</strong> {destination}</span>}
              {checkIn && <span className="flex items-center"><strong>Check-in:</strong> {checkIn}</span>}
              {checkOut && <span className="flex items-center"><strong>Check-out:</strong> {checkOut}</span>}
              {guests && <span className="flex items-center"><strong>Guests:</strong> {guests}</span>}
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setSelectedTab('results')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  selectedTab === 'results'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {hasSearchParams ? 'Search Results' : 'Browse'}
              </button>
              <button
                onClick={() => setSelectedTab('trips')}
                className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                  selectedTab === 'trips'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Trips
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        {selectedTab === 'results' ? (
          <div>
            {(!searchType || searchType === 'flights') && (
              <div className="mb-12">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Flights</h2>
                  <div className="flex items-center space-x-4">
                    <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option>Sort by Price</option>
                      <option>Sort by Duration</option>
                      <option>Sort by Departure</option>
                    </select>
                  </div>
                </div>
                <div className="grid gap-6">
                  {mockFlights.map((flight) => (
                    <FlightCard
                      key={flight.id}
                      flight={flight}
                      onSelect={(selected) =>
                        history.push({ pathname: '/booking', state: { type: 'flight', item: selected } })
                      }
                    />
                  ))}
                </div>
              </div>
            )}

            {(!searchType || searchType === 'hotels') && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Hotels</h2>
                  <div className="flex items-center space-x-4">
                    <select className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                      <option>Sort by Price</option>
                      <option>Sort by Rating</option>
                      <option>Sort by Distance</option>
                    </select>
                  </div>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mockHotels.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      onSelect={(selected) =>
                        history.push({ pathname: '/booking', state: { type: 'hotel', item: selected } })
                      }
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No trips yet</h3>
            <p className="text-gray-600 mb-6">Start planning your next adventure by searching for flights and hotels.</p>
            <button
              onClick={() => history.push('/')}
              className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
            >
              Plan a Trip
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ItineraryPage;


