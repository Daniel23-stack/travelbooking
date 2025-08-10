import { Booking } from '../types/Booking';
import { Notification, NotificationTemplate, NotificationChannel } from '../types/Notification';

export class NotificationService {
  private static instance: NotificationService;
  private notifications: Map<string, Notification> = new Map();
  private templates: Map<string, NotificationTemplate> = new Map();

  private constructor() {
    this.initializeTemplates();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private initializeTemplates(): void {
    // Booking confirmation templates
    this.templates.set('booking_confirmation_email', {
      id: 'booking_confirmation_email',
      name: 'Booking Confirmation Email',
      channel: 'email',
      subject: 'Booking Confirmed - {{confirmationCode}}',
      body: `
        <h2>Your booking is confirmed!</h2>
        <p>Dear {{customerName}},</p>
        <p>Thank you for your booking. Here are your details:</p>
        <div>
          <strong>Confirmation Code:</strong> {{confirmationCode}}<br>
          <strong>Booking ID:</strong> {{bookingId}}<br>
          <strong>Total Amount:</strong> ${{totalAmount}}<br>
          <strong>Booking Date:</strong> {{bookingDate}}
        </div>
        {{#if flightDetails}}
        <h3>Flight Details</h3>
        <p>{{flightDetails.airline}} {{flightDetails.flightNumber}}</p>
        <p>{{flightDetails.departure}} → {{flightDetails.arrival}}</p>
        <p>Departure: {{flightDetails.departureDate}} at {{flightDetails.departureTime}}</p>
        {{/if}}
        {{#if hotelDetails}}
        <h3>Hotel Details</h3>
        <p>{{hotelDetails.name}}</p>
        <p>{{hotelDetails.address}}</p>
        <p>Check-in: {{hotelDetails.checkInDate}}</p>
        <p>Check-out: {{hotelDetails.checkOutDate}}</p>
        {{/if}}
        <p>Have a great trip!</p>
      `,
      variables: ['customerName', 'confirmationCode', 'bookingId', 'totalAmount', 'bookingDate']
    });

    this.templates.set('booking_confirmation_sms', {
      id: 'booking_confirmation_sms',
      name: 'Booking Confirmation SMS',
      channel: 'sms',
      subject: '',
      body: 'Your booking {{confirmationCode}} is confirmed! Total: ${{totalAmount}}. Check your email for details.',
      variables: ['confirmationCode', 'totalAmount']
    });

    // Booking reminder templates
    this.templates.set('flight_reminder_24h', {
      id: 'flight_reminder_24h',
      name: '24 Hour Flight Reminder',
      channel: 'email',
      subject: 'Flight Reminder - Departing Tomorrow',
      body: `
        <h2>Flight Reminder</h2>
        <p>Dear {{customerName}},</p>
        <p>This is a reminder that your flight departs tomorrow:</p>
        <div>
          <strong>Flight:</strong> {{airline}} {{flightNumber}}<br>
          <strong>Departure:</strong> {{departureDate}} at {{departureTime}}<br>
          <strong>From:</strong> {{departureAirport}}<br>
          <strong>To:</strong> {{arrivalAirport}}<br>
          <strong>Confirmation:</strong> {{confirmationCode}}
        </div>
        <p>Please arrive at the airport at least 2 hours before domestic flights or 3 hours before international flights.</p>
        <p>Have a safe trip!</p>
      `,
      variables: ['customerName', 'airline', 'flightNumber', 'departureDate', 'departureTime', 'departureAirport', 'arrivalAirport', 'confirmationCode']
    });

    // Cancellation templates
    this.templates.set('booking_cancellation_email', {
      id: 'booking_cancellation_email',
      name: 'Booking Cancellation Email',
      channel: 'email',
      subject: 'Booking Cancelled - {{confirmationCode}}',
      body: `
        <h2>Booking Cancelled</h2>
        <p>Dear {{customerName}},</p>
        <p>Your booking has been cancelled as requested:</p>
        <div>
          <strong>Confirmation Code:</strong> {{confirmationCode}}<br>
          <strong>Cancellation Date:</strong> {{cancellationDate}}<br>
          {{#if refundAmount}}
          <strong>Refund Amount:</strong> ${{refundAmount}}<br>
          <strong>Refund Timeline:</strong> {{refundTimeline}}
          {{/if}}
        </div>
        <p>If you have any questions, please contact our support team.</p>
      `,
      variables: ['customerName', 'confirmationCode', 'cancellationDate', 'refundAmount', 'refundTimeline']
    });
  }

  // Send booking confirmation
  public async sendBookingConfirmation(booking: Booking): Promise<void> {
    const customerEmail = this.extractCustomerEmail(booking);
    const customerPhone = this.extractCustomerPhone(booking);
    const customerName = this.extractCustomerName(booking);

    if (!customerEmail) {
      console.warn('No customer email found for booking confirmation');
      return;
    }

    // Send email confirmation
    await this.sendNotification({
      templateId: 'booking_confirmation_email',
      channel: 'email',
      recipient: customerEmail,
      variables: {
        customerName,
        confirmationCode: booking.confirmationCode || '',
        bookingId: booking.id,
        totalAmount: booking.totalPrice.toFixed(2),
        bookingDate: new Date(booking.createdAt).toLocaleDateString(),
        flightDetails: this.extractFlightDetails(booking),
        hotelDetails: this.extractHotelDetails(booking)
      }
    });

    // Send SMS confirmation if phone number is available
    if (customerPhone) {
      await this.sendNotification({
        templateId: 'booking_confirmation_sms',
        channel: 'sms',
        recipient: customerPhone,
        variables: {
          confirmationCode: booking.confirmationCode || '',
          totalAmount: booking.totalPrice.toFixed(2)
        }
      });
    }
  }

  // Send booking cancellation
  public async sendBookingCancellation(booking: Booking): Promise<void> {
    const customerEmail = this.extractCustomerEmail(booking);
    const customerName = this.extractCustomerName(booking);

    if (!customerEmail) return;

    await this.sendNotification({
      templateId: 'booking_cancellation_email',
      channel: 'email',
      recipient: customerEmail,
      variables: {
        customerName,
        confirmationCode: booking.confirmationCode || '',
        cancellationDate: new Date().toLocaleDateString(),
        refundAmount: '0.00', // This would be calculated based on cancellation policy
        refundTimeline: '5-7 business days'
      }
    });
  }

  // Send flight reminder
  public async sendFlightReminder(booking: Booking, hoursBeforeFlight: number): Promise<void> {
    if (booking.type !== 'flight') return;

    const customerEmail = this.extractCustomerEmail(booking);
    const customerName = this.extractCustomerName(booking);
    const flightDetails = this.extractFlightDetails(booking);

    if (!customerEmail || !flightDetails) return;

    await this.sendNotification({
      templateId: 'flight_reminder_24h',
      channel: 'email',
      recipient: customerEmail,
      variables: {
        customerName,
        airline: flightDetails.airline,
        flightNumber: flightDetails.flightNumber,
        departureDate: flightDetails.departureDate,
        departureTime: flightDetails.departureTime,
        departureAirport: flightDetails.departure,
        arrivalAirport: flightDetails.arrival,
        confirmationCode: booking.confirmationCode || ''
      }
    });
  }

  // Generic send notification method
  public async sendNotification(params: {
    templateId: string;
    channel: NotificationChannel;
    recipient: string;
    variables: Record<string, any>;
    scheduledFor?: string;
  }): Promise<{ success: boolean; notificationId?: string; error?: string }> {
    try {
      const template = this.templates.get(params.templateId);
      
      if (!template) {
        return { success: false, error: 'Template not found' };
      }

      // Render template with variables
      const renderedContent = this.renderTemplate(template, params.variables);

      const notification: Notification = {
        id: this.generateNotificationId(),
        templateId: params.templateId,
        channel: params.channel,
        recipient: params.recipient,
        subject: renderedContent.subject,
        body: renderedContent.body,
        variables: params.variables,
        status: 'pending',
        createdAt: new Date().toISOString(),
        scheduledFor: params.scheduledFor
      };

      this.notifications.set(notification.id, notification);

      // Simulate sending notification
      await this.deliverNotification(notification);

      return { success: true, notificationId: notification.id };

    } catch (error) {
      console.error('Notification sending error:', error);
      return { success: false, error: 'Failed to send notification' };
    }
  }

  // Schedule notification
  public async scheduleNotification(params: {
    templateId: string;
    channel: NotificationChannel;
    recipient: string;
    variables: Record<string, any>;
    scheduledFor: string;
  }): Promise<{ success: boolean; notificationId?: string }> {
    const result = await this.sendNotification(params);
    
    if (result.success && result.notificationId) {
      // In a real app, this would use a job queue like Bull or Agenda
      const scheduledTime = new Date(params.scheduledFor).getTime();
      const now = Date.now();
      const delay = scheduledTime - now;

      if (delay > 0) {
        setTimeout(() => {
          const notification = this.notifications.get(result.notificationId!);
          if (notification && notification.status === 'pending') {
            this.deliverNotification(notification);
          }
        }, delay);
      }
    }

    return result;
  }

  // Get notification status
  public getNotificationStatus(notificationId: string): Notification | null {
    return this.notifications.get(notificationId) || null;
  }

  // Get user notifications
  public getUserNotifications(recipient: string): Notification[] {
    return Array.from(this.notifications.values())
      .filter(n => n.recipient === recipient)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  // Private helper methods
  private renderTemplate(template: NotificationTemplate, variables: Record<string, any>): {
    subject: string;
    body: string;
  } {
    let subject = template.subject;
    let body = template.body;

    // Simple template rendering (in real app, use a proper template engine like Handlebars)
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      subject = subject.replace(regex, String(value || ''));
      body = body.replace(regex, String(value || ''));
    });

    // Handle conditional blocks (simplified)
    body = body.replace(/{{#if (\w+)}}([\s\S]*?){{\/if}}/g, (match, condition, content) => {
      return variables[condition] ? content : '';
    });

    return { subject, body };
  }

  private async deliverNotification(notification: Notification): Promise<void> {
    // Simulate delivery delay
    await this.delay(500);

    // Simulate delivery success/failure (95% success rate)
    const isSuccessful = Math.random() > 0.05;

    if (isSuccessful) {
      notification.status = 'delivered';
      notification.deliveredAt = new Date().toISOString();
    } else {
      notification.status = 'failed';
      notification.failedAt = new Date().toISOString();
      notification.failureReason = 'Delivery failed';
    }

    // Log notification delivery
    console.log(`Notification ${notification.id} ${notification.status}:`, {
      channel: notification.channel,
      recipient: notification.recipient,
      subject: notification.subject
    });
  }

  private extractCustomerEmail(booking: Booking): string | null {
    if (booking.data.passengers && booking.data.passengers.length > 0) {
      return booking.data.passengers[0].email;
    }
    if (booking.data.guests && booking.data.guests.length > 0) {
      return booking.data.guests[0].email;
    }
    return null;
  }

  private extractCustomerPhone(booking: Booking): string | null {
    if (booking.data.passengers && booking.data.passengers.length > 0) {
      return booking.data.passengers[0].phone;
    }
    if (booking.data.guests && booking.data.guests.length > 0) {
      return booking.data.guests[0].phone;
    }
    return null;
  }

  private extractCustomerName(booking: Booking): string {
    if (booking.data.passengers && booking.data.passengers.length > 0) {
      const passenger = booking.data.passengers[0];
      return `${passenger.firstName} ${passenger.lastName}`;
    }
    if (booking.data.guests && booking.data.guests.length > 0) {
      const guest = booking.data.guests[0];
      return `${guest.firstName} ${guest.lastName}`;
    }
    return 'Valued Customer';
  }

  private extractFlightDetails(booking: Booking): any {
    if (booking.type === 'flight' && booking.data.selection?.flight) {
      return booking.data.selection.flight;
    }
    return null;
  }

  private extractHotelDetails(booking: Booking): any {
    if (booking.type === 'hotel' && booking.data.selection?.hotel) {
      return {
        ...booking.data.selection.hotel,
        checkInDate: booking.data.selection.checkInDate,
        checkOutDate: booking.data.selection.checkOutDate
      };
    }
    return null;
  }

  private generateNotificationId(): string {
    return 'notif_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
