import {
  ChangeDetectorRef,
  Component,
  NgZone,
  OnDestroy,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { SharedTicketService } from '../../../Core/Services/public Services/Shared Tickets Service/shared-ticket-service';

import {
  TicketInventoryUpdatedEvent,
  TicketRealtimeService,
  TicketUpdatedEvent
} from '../../../Shared/components/TicketRealtimeService/ticket-realtime-service';

import {
  SharedTicketModel,
  SharedTicketsRequest,
  TicketCountryGroup
} from '../../../Core/Models/Public Tickets/shared-ticket-model';

import { Router } from '@angular/router';
import { AuthService } from '../../../Core/Services/auth.service/auth.service';

import {
  BookingPassengerRequest,
  CreateBookingRequest,
  CreateBookingResponse
} from '../../Customer Section/Customers Models/Ticket Booking Models/ticket-booking-model';

import { TicketBookingService } from '../../Customer Section/Customers services/Ticket Booking Services/ticket-booking-service';

import { GlobalDropdownService } from '../../../Core/Services/Dropdown Services/global-dropdown-service';

interface TicketGroup {
  key: string;
  title: string;
  journeyType: 'One-way' | 'Round-trip';
  tickets: SharedTicketModel[];
}

@Component({
  selector: 'app-shared-tickets',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './shared-tickets.html',
  styleUrl: './shared-tickets.scss'
})
export class SharedTickets implements OnInit, OnDestroy {

  private readonly sharedTicketsService = inject(SharedTicketService);
  private readonly ticketRealtimeService = inject(TicketRealtimeService);

  // IMPORTANT:
  // Must not be private because HTML template uses it.
  readonly authService = inject(AuthService);

  private bookingService = inject(TicketBookingService);
  private globalDropDownService = inject(GlobalDropdownService);

  private readonly router = inject(Router);
  private readonly ngZone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);


  tickets: SharedTicketModel[] = [];
  expandedTicketIds: Set<number> = new Set<number>();
  loading = false;

  totalRecords = 0;

  pageNumber = 1;

  pageSize = 10;


  // ============================================================
  // FILTERS
  // ============================================================

  search = '';

  fromDate: string | null = null;

  toDate: string | null = null;

  fromSellingPrice: number | null = null;

  toSellingPrice: number | null = null;


  // ============================================================
  // BOOKING
  // ============================================================

  showBookingForm = false;

  selectedTicket: SharedTicketModel | null = null;

  bookingPassengers: BookingPassengerRequest[] = [];

  bookingResult: CreateBookingResponse | null = null;

  passengerTypes: {
    label: string;
    value: number;
  }[] = [];

  isBooking = false;


  // ============================================================
  // INIT
  // ============================================================

  ngOnInit(): void {

    // Tickets are PUBLIC
    this.loadTickets();


    // Passenger types are only required when booking
    if (this.authService.isLoggedIn()) {
      this.loadPassengerTypes();
    }


    // Start SignalR
    this.ticketRealtimeService.startConnection();


    // Existing ticket sharing / price updates
    this.ticketRealtimeService.ticketUpdated$
      .subscribe((event) => {

        this.updateTicket(event);

      });


    // NEW - Booking / Hold / Cancel / Expiry
    this.ticketRealtimeService.ticketInventoryUpdated$
      .subscribe((event) => {

        this.updateTicketInventory(event);

      });

  }



  loadTickets(): void {

    this.loading = true;

    const request: SharedTicketsRequest = {

      search: this.search,

      pageNumber: this.pageNumber,

      pageSize: this.pageSize,

      fromDate: this.fromDate,

      toDate: this.toDate,

      fromSellingPrice: this.fromSellingPrice,

      toSellingPrice: this.toSellingPrice

    };


    this.sharedTicketsService.getSharedTickets(request).subscribe({

      next: (response) => {

        if (response.status === true) {

          this.tickets = response.data ?? [];

          this.totalRecords = response.totalCount ?? 0;

        }
        else {

          this.tickets = [];

          this.totalRecords = 0;

        }


        this.loading = false;

        this.cdr.detectChanges();

      },


      error: (error) => {

        console.error(
          'Get Shared Tickets Error:',
          error
        );

        this.tickets = [];

        this.totalRecords = 0;

        this.loading = false;

        this.cdr.detectChanges();

      }

    });

  }




  applyFilters(): void {

    this.pageNumber = 1;

    this.loadTickets();

  }


  clearFilters(): void {

    this.search = '';

    this.fromDate = null;

    this.toDate = null;

    this.fromSellingPrice = null;

    this.toSellingPrice = null;

    this.pageNumber = 1;

    this.loadTickets();

  }



  onPageChange(event: any): void {

    this.pageNumber = event.pageNumber;

    this.pageSize = event.pageSize;

    this.loadTickets();

  }



  private updateTicket(
    event: TicketUpdatedEvent
  ): void {

    this.ngZone.run(() => {

      const index = this.tickets.findIndex(
        x =>
          Number(x.purchaseInvoiceItemId) ===
          Number(event.purchaseInvoiceItemId)
      );


      // Ticket is not currently in the loaded page.
      // Reload so first-time sharing also appears.
      if (index === -1) {

        if (
          event.sharedQuantityIncrease !== undefined
        ) {

          this.loadTickets();

        }

        return;

      }


      const ticket = this.tickets[index];

      const updatedTicket: SharedTicketModel = {
        ...ticket
      };


      // Selling price changed
      if (
        event.sellingPrice !== undefined
      ) {

        updatedTicket.sellingPrice =
          Number(event.sellingPrice);

      }


      // Shared quantity increased
      if (
        event.sharedQuantityIncrease !== undefined
      ) {

        updatedTicket.availableQuantity =
          Number(ticket.availableQuantity ?? 0) +
          Number(event.sharedQuantityIncrease);

      }


      // Shared quantity decreased
      if (
        event.sharedQuantityDecrease !== undefined
      ) {

        updatedTicket.availableQuantity =
          Math.max(
            0,
            Number(ticket.availableQuantity ?? 0) -
            Number(event.sharedQuantityDecrease)
          );

      }


      this.tickets = this.tickets.map(
        (item, i) =>
          i === index
            ? updatedTicket
            : item
      );


      this.cdr.detectChanges();

    });

  }

  private updateTicketInventory(
    event: TicketInventoryUpdatedEvent
  ): void {

    this.ngZone.run(() => {
      this.loadTickets();

    });

  }



  currentBookingStep = 1;

  private readonly bookingDraftKey = 'shah_booking_draft';

  private saveBookingDraft(): void {
    sessionStorage.setItem(
      this.bookingDraftKey,
      JSON.stringify({
        currentStep: this.currentBookingStep,
        passengers: this.bookingPassengers
      })
    );
  }
  private restoreBookingDraft(): void {

    const draft = sessionStorage.getItem(this.bookingDraftKey);

    if (!draft) {
      return;
    }

    try {

      const parsed = JSON.parse(draft);

      if (Array.isArray(parsed.passengers)) {
        this.bookingPassengers = parsed.passengers;
      }

      if (parsed.currentStep) {
        this.currentBookingStep = parsed.currentStep;
      }

    } catch (error) {

      console.error(
        'Unable to restore booking draft:',
        error
      );

      sessionStorage.removeItem(this.bookingDraftKey);
    }
  }

  nextBookingStep(): void {

    if (!this.validateCurrentStep()) {
      return;
    }

    this.currentBookingStep++;

    this.saveBookingDraft();
  }
  previousBookingStep(): void {

    if (this.currentBookingStep > 1) {
      this.currentBookingStep--;
    }

    this.saveBookingDraft();
  }

  private validateCurrentStep(): boolean {

    if (this.currentBookingStep === 1) {

      for (const passenger of this.bookingPassengers) {

        if (!passenger.passengerTypeId) {
          alert('Please select passenger type.');
          return false;
        }

        if (!passenger.firstName?.trim()) {
          alert('Please enter first name.');
          return false;
        }

        if (!passenger.lastName?.trim()) {
          alert('Please enter last name.');
          return false;
        }
      }

    }


    if (this.currentBookingStep === 2) {

      for (const passenger of this.bookingPassengers) {

        if (!passenger.passportNumber?.trim()) {
          alert('Please enter passport number.');
          return false;
        }

        if (!passenger.passportIssueDate) {
          alert('Please select passport issue date.');
          return false;
        }

        if (!passenger.passportExpireDate) {
          alert('Please select passport expiry date.');
          return false;
        }

        if (!passenger.dateOfBirth) {
          alert('Please select date of birth.');
          return false;
        }

        if (!passenger.gender) {
          alert('Please select gender.');
          return false;
        }

        if (!passenger.nationality?.trim()) {
          alert('Please enter nationality.');
          return false;
        }

        if (!passenger.contactNumber?.trim()) {
          alert('Please enter contact number.');
          return false;
        }

        if (!passenger.email?.trim()) {
          alert('Please enter email.');
          return false;
        }
      }
    }

    return true;
  }

  seeTicketDetails(ticket: SharedTicketModel): void {

    const returnUrl =
      `/SharedTickets?ticketId=${ticket.purchaseInvoiceItemId}`;

    this.router.navigate(
      ['/login'],
      {
        queryParams: {
          returnUrl
        }
      }
    );
  }
  openBookingForm(
    ticket: SharedTicketModel
  ): void {
    if (!this.authService.isLoggedIn()) {
      return;
    }


    this.selectedTicket = ticket;


    this.bookingPassengers = [

      {
        passengerTypeId: 0,

        firstName: '',
        middleName: '',
        lastName: '',

        passportNumber: '',
        passportIssueDate: null,
        passportExpireDate: null,

        dateOfBirth: null,

        gender: '',

        nationality: '',

        contactNumber: '',

        email: ''

      }

    ];


    this.bookingResult = null;

    this.showBookingForm = true;

  }



  addPassenger(): void {

    this.bookingPassengers.push({

      passengerTypeId: 0,

      firstName: '',
      middleName: '',
      lastName: '',

      passportNumber: '',
      passportIssueDate: null,
      passportExpireDate: null,

      dateOfBirth: null,

      gender: '',

      nationality: '',

      contactNumber: '',

      email: ''

    });

  }



  removePassenger(
    index: number
  ): void {

    if (
      this.bookingPassengers.length === 1
    ) {

      return;

    }


    this.bookingPassengers.splice(
      index,
      1
    );

  }



  createBooking(): void {

    if (
      !this.authService.isLoggedIn()
    ) {

      return;

    }


    if (
      !this.selectedTicket?.purchaseInvoiceItemId
    ) {

      return;

    }


    if (
      !this.validatePassengers()
    ) {

      return;

    }


    const request: CreateBookingRequest = {

      purchaseInvoiceItemId:
        this.selectedTicket.purchaseInvoiceItemId,

      passengers:
        this.bookingPassengers.map(
          p => ({

            passengerTypeId:
              Number(p.passengerTypeId),

            firstName:
              p.firstName.trim(),

            middleName:
              p.middleName.trim(),

            lastName:
              p.lastName.trim(),

            passportNumber:
              p.passportNumber.trim(),

            passportIssueDate: p.passportIssueDate
              ? new Date(p.passportIssueDate)
              : null,

            passportExpireDate: p.passportExpireDate
              ? new Date(p.passportExpireDate)
              : null,

            dateOfBirth: p.dateOfBirth
              ? new Date(`${p.dateOfBirth}T00:00:00`)
              : null,

            gender:
              p.gender,

            nationality:
              p.nationality.trim(),

            contactNumber:
              p.contactNumber.trim(),

            email:
              p.email.trim()

          })
        )

    };


    this.isBooking = true;


    this.bookingService
      .createBooking(request)
      .subscribe({

        next: (response) => {

          this.isBooking = false;


          if (response?.status) {

            this.bookingResult =
              response.data;

            // Booking successfully submitted
            sessionStorage.removeItem(
              this.bookingDraftKey
            );

            // Refresh availability
            this.loadTickets();

          }

        },


        error: (error) => {

          this.isBooking = false;

          console.error(
            'Create booking error:',
            error
          );

        }

      });

  }



  validatePassengers(): boolean {

    if (
      !this.bookingPassengers.length
    ) {

      return false;

    }


    for (
      const passenger
      of this.bookingPassengers
    ) {

      if (
        !passenger.passengerTypeId
      ) {

        return false;

      }


      if (
        !passenger.firstName?.trim()
      ) {

        return false;

      }

      if (
        !passenger.lastName?.trim()
      ) {

        return false;

      }


      if (
        !passenger.passportNumber?.trim()
      ) {

        return false;

      }


      if (
        !passenger.dateOfBirth
      ) {

        return false;

      }


      if (
        !passenger.gender
      ) {

        return false;

      }


      if (
        !passenger.contactNumber?.trim()
      ) {

        return false;

      }

    }


    return true;

  }



  getPassengerTypeName(
    passengerTypeId: number
  ): string {

    return (
      this.passengerTypes.find(
        x =>
          x.value ===
          Number(passengerTypeId)
      )?.label
      ?? 'Passenger'
    );

  }



  loadPassengerTypes(): void {

    this.globalDropDownService
      .getPassengerTypes()
      .subscribe({

        next: (response) => {
          if (
            response?.status &&
            response?.data
          ) {

            this.passengerTypes =
              response.data.map(
                (item: any) => ({

                  label:
                    item.text ??
                    item.Text,

                  value:
                    Number(
                      item.value ??
                      item.Value
                    )

                })
              );
            this.cdr.detectChanges();
          }

        },

        error: (error) => {
          this.passengerTypes = [];
        }

      });
  }




  closeBookingForm(): void {

    this.showBookingForm = false;

    this.selectedTicket = null;

    this.bookingPassengers = [];

    this.bookingResult = null;

  }



  ngOnDestroy(): void {

    this.ticketRealtimeService.stopConnection();

  }



























  // Send Booking To whatsapp
  sendBookingToWhatsApp(): void {

    if (!this.bookingResult || !this.selectedTicket) {
      return;
    }

    // Agency WhatsApp number.
    // Pakistan country code = 92
    // Do NOT put + or leading 0.
    const agencyNumber = '923007052147';

    const booking = this.bookingResult;
    const ticket = this.selectedTicket;

    const passengerDetails = this.bookingPassengers
      .map((passenger, index) => {

        const fullName = [
          passenger.firstName,
          passenger.middleName,
          passenger.lastName
        ]
          .filter(x => x)
          .join(' ');

        return `${index + 1}. ${fullName}
   Type: ${this.getPassengerTypeName(passenger.passengerTypeId)}
   Passport: ${passenger.passportNumber || '-'}
   DOB: ${passenger.dateOfBirth
            ? new Date(passenger.dateOfBirth).toLocaleDateString('en-GB')
            : '-'}
   Nationality: ${passenger.nationality || '-'}`;

      })
      .join('\n\n');


    const message = `
✈️ *NEW TICKET BOOKING*
━━━━━━━━━━━━━━━━━━━━

*Booking Reference:* ${booking.bookingReference}

*AIRLINE*
${ticket.airlineName || '-'}
${ticket.ticketTypeName || 'Standard Ticket'}

*ROUTE*
${ticket.fromAirport} → ${ticket.toAirport}

*DEPARTURE*
${this.formatWhatsAppDate(ticket.departureDateTime)}

*ARRIVAL*
${this.formatWhatsAppDate(ticket.arrivalDateTime)}

━━━━━━━━━━━━━━━━━━━━
*PASSENGER INFORMATION*
━━━━━━━━━━━━━━━━━━━━

${passengerDetails}

━━━━━━━━━━━━━━━━━━━━
*BOOKING DETAILS*
━━━━━━━━━━━━━━━━━━━━

Passengers: ${booking.quantity}

Total Amount: ${booking.totalAmount}

*Hold Until:*
${this.formatWhatsAppDate(booking.holdUntil)}

⚠️ *STATUS: ON HOLD*

Please confirm this ticket before the hold expires.

━━━━━━━━━━━━━━━━━━━━
SHAH TRAVELING AGENCY
  `.trim();


    const whatsappUrl =
      `https://wa.me/${agencyNumber}?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, '_blank');
  }




  formatWhatsAppDate(value: any): string {

    if (!value) {
      return '-';
    }

    return new Date(value).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  }





























  // Ticket Grouping to show in separte sections

  get ticketGroups(): TicketCountryGroup[] {
    const groups = new Map<string, TicketCountryGroup>();

    for (const ticket of this.tickets ?? []) {
      const fromCountry = (ticket.fromCountry || 'Unknown country').trim();
      const toCountry = (ticket.toCountry || 'Unknown country').trim();

      const key = `${fromCountry.toLowerCase()}__${toCountry.toLowerCase()}`;

      if (!groups.has(key)) {
        groups.set(key, {
          key,
          fromCountry,
          toCountry,
          oneWayTickets: [],
          roundTripTickets: []
        });
      }

      const group = groups.get(key)!;

      if (ticket.returnFlightDetails) {
        group.roundTripTickets.push(ticket);
      } else {
        group.oneWayTickets.push(ticket);
      }
    }

    return Array.from(groups.values());
  }

  /**
   * Expands or collapses a single ticket.
   */
  toggleTicketDetails(ticketId: number): void {
    if (this.expandedTicketIds.has(ticketId)) {
      this.expandedTicketIds.delete(ticketId);
    } else {
      this.expandedTicketIds.add(ticketId);
    }
  }

  /**
   * Checks whether a ticket's details are currently visible.
   */
  isTicketExpanded(ticketId: number): boolean {
    return this.expandedTicketIds.has(ticketId);
  }

  /**
   * Displays a readable stop count.
   */
  getStopLabel(stops: unknown[] | null | undefined): string {
    const count = stops?.length ?? 0;

    if (count === 0) {
      return 'Direct';
    }

    return `${count} ${count === 1 ? 'stop' : 'stops'}`;
  }













  get passengerPrices() {
    return this.selectedTicket?.passengerTicketPricesList ?? [];
  }
  getPassengerPrice(passengerTypeId: number): number {
    const passengerPrice = this.passengerPrices.find(
      x => Number(x.passengerTypeId) === Number(passengerTypeId)
    );

    return passengerPrice?.price ?? 0;
  }

}