import { Flight, FlightSearchParams, FlightSearchResult } from '../types/Flight';

export class FlightService {
  private static instance: FlightService;
  private flights: Flight[] = [];
  private searchCache: Map<string, FlightSearchResult> = new Map();

  private constructor() {
    this.initializeMockData();
  }

  public static getInstance(): FlightService {
    if (!FlightService.instance) {
      FlightService.instance = new FlightService();
    }
    return FlightService.instance;
  }

  private initializeMockData(): void {
    // Initialize with realistic flight data
    this.flights = [
      {
        id: 'FL001',
        airline: 'Delta Airlines',
        flightNumber: 'DL 123',
        departure: 'JFK',
        arrival: 'LHR',
        departureTime: '08:30',
        arrivalTime: '20:45',
        departureDate: '2024-03-15',
        arrivalDate: '2024-03-16',
        duration: '7h 15m',
        price: 899,
        stops: 0,
        aircraft: 'Boeing 777-200',
        availableSeats: 45,
        class: 'Economy',
        baggage: '1 checked bag included',
        amenities: ['WiFi', 'Entertainment', 'Meals']
      },
      {
        id: 'FL002',
        airline: 'British Airways',
        flightNumber: 'BA 456',
        departure: 'JFK',
        arrival: 'LHR',
        departureTime: '14:20',
        arrivalTime: '01:35',
        departureDate: '2024-03-15',
        arrivalDate: '2024-03-16',
        duration: '6h 15m',
        price: 1299,
        stops: 0,
        aircraft: 'Airbus A350',
        availableSeats: 23,
        class: 'Business',
        baggage: '2 checked bags included',
        amenities: ['WiFi', 'Entertainment', 'Premium Meals', 'Lounge Access']
      },
      {
        id: 'FL003',
        airline: 'American Airlines',
        flightNumber: 'AA 789',
        departure: 'LAX',
        arrival: 'NRT',
        departureTime: '11:45',
        arrivalTime: '16:30',
        departureDate: '2024-03-20',
        arrivalDate: '2024-03-21',
        duration: '11h 45m',
        price: 1150,
        stops: 0,
        aircraft: 'Boeing 787-9',
        availableSeats: 67,
        class: 'Economy',
        baggage: '1 checked bag included',
        amenities: ['WiFi', 'Entertainment', 'Meals']
      }
    ];
  }

  public async searchFlights(params: FlightSearchParams): Promise<FlightSearchResult> {
    const cacheKey = this.generateCacheKey(params);
    
    // Check cache first
    if (this.searchCache.has(cacheKey)) {
      return this.searchCache.get(cacheKey)!;
    }

    // Simulate API delay
    await this.delay(800);

    let results = [...this.flights];

    // Apply filters
    results = this.applyFilters(results, params);

    // Apply sorting
    results = this.applySorting(results, params.sortBy || 'price');

    // Calculate pricing with dynamic pricing logic
    results = this.applyDynamicPricing(results, params);

    const searchResult: FlightSearchResult = {
      flights: results,
      totalResults: results.length,
      searchParams: params,
      filters: this.generateAvailableFilters(results),
      priceRange: this.calculatePriceRange(results),
      searchId: this.generateSearchId()
    };

    // Cache the result
    this.searchCache.set(cacheKey, searchResult);

    return searchResult;
  }

  private applyFilters(flights: Flight[], params: FlightSearchParams): Flight[] {
    return flights.filter(flight => {
      // Origin/Destination filter
      if (params.origin && flight.departure !== params.origin) return false;
      if (params.destination && flight.arrival !== params.destination) return false;

      // Date filter
      if (params.departureDate && flight.departureDate !== params.departureDate) return false;

      // Price range filter
      if (params.maxPrice && flight.price > params.maxPrice) return false;
      if (params.minPrice && flight.price < params.minPrice) return false;

      // Stops filter
      if (params.maxStops !== undefined && flight.stops > params.maxStops) return false;

      // Airlines filter
      if (params.airlines && params.airlines.length > 0) {
        if (!params.airlines.includes(flight.airline)) return false;
      }

      // Class filter
      if (params.class && flight.class !== params.class) return false;

      return true;
    });
  }

  private applySorting(flights: Flight[], sortBy: string): Flight[] {
    return flights.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.price - b.price;
        case 'duration':
          return this.parseDuration(a.duration) - this.parseDuration(b.duration);
        case 'departure':
          return a.departureTime.localeCompare(b.departureTime);
        case 'arrival':
          return a.arrivalTime.localeCompare(b.arrivalTime);
        default:
          return 0;
      }
    });
  }

  private applyDynamicPricing(flights: Flight[], params: FlightSearchParams): Flight[] {
    return flights.map(flight => {
      let adjustedPrice = flight.price;

      // Peak season pricing (summer months)
      const departureMonth = new Date(flight.departureDate).getMonth();
      if (departureMonth >= 5 && departureMonth <= 8) {
        adjustedPrice *= 1.2;
      }

      // Weekend pricing
      const departureDay = new Date(flight.departureDate).getDay();
      if (departureDay === 0 || departureDay === 6) {
        adjustedPrice *= 1.1;
      }

      // Demand-based pricing (fewer available seats = higher price)
      if (flight.availableSeats < 20) {
        adjustedPrice *= 1.15;
      } else if (flight.availableSeats < 50) {
        adjustedPrice *= 1.05;
      }

      // Early booking discount
      const daysUntilDeparture = this.calculateDaysUntilDeparture(flight.departureDate);
      if (daysUntilDeparture > 60) {
        adjustedPrice *= 0.9;
      } else if (daysUntilDeparture < 7) {
        adjustedPrice *= 1.3; // Last minute premium
      }

      return {
        ...flight,
        price: Math.round(adjustedPrice),
        originalPrice: flight.price
      };
    });
  }

  private generateAvailableFilters(flights: Flight[]) {
    const airlines = [...new Set(flights.map(f => f.airline))];
    const stops = [...new Set(flights.map(f => f.stops))].sort();
    const classes = [...new Set(flights.map(f => f.class))];

    return {
      airlines,
      stops,
      classes,
      priceRange: this.calculatePriceRange(flights)
    };
  }

  private calculatePriceRange(flights: Flight[]): { min: number; max: number } {
    if (flights.length === 0) return { min: 0, max: 0 };
    
    const prices = flights.map(f => f.price);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };
  }

  private parseDuration(duration: string): number {
    const match = duration.match(/(\d+)h\s*(\d+)?m?/);
    if (!match) return 0;
    
    const hours = parseInt(match[1]) || 0;
    const minutes = parseInt(match[2]) || 0;
    return hours * 60 + minutes;
  }

  private calculateDaysUntilDeparture(departureDate: string): number {
    const departure = new Date(departureDate);
    const today = new Date();
    const diffTime = departure.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private generateCacheKey(params: FlightSearchParams): string {
    return JSON.stringify(params);
  }

  private generateSearchId(): string {
    return 'search_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Get flight by ID
  public async getFlightById(id: string): Promise<Flight | null> {
    await this.delay(200);
    return this.flights.find(flight => flight.id === id) || null;
  }

  // Check seat availability
  public async checkSeatAvailability(flightId: string, seats: number): Promise<boolean> {
    const flight = await this.getFlightById(flightId);
    return flight ? flight.availableSeats >= seats : false;
  }

  // Reserve seats (temporary hold)
  public async reserveSeats(flightId: string, seats: number): Promise<{ success: boolean; reservationId?: string }> {
    const flight = this.flights.find(f => f.id === flightId);
    
    if (!flight || flight.availableSeats < seats) {
      return { success: false };
    }

    // Temporarily reduce available seats
    flight.availableSeats -= seats;

    const reservationId = 'res_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

    // Set timeout to release seats if not confirmed within 15 minutes
    setTimeout(() => {
      this.releaseReservation(flightId, seats);
    }, 15 * 60 * 1000);

    return { success: true, reservationId };
  }

  private releaseReservation(flightId: string, seats: number): void {
    const flight = this.flights.find(f => f.id === flightId);
    if (flight) {
      flight.availableSeats += seats;
    }
  }

  // Get popular destinations
  public getPopularDestinations(): string[] {
    const destinations = this.flights.map(f => f.arrival);
    const destinationCounts = destinations.reduce((acc, dest) => {
      acc[dest] = (acc[dest] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(destinationCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([dest]) => dest);
  }

  // Get flight recommendations based on user preferences
  public async getRecommendations(userPreferences: any): Promise<Flight[]> {
    await this.delay(300);
    
    // Simple recommendation logic based on price preference and past bookings
    let recommendations = [...this.flights];

    if (userPreferences.budgetRange) {
      recommendations = recommendations.filter(f => 
        f.price >= userPreferences.budgetRange.min && 
        f.price <= userPreferences.budgetRange.max
      );
    }

    if (userPreferences.preferredAirlines) {
      recommendations = recommendations.filter(f => 
        userPreferences.preferredAirlines.includes(f.airline)
      );
    }

    return recommendations.slice(0, 5);
  }
}
