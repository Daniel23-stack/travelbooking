export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  departureTime: string;
  arrivalTime: string;
  departureDate: string;
  arrivalDate: string;
  duration: string;
  price: number;
  originalPrice?: number;
  stops: number;
  aircraft: string;
  availableSeats: number;
  class: 'Economy' | 'Premium Economy' | 'Business' | 'First';
  baggage: string;
  amenities: string[];
}

export interface FlightSearchParams {
  origin?: string;
  destination?: string;
  departureDate?: string;
  returnDate?: string;
  passengers?: number;
  class?: 'Economy' | 'Premium Economy' | 'Business' | 'First';
  minPrice?: number;
  maxPrice?: number;
  maxStops?: number;
  airlines?: string[];
  sortBy?: 'price' | 'duration' | 'departure' | 'arrival';
  tripType?: 'oneWay' | 'roundTrip';
}

export interface FlightSearchResult {
  flights: Flight[];
  totalResults: number;
  searchParams: FlightSearchParams;
  filters: {
    airlines: string[];
    stops: number[];
    classes: string[];
    priceRange: { min: number; max: number };
  };
  priceRange: { min: number; max: number };
  searchId: string;
}

export interface FlightBooking {
  id: string;
  flightId: string;
  flight: Flight;
  passengers: Passenger[];
  totalPrice: number;
  bookingDate: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  confirmationCode: string;
  seatSelections?: SeatSelection[];
}

export interface Passenger {
  id: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  email: string;
  phone: string;
  passportNumber?: string;
  nationality?: string;
  specialRequests?: string[];
}

export interface SeatSelection {
  passengerId: string;
  seatNumber: string;
  seatType: 'window' | 'middle' | 'aisle';
  extraFee: number;
}

export interface Airport {
  code: string;
  name: string;
  city: string;
  country: string;
  timezone: string;
}

export interface FlightStatus {
  flightId: string;
  status: 'scheduled' | 'delayed' | 'boarding' | 'departed' | 'arrived' | 'cancelled';
  actualDepartureTime?: string;
  actualArrivalTime?: string;
  gate?: string;
  terminal?: string;
  delay?: number; // in minutes
  reason?: string;
}
