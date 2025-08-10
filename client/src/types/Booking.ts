import { Flight, Passenger } from './Flight';
import { Hotel, Guest } from './Hotel';

export type BookingStep = 
  | 'selection' 
  | 'passengers' 
  | 'guests' 
  | 'seats' 
  | 'customization' 
  | 'extras' 
  | 'review' 
  | 'payment';

export type BookingStatus = 
  | 'draft' 
  | 'pending' 
  | 'confirmed' 
  | 'cancelled' 
  | 'completed' 
  | 'expired';

export interface Booking {
  id: string;
  type: 'flight' | 'hotel' | 'package';
  status: BookingStatus;
  currentStep: BookingStep;
  steps: BookingStep[];
  createdAt: string;
  updatedAt?: string;
  expiresAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  expiredAt?: string;
  data: Record<string, any>;
  validations: Record<string, BookingValidation>;
  totalPrice: number;
  confirmationCode?: string;
  paymentTransactionId?: string;
  cancellationReason?: string;
}

export interface BookingValidation {
  isValid: boolean;
  errors: string[];
  warnings?: string[];
}

export interface FlightBooking extends Booking {
  type: 'flight';
  data: {
    selection: {
      flightId: string;
      flight: Flight;
      returnFlightId?: string;
      returnFlight?: Flight;
    };
    passengers: Passenger[];
    seats?: SeatSelection[];
    extras?: BookingExtra[];
    review?: BookingReview;
    payment?: PaymentDetails;
  };
}

export interface HotelBooking extends Booking {
  type: 'hotel';
  data: {
    selection: {
      hotelId: string;
      hotel: Hotel;
      roomId: string;
      checkInDate: string;
      checkOutDate: string;
      rooms: number;
      guests: number;
    };
    guests: Guest[];
    customization?: {
      specialRequests: string[];
      preferences: Record<string, any>;
    };
    review?: BookingReview;
    payment?: PaymentDetails;
  };
}

export interface PackageBooking extends Booking {
  type: 'package';
  data: {
    selection: {
      flightBooking: FlightBooking['data'];
      hotelBooking: HotelBooking['data'];
      packageDiscount: number;
    };
    passengers: Passenger[];
    guests: Guest[];
    customization?: {
      flightExtras?: BookingExtra[];
      hotelRequests?: string[];
    };
    review?: BookingReview;
    payment?: PaymentDetails;
  };
}

export interface SeatSelection {
  passengerId: string;
  seatNumber: string;
  seatType: 'window' | 'middle' | 'aisle';
  extraFee: number;
}

export interface BookingExtra {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'baggage' | 'meal' | 'seat' | 'insurance' | 'other';
  selected: boolean;
}

export interface BookingReview {
  subtotal: number;
  taxes: number;
  fees: number;
  discounts: number;
  total: number;
  breakdown: PriceBreakdown[];
}

export interface PriceBreakdown {
  item: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  description?: string;
}

export interface PaymentDetails {
  method: 'card' | 'paypal' | 'bank_transfer';
  cardDetails?: {
    number: string;
    expiryMonth: number;
    expiryYear: number;
    cvv: string;
    holderName: string;
  };
  billingAddress: Address;
  savePaymentMethod: boolean;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface BookingConfirmation {
  bookingId: string;
  confirmationCode: string;
  status: BookingStatus;
  totalPrice: number;
  createdAt: string;
  confirmedAt: string;
  details: Flight | Hotel | (Flight & Hotel);
  qrCode?: string;
  downloadUrl?: string;
}

export interface BookingModification {
  id: string;
  bookingId: string;
  type: 'date_change' | 'passenger_change' | 'seat_change' | 'cancellation';
  requestedAt: string;
  processedAt?: string;
  status: 'pending' | 'approved' | 'rejected';
  changes: Record<string, any>;
  fee: number;
  reason?: string;
}

export interface BookingNotification {
  id: string;
  bookingId: string;
  type: 'confirmation' | 'reminder' | 'change' | 'cancellation';
  channel: 'email' | 'sms' | 'push';
  recipient: string;
  sentAt: string;
  status: 'sent' | 'delivered' | 'failed';
  content: {
    subject: string;
    body: string;
    attachments?: string[];
  };
}
