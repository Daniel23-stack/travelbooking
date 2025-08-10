import {
  createItinerary as createIt,
  updateItinerary as updateIt,
  deleteItinerary as deleteIt,
  getItinerariesByUserId,
  searchFlights,
  searchHotels,
} from './models/memoryStore';

export const resolvers = {
  Query: {
    health: () => 'ok',
    flights: (_: unknown, args: { origin: string; destination: string; date: string }) =>
      searchFlights(args.origin, args.destination, args.date),
    hotels: (_: unknown, args: { location: string; checkIn: string; checkOut: string }) =>
      searchHotels(args.location, args.checkIn, args.checkOut),
    itineraries: (_: unknown, args: { userId: string }) => getItinerariesByUserId(args.userId),
  },
  Mutation: {
    createItinerary: (
      _: unknown,
      args: { userId: string; itineraryInput: { flights?: any[]; hotels?: any[] } }
    ) => createIt(args.userId, args.itineraryInput.flights, args.itineraryInput.hotels),
    updateItinerary: (
      _: unknown,
      args: { itineraryId: string; itineraryInput: { flights?: any[]; hotels?: any[] }; userId?: string }
    ) => updateIt(args.itineraryId, args.userId || 'unknown', args.itineraryInput.flights, args.itineraryInput.hotels),
    deleteItinerary: (_: unknown, args: { itineraryId: string; userId?: string }) =>
      deleteIt(args.itineraryId, args.userId || 'unknown'),
  },
};


