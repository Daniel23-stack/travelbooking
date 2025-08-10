export type Flight = {
  id: string;
  airline: string;
  flightNumber: string;
  departure: string;
  arrival: string;
  price: number;
};

export type Hotel = {
  id: string;
  name: string;
  location: string;
  checkIn: string;
  checkOut: string;
  price: number;
};

export type Itinerary = {
  id: string;
  userId: string;
  flights: Flight[];
  hotels: Hotel[];
  createdAt: string;
  updatedAt: string;
};

const userIdToItineraries: Record<string, Itinerary[]> = {};

function createId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getItinerariesByUserId(userId: string): Itinerary[] {
  return userIdToItineraries[userId] || [];
}

export function createItinerary(
  userId: string,
  flights: Omit<Flight, 'id'>[] = [],
  hotels: Omit<Hotel, 'id'>[] = []
): Itinerary {
  const now = new Date().toISOString();
  const itinerary: Itinerary = {
    id: createId('it'),
    userId,
    flights: flights.map((f) => ({ ...f, id: createId('f') })),
    hotels: hotels.map((h) => ({ ...h, id: createId('h') })),
    createdAt: now,
    updatedAt: now,
  };
  userIdToItineraries[userId] = [itinerary, ...(userIdToItineraries[userId] || [])];
  return itinerary;
}

export function updateItinerary(
  itineraryId: string,
  userId: string,
  flights?: Omit<Flight, 'id'>[],
  hotels?: Omit<Hotel, 'id'>[]
): Itinerary | null {
  const list = userIdToItineraries[userId] || [];
  const idx = list.findIndex((it) => it.id === itineraryId);
  if (idx === -1) return null;
  const current = list[idx];
  const updated: Itinerary = {
    ...current,
    flights: flights ? flights.map((f) => ({ ...f, id: createId('f') })) : current.flights,
    hotels: hotels ? hotels.map((h) => ({ ...h, id: createId('h') })) : current.hotels,
    updatedAt: new Date().toISOString(),
  };
  list[idx] = updated;
  return updated;
}

export function deleteItinerary(itineraryId: string, userId: string): boolean {
  const list = userIdToItineraries[userId] || [];
  const before = list.length;
  userIdToItineraries[userId] = list.filter((it) => it.id !== itineraryId);
  return userIdToItineraries[userId].length < before;
}

export function searchFlights(origin: string, destination: string, date: string): Flight[] {
  // Simple mock data; in real implementation, call external providers
  return [
    {
      id: createId('f'),
      airline: 'DemoAir',
      flightNumber: 'DA123',
      departure: `${origin} ${date} 08:00`,
      arrival: `${destination} ${date} 12:00`,
      price: 399,
    },
  ];
}

export function searchHotels(location: string, checkIn: string, checkOut: string): Hotel[] {
  return [
    {
      id: createId('h'),
      name: 'Sample Hotel',
      location,
      checkIn,
      checkOut,
      price: 129,
    },
  ];
}


