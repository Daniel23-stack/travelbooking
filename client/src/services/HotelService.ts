import { Hotel, HotelSearchParams, HotelSearchResult, Room } from '../types/Hotel';

export class HotelService {
  private static instance: HotelService;
  private hotels: Hotel[] = [];
  private searchCache: Map<string, HotelSearchResult> = new Map();

  private constructor() {
    this.initializeMockData();
  }

  public static getInstance(): HotelService {
    if (!HotelService.instance) {
      HotelService.instance = new HotelService();
    }
    return HotelService.instance;
  }

  private initializeMockData(): void {
    this.hotels = [
      {
        id: 'HTL001',
        name: 'The Grand Plaza Hotel',
        location: 'New York, NY',
        address: '768 5th Avenue, New York, NY 10019',
        rating: 4.5,
        reviewCount: 2847,
        pricePerNight: 299,
        images: [
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800'
        ],
        amenities: ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Room Service', 'Concierge'],
        description: 'Luxury hotel in the heart of Manhattan with stunning city views and world-class amenities.',
        checkInTime: '15:00',
        checkOutTime: '11:00',
        cancellationPolicy: 'Free cancellation until 24 hours before check-in',
        rooms: [
          {
            id: 'RM001',
            type: 'Standard King',
            price: 299,
            maxOccupancy: 2,
            size: '350 sq ft',
            amenities: ['King Bed', 'City View', 'WiFi', 'Mini Bar'],
            available: 5
          },
          {
            id: 'RM002',
            type: 'Deluxe Suite',
            price: 499,
            maxOccupancy: 4,
            size: '650 sq ft',
            amenities: ['King Bed', 'Sofa Bed', 'City View', 'WiFi', 'Mini Bar', 'Kitchenette'],
            available: 2
          }
        ],
        coordinates: { lat: 40.7614, lng: -73.9776 },
        distanceFromCenter: 0.5,
        nearbyAttractions: ['Central Park', 'Times Square', 'Broadway Theater District']
      },
      {
        id: 'HTL002',
        name: 'Seaside Resort & Spa',
        location: 'Miami Beach, FL',
        address: '1901 Collins Avenue, Miami Beach, FL 33139',
        rating: 4.2,
        reviewCount: 1923,
        pricePerNight: 189,
        images: [
          'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800',
          'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800'
        ],
        amenities: ['Beach Access', 'Pool', 'Spa', 'Restaurant', 'Bar', 'WiFi', 'Parking'],
        description: 'Beachfront resort with direct ocean access and tropical paradise vibes.',
        checkInTime: '16:00',
        checkOutTime: '11:00',
        cancellationPolicy: 'Free cancellation until 48 hours before check-in',
        rooms: [
          {
            id: 'RM003',
            type: 'Ocean View',
            price: 189,
            maxOccupancy: 2,
            size: '400 sq ft',
            amenities: ['Queen Bed', 'Ocean View', 'Balcony', 'WiFi', 'Mini Fridge'],
            available: 8
          },
          {
            id: 'RM004',
            type: 'Beachfront Suite',
            price: 349,
            maxOccupancy: 4,
            size: '750 sq ft',
            amenities: ['King Bed', 'Sofa Bed', 'Ocean View', 'Large Balcony', 'WiFi', 'Kitchenette'],
            available: 3
          }
        ],
        coordinates: { lat: 25.7907, lng: -80.1300 },
        distanceFromCenter: 2.1,
        nearbyAttractions: ['South Beach', 'Art Deco District', 'Lincoln Road']
      },
      {
        id: 'HTL003',
        name: 'Mountain Lodge Retreat',
        location: 'Aspen, CO',
        address: '315 E Dean St, Aspen, CO 81611',
        rating: 4.7,
        reviewCount: 1456,
        pricePerNight: 425,
        images: [
          'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
          'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800'
        ],
        amenities: ['Ski Access', 'Fireplace', 'Hot Tub', 'Restaurant', 'Bar', 'WiFi', 'Spa'],
        description: 'Cozy mountain retreat with ski-in/ski-out access and breathtaking alpine views.',
        checkInTime: '15:00',
        checkOutTime: '12:00',
        cancellationPolicy: 'Free cancellation until 72 hours before check-in',
        rooms: [
          {
            id: 'RM005',
            type: 'Mountain View',
            price: 425,
            maxOccupancy: 2,
            size: '450 sq ft',
            amenities: ['King Bed', 'Mountain View', 'Fireplace', 'WiFi', 'Mini Bar'],
            available: 4
          }
        ],
        coordinates: { lat: 39.1911, lng: -106.8175 },
        distanceFromCenter: 0.8,
        nearbyAttractions: ['Aspen Mountain', 'Maroon Bells', 'Downtown Aspen']
      }
    ];
  }

  public async searchHotels(params: HotelSearchParams): Promise<HotelSearchResult> {
    const cacheKey = this.generateCacheKey(params);
    
    if (this.searchCache.has(cacheKey)) {
      return this.searchCache.get(cacheKey)!;
    }

    await this.delay(600);

    let results = [...this.hotels];

    // Apply filters
    results = this.applyFilters(results, params);

    // Apply sorting
    results = this.applySorting(results, params.sortBy || 'price');

    // Apply dynamic pricing
    results = this.applyDynamicPricing(results, params);

    const searchResult: HotelSearchResult = {
      hotels: results,
      totalResults: results.length,
      searchParams: params,
      filters: this.generateAvailableFilters(results),
      priceRange: this.calculatePriceRange(results),
      searchId: this.generateSearchId()
    };

    this.searchCache.set(cacheKey, searchResult);
    return searchResult;
  }

  private applyFilters(hotels: Hotel[], params: HotelSearchParams): Hotel[] {
    return hotels.filter(hotel => {
      // Location filter
      if (params.location && !hotel.location.toLowerCase().includes(params.location.toLowerCase())) {
        return false;
      }

      // Price range filter
      if (params.maxPrice && hotel.pricePerNight > params.maxPrice) return false;
      if (params.minPrice && hotel.pricePerNight < params.minPrice) return false;

      // Rating filter
      if (params.minRating && hotel.rating < params.minRating) return false;

      // Amenities filter
      if (params.amenities && params.amenities.length > 0) {
        const hasAllAmenities = params.amenities.every(amenity => 
          hotel.amenities.includes(amenity)
        );
        if (!hasAllAmenities) return false;
      }

      // Guest capacity filter
      if (params.guests) {
        const hasCapacity = hotel.rooms.some(room => room.maxOccupancy >= params.guests!);
        if (!hasCapacity) return false;
      }

      return true;
    });
  }

  private applySorting(hotels: Hotel[], sortBy: string): Hotel[] {
    return hotels.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return a.pricePerNight - b.pricePerNight;
        case 'rating':
          return b.rating - a.rating;
        case 'distance':
          return a.distanceFromCenter - b.distanceFromCenter;
        case 'popularity':
          return b.reviewCount - a.reviewCount;
        default:
          return 0;
      }
    });
  }

  private applyDynamicPricing(hotels: Hotel[], params: HotelSearchParams): Hotel[] {
    return hotels.map(hotel => {
      let adjustedPrice = hotel.pricePerNight;

      // Seasonal pricing
      if (params.checkInDate) {
        const checkInMonth = new Date(params.checkInDate).getMonth();
        // Peak season (summer and winter holidays)
        if ((checkInMonth >= 5 && checkInMonth <= 8) || checkInMonth === 11 || checkInMonth === 0) {
          adjustedPrice *= 1.3;
        }
      }

      // Weekend pricing
      if (params.checkInDate) {
        const checkInDay = new Date(params.checkInDate).getDay();
        if (checkInDay === 5 || checkInDay === 6) { // Friday or Saturday
          adjustedPrice *= 1.2;
        }
      }

      // Demand-based pricing
      const totalAvailableRooms = hotel.rooms.reduce((sum, room) => sum + room.available, 0);
      if (totalAvailableRooms < 5) {
        adjustedPrice *= 1.25;
      } else if (totalAvailableRooms < 10) {
        adjustedPrice *= 1.1;
      }

      // Early booking discount
      if (params.checkInDate) {
        const daysUntilCheckIn = this.calculateDaysUntilCheckIn(params.checkInDate);
        if (daysUntilCheckIn > 30) {
          adjustedPrice *= 0.85;
        } else if (daysUntilCheckIn < 3) {
          adjustedPrice *= 1.4; // Last minute premium
        }
      }

      return {
        ...hotel,
        pricePerNight: Math.round(adjustedPrice),
        originalPrice: hotel.pricePerNight
      };
    });
  }

  private generateAvailableFilters(hotels: Hotel[]) {
    const amenities = [...new Set(hotels.flatMap(h => h.amenities))];
    const ratings = [...new Set(hotels.map(h => Math.floor(h.rating)))].sort((a, b) => b - a);
    
    return {
      amenities,
      ratings,
      priceRange: this.calculatePriceRange(hotels)
    };
  }

  private calculatePriceRange(hotels: Hotel[]): { min: number; max: number } {
    if (hotels.length === 0) return { min: 0, max: 0 };
    
    const prices = hotels.map(h => h.pricePerNight);
    return {
      min: Math.min(...prices),
      max: Math.max(...prices)
    };
  }

  private calculateDaysUntilCheckIn(checkInDate: string): number {
    const checkIn = new Date(checkInDate);
    const today = new Date();
    const diffTime = checkIn.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  private generateCacheKey(params: HotelSearchParams): string {
    return JSON.stringify(params);
  }

  private generateSearchId(): string {
    return 'hotel_search_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Get hotel by ID
  public async getHotelById(id: string): Promise<Hotel | null> {
    await this.delay(200);
    return this.hotels.find(hotel => hotel.id === id) || null;
  }

  // Check room availability
  public async checkRoomAvailability(
    hotelId: string, 
    roomType: string, 
    checkIn: string, 
    checkOut: string,
    rooms: number
  ): Promise<boolean> {
    const hotel = await this.getHotelById(hotelId);
    if (!hotel) return false;

    const room = hotel.rooms.find(r => r.type === roomType);
    return room ? room.available >= rooms : false;
  }

  // Get room recommendations based on preferences
  public async getRoomRecommendations(
    hotelId: string, 
    preferences: { budget?: number; amenities?: string[]; occupancy?: number }
  ): Promise<Room[]> {
    const hotel = await this.getHotelById(hotelId);
    if (!hotel) return [];

    let recommendations = [...hotel.rooms];

    if (preferences.budget) {
      recommendations = recommendations.filter(room => room.price <= preferences.budget!);
    }

    if (preferences.occupancy) {
      recommendations = recommendations.filter(room => room.maxOccupancy >= preferences.occupancy!);
    }

    if (preferences.amenities) {
      recommendations = recommendations.filter(room => 
        preferences.amenities!.some(amenity => room.amenities.includes(amenity))
      );
    }

    return recommendations.sort((a, b) => a.price - b.price);
  }

  // Get popular destinations
  public getPopularDestinations(): string[] {
    const locations = this.hotels.map(h => h.location);
    return [...new Set(locations)];
  }

  // Calculate total stay cost
  public calculateStayCost(
    pricePerNight: number, 
    checkIn: string, 
    checkOut: string, 
    rooms: number = 1
  ): { nights: number; totalCost: number; avgPerNight: number } {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    
    const totalCost = pricePerNight * nights * rooms;
    
    return {
      nights,
      totalCost,
      avgPerNight: pricePerNight
    };
  }
}
