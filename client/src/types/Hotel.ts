export interface Hotel {
  id: string;
  name: string;
  location: string;
  address: string;
  rating: number;
  reviewCount: number;
  pricePerNight: number;
  originalPrice?: number;
  images: string[];
  amenities: string[];
  description: string;
  checkInTime: string;
  checkOutTime: string;
  cancellationPolicy: string;
  rooms: Room[];
  coordinates: { lat: number; lng: number };
  distanceFromCenter: number;
  nearbyAttractions: string[];
}

export interface Room {
  id: string;
  type: string;
  price: number;
  maxOccupancy: number;
  size: string;
  amenities: string[];
  available: number;
}

export interface HotelSearchParams {
  location?: string;
  checkInDate?: string;
  checkOutDate?: string;
  guests?: number;
  rooms?: number;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  amenities?: string[];
  sortBy?: 'price' | 'rating' | 'distance' | 'popularity';
}

export interface HotelSearchResult {
  hotels: Hotel[];
  totalResults: number;
  searchParams: HotelSearchParams;
  filters: {
    amenities: string[];
    ratings: number[];
    priceRange: { min: number; max: number };
  };
  priceRange: { min: number; max: number };
  searchId: string;
}

export interface HotelBooking {
  id: string;
  hotelId: string;
  hotel: Hotel;
  roomId: string;
  room: Room;
  checkInDate: string;
  checkOutDate: string;
  guests: Guest[];
  totalPrice: number;
  nights: number;
  bookingDate: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  confirmationCode: string;
  specialRequests?: string[];
}

export interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  isMainGuest: boolean;
}

export interface HotelReview {
  id: string;
  hotelId: string;
  guestName: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
  helpful: number;
}

export interface HotelAmenity {
  id: string;
  name: string;
  category: 'general' | 'room' | 'bathroom' | 'entertainment' | 'business' | 'accessibility';
  icon: string;
  description?: string;
}
