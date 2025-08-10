import { FlightBooking, HotelBooking, Booking, BookingStep, BookingValidation } from '../types/Booking';
import { FlightService } from './FlightService';
import { HotelService } from './HotelService';
import { PaymentService } from './PaymentService';
import { NotificationService } from './NotificationService';

export class BookingService {
  private static instance: BookingService;
  private bookings: Map<string, Booking> = new Map();
  private flightService: FlightService;
  private hotelService: HotelService;
  private paymentService: PaymentService;
  private notificationService: NotificationService;

  private constructor() {
    this.flightService = FlightService.getInstance();
    this.hotelService = HotelService.getInstance();
    this.paymentService = PaymentService.getInstance();
    this.notificationService = NotificationService.getInstance();
  }

  public static getInstance(): BookingService {
    if (!BookingService.instance) {
      BookingService.instance = new BookingService();
    }
    return BookingService.instance;
  }

  // Start a new booking process
  public async startBooking(type: 'flight' | 'hotel' | 'package'): Promise<{ bookingId: string; currentStep: BookingStep }> {
    const bookingId = this.generateBookingId();
    
    const booking: Booking = {
      id: bookingId,
      type,
      status: 'draft',
      currentStep: 'selection',
      steps: this.getBookingSteps(type),
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 minutes
      data: {},
      validations: {},
      totalPrice: 0
    };

    this.bookings.set(bookingId, booking);

    // Set expiration timer
    setTimeout(() => {
      this.expireBooking(bookingId);
    }, 30 * 60 * 1000);

    return {
      bookingId,
      currentStep: booking.currentStep
    };
  }

  // Update booking data for current step
  public async updateBookingStep(
    bookingId: string, 
    stepData: any
  ): Promise<{ success: boolean; nextStep?: BookingStep; validationErrors?: string[] }> {
    const booking = this.bookings.get(bookingId);
    
    if (!booking || booking.status === 'expired') {
      return { success: false, validationErrors: ['Booking not found or expired'] };
    }

    // Validate current step data
    const validation = await this.validateStepData(booking.currentStep, stepData, booking.type);
    
    if (!validation.isValid) {
      return { success: false, validationErrors: validation.errors };
    }

    // Update booking data
    booking.data[booking.currentStep] = stepData;
    booking.validations[booking.currentStep] = validation;

    // Calculate pricing if needed
    if (booking.currentStep === 'selection' || booking.currentStep === 'customization') {
      await this.calculateTotalPrice(booking);
    }

    // Move to next step
    const nextStep = this.getNextStep(booking);
    if (nextStep) {
      booking.currentStep = nextStep;
    }

    booking.updatedAt = new Date().toISOString();

    return {
      success: true,
      nextStep: booking.currentStep
    };
  }

  // Get booking details
  public getBooking(bookingId: string): Booking | null {
    return this.bookings.get(bookingId) || null;
  }

  // Complete booking and process payment
  public async completeBooking(bookingId: string, paymentDetails: any): Promise<{
    success: boolean;
    confirmationCode?: string;
    error?: string;
  }> {
    const booking = this.bookings.get(bookingId);
    
    if (!booking || booking.status === 'expired') {
      return { success: false, error: 'Booking not found or expired' };
    }

    if (booking.currentStep !== 'payment') {
      return { success: false, error: 'Booking not ready for payment' };
    }

    try {
      // Process payment
      const paymentResult = await this.paymentService.processPayment({
        amount: booking.totalPrice,
        currency: 'USD',
        paymentMethod: paymentDetails,
        bookingId: booking.id
      });

      if (!paymentResult.success) {
        return { success: false, error: paymentResult.error };
      }

      // Reserve inventory
      const reservationResult = await this.reserveInventory(booking);
      
      if (!reservationResult.success) {
        // Refund payment if reservation fails
        await this.paymentService.refundPayment(paymentResult.transactionId!);
        return { success: false, error: reservationResult.error };
      }

      // Generate confirmation code
      const confirmationCode = this.generateConfirmationCode();

      // Update booking status
      booking.status = 'confirmed';
      booking.confirmationCode = confirmationCode;
      booking.paymentTransactionId = paymentResult.transactionId;
      booking.confirmedAt = new Date().toISOString();

      // Send confirmation notifications
      await this.sendConfirmationNotifications(booking);

      return {
        success: true,
        confirmationCode
      };

    } catch (error) {
      console.error('Booking completion error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }

  // Cancel booking
  public async cancelBooking(bookingId: string, reason?: string): Promise<{
    success: boolean;
    refundAmount?: number;
    error?: string;
  }> {
    const booking = this.bookings.get(bookingId);
    
    if (!booking) {
      return { success: false, error: 'Booking not found' };
    }

    if (booking.status === 'cancelled') {
      return { success: false, error: 'Booking already cancelled' };
    }

    try {
      let refundAmount = 0;

      // Calculate refund amount based on cancellation policy
      if (booking.status === 'confirmed' && booking.paymentTransactionId) {
        refundAmount = this.calculateRefundAmount(booking);
        
        if (refundAmount > 0) {
          const refundResult = await this.paymentService.refundPayment(
            booking.paymentTransactionId,
            refundAmount
          );
          
          if (!refundResult.success) {
            return { success: false, error: 'Refund processing failed' };
          }
        }
      }

      // Release inventory
      await this.releaseInventory(booking);

      // Update booking status
      booking.status = 'cancelled';
      booking.cancellationReason = reason;
      booking.cancelledAt = new Date().toISOString();

      // Send cancellation notifications
      await this.sendCancellationNotifications(booking);

      return {
        success: true,
        refundAmount
      };

    } catch (error) {
      console.error('Booking cancellation error:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }

  // Get user's booking history
  public getUserBookings(userId: string): Booking[] {
    return Array.from(this.bookings.values())
      .filter(booking => booking.data.passenger?.userId === userId || booking.data.guest?.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Private helper methods
  private getBookingSteps(type: 'flight' | 'hotel' | 'package'): BookingStep[] {
    switch (type) {
      case 'flight':
        return ['selection', 'passengers', 'seats', 'extras', 'review', 'payment'];
      case 'hotel':
        return ['selection', 'guests', 'customization', 'review', 'payment'];
      case 'package':
        return ['selection', 'passengers', 'guests', 'customization', 'review', 'payment'];
      default:
        return ['selection', 'review', 'payment'];
    }
  }

  private async validateStepData(step: BookingStep, data: any, type: string): Promise<BookingValidation> {
    const validation: BookingValidation = { isValid: true, errors: [] };

    switch (step) {
      case 'selection':
        if (type === 'flight' && !data.flightId) {
          validation.errors.push('Flight selection is required');
        }
        if (type === 'hotel' && (!data.hotelId || !data.roomId)) {
          validation.errors.push('Hotel and room selection is required');
        }
        break;

      case 'passengers':
        if (!data.passengers || data.passengers.length === 0) {
          validation.errors.push('At least one passenger is required');
        } else {
          data.passengers.forEach((passenger: any, index: number) => {
            if (!passenger.firstName || !passenger.lastName) {
              validation.errors.push(`Passenger ${index + 1}: First and last name are required`);
            }
            if (!passenger.email || !this.isValidEmail(passenger.email)) {
              validation.errors.push(`Passenger ${index + 1}: Valid email is required`);
            }
          });
        }
        break;

      case 'guests':
        if (!data.guests || data.guests.length === 0) {
          validation.errors.push('At least one guest is required');
        }
        break;

      case 'payment':
        if (!data.paymentMethod) {
          validation.errors.push('Payment method is required');
        }
        break;
    }

    validation.isValid = validation.errors.length === 0;
    return validation;
  }

  private async calculateTotalPrice(booking: Booking): Promise<void> {
    let totalPrice = 0;

    if (booking.type === 'flight' && booking.data.selection?.flightId) {
      const flight = await this.flightService.getFlightById(booking.data.selection.flightId);
      if (flight) {
        const passengers = booking.data.passengers?.length || 1;
        totalPrice += flight.price * passengers;

        // Add seat selection fees
        if (booking.data.seats) {
          totalPrice += booking.data.seats.reduce((sum: number, seat: any) => sum + (seat.extraFee || 0), 0);
        }

        // Add extras
        if (booking.data.extras) {
          totalPrice += booking.data.extras.reduce((sum: number, extra: any) => sum + extra.price, 0);
        }
      }
    }

    if (booking.type === 'hotel' && booking.data.selection?.hotelId) {
      const hotel = await this.hotelService.getHotelById(booking.data.selection.hotelId);
      if (hotel && booking.data.selection.checkInDate && booking.data.selection.checkOutDate) {
        const room = hotel.rooms.find(r => r.id === booking.data.selection.roomId);
        if (room) {
          const stayDetails = this.hotelService.calculateStayCost(
            room.price,
            booking.data.selection.checkInDate,
            booking.data.selection.checkOutDate,
            booking.data.selection.rooms || 1
          );
          totalPrice += stayDetails.totalCost;
        }
      }
    }

    // Add taxes and fees (typically 10-15% of base price)
    const taxesAndFees = totalPrice * 0.12;
    totalPrice += taxesAndFees;

    booking.totalPrice = Math.round(totalPrice * 100) / 100; // Round to 2 decimal places
  }

  private getNextStep(booking: Booking): BookingStep | null {
    const currentIndex = booking.steps.indexOf(booking.currentStep);
    return currentIndex < booking.steps.length - 1 ? booking.steps[currentIndex + 1] : null;
  }

  private async reserveInventory(booking: Booking): Promise<{ success: boolean; error?: string }> {
    try {
      if (booking.type === 'flight' && booking.data.selection?.flightId) {
        const passengers = booking.data.passengers?.length || 1;
        const result = await this.flightService.reserveSeats(booking.data.selection.flightId, passengers);
        if (!result.success) {
          return { success: false, error: 'Flight seats no longer available' };
        }
      }

      // Similar logic for hotel reservations would go here

      return { success: true };
    } catch (error) {
      return { success: false, error: 'Inventory reservation failed' };
    }
  }

  private async releaseInventory(booking: Booking): Promise<void> {
    // Logic to release reserved inventory
    // This would typically involve calling external APIs or updating database records
  }

  private calculateRefundAmount(booking: Booking): number {
    // Implement cancellation policy logic
    const now = new Date();
    const bookingDate = new Date(booking.createdAt);
    const hoursUntilTravel = 24; // This would be calculated based on travel date

    if (hoursUntilTravel > 24) {
      return booking.totalPrice * 0.9; // 90% refund
    } else if (hoursUntilTravel > 2) {
      return booking.totalPrice * 0.5; // 50% refund
    } else {
      return 0; // No refund
    }
  }

  private async sendConfirmationNotifications(booking: Booking): Promise<void> {
    // Send email and SMS confirmations
    await this.notificationService.sendBookingConfirmation(booking);
  }

  private async sendCancellationNotifications(booking: Booking): Promise<void> {
    // Send cancellation notifications
    await this.notificationService.sendBookingCancellation(booking);
  }

  private expireBooking(bookingId: string): void {
    const booking = this.bookings.get(bookingId);
    if (booking && booking.status === 'draft') {
      booking.status = 'expired';
      booking.expiredAt = new Date().toISOString();
    }
  }

  private generateBookingId(): string {
    return 'BK' + Date.now() + Math.random().toString(36).substr(2, 6).toUpperCase();
  }

  private generateConfirmationCode(): string {
    return Math.random().toString(36).substr(2, 8).toUpperCase();
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
