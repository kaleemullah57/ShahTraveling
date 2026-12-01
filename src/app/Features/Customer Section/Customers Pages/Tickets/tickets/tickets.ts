import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SharedTicketService } from '../../../../../Core/Services/public Services/Shared Tickets Service/shared-ticket-service';
import { SharedTicketModel, SharedTicketsRequest } from '../../../../../Core/Models/Public Tickets/shared-ticket-model';
import { TicketRealtimeService, TicketUpdatedEvent } from '../../../../../Shared/components/TicketRealtimeService/ticket-realtime-service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tickets.html',
  styleUrl: './tickets.scss',
})
export class Tickets implements OnInit, OnDestroy {

  private sharedTicketsService = inject(SharedTicketService);
  private ticketRealtimeService = inject(TicketRealtimeService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  tickets: SharedTicketModel[] = [];

  loading = false;

  totalRecords = 0;

  pageNumber = 1;
  pageSize = 10;

  // Filters
  search = '';

  fromDate: string | null = null;
  toDate: string | null = null;

  fromSellingPrice: number | null = null;
  toSellingPrice: number | null = null;


  // DataTable columns
  columns = [
    { key: 'airlineName', label: 'Airline' },
    { key: 'fromAirport', label: 'From' },
    { key: 'toAirport', label: 'To' },
    { key: 'departureDateTime', label: 'Departure' },
    { key: 'ticketTypeName', label: 'Ticket Type' },
    // { key: 'arrivalDateTime', label: 'Arrival' },
    { key: 'availableQuantity', label: 'Available' },
    // { key: 'sellingPrice', label: 'Selling Price' },
    { key: 'validUntil', label: 'Valid Until' }
  ];

  actions: any[] = [];


  ngOnInit(): void {

    // Initial data
    this.loadTickets();

    // Start SignalR
    this.ticketRealtimeService.startConnection();

    // Listen for ticket updates
    this.ticketRealtimeService.ticketUpdated$
      .subscribe((event) => {
        this.updateTicket(event);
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

    this.sharedTicketsService
      .getSharedTickets(request)
      .subscribe({

        next: (response) => {

          if (response.status === true) {

            this.tickets = response.data ?? [];

            this.totalRecords =
              response.totalCount ?? 0;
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


  // Search / filter
  applyFilters(): void {

    // Whenever filters change,
    // start from first page.
    this.pageNumber = 1;

    this.loadTickets();
  }


  // Clear filters
  clearFilters(): void {

    this.search = '';

    this.fromDate = null;
    this.toDate = null;

    this.fromSellingPrice = null;
    this.toSellingPrice = null;

    this.pageNumber = 1;

    this.loadTickets();
  }


  // Pagination
  onPageChange(event: any): void {

    this.pageNumber = event.pageNumber;

    this.pageSize = event.pageSize;

    this.loadTickets();
  }


  // Real-time price update
  private updateTicket(event: TicketUpdatedEvent): void {

    const index = this.tickets.findIndex(
      x =>
        Number(x.purchaseInvoiceItemId) ===
        Number(event.purchaseInvoiceItemId)
    );

    if (index === -1) {
      return;
    }

    const currentTicket = this.tickets[index];

    const updatedTicket: SharedTicketModel = {
      ...currentTicket
    };

    // Price update
    if (event.sellingPrice !== undefined) {
      updatedTicket.sellingPrice = event.sellingPrice;
    }

    // Shared quantity increased
    if (event.sharedQuantityIncrease !== undefined) {

      updatedTicket.availableQuantity =
        Number(currentTicket.availableQuantity ?? 0) +
        Number(event.sharedQuantityIncrease);
    }

    // Shared quantity decreased
    if (event.sharedQuantityDecrease !== undefined) {

      updatedTicket.availableQuantity =
        Math.max(
          0,
          Number(currentTicket.availableQuantity ?? 0) -
          Number(event.sharedQuantityDecrease)
        );
    }

    // Replace object AND array
    this.tickets = this.tickets.map((ticket, i) =>
      i === index ? updatedTicket : ticket
    );

    this.cdr.detectChanges();
  }


  ngOnDestroy(): void {

    this.ticketRealtimeService.stopConnection();
  }



































  // Book Ticket
  bookTicket(ticket: SharedTicketModel): void {

    this.router.navigate(
      ['/book-ticket'],
      {
        state: {
          ticket: ticket
        }
      }
    );

  }
}