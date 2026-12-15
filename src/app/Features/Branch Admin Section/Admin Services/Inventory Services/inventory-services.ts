import { inject, Injectable, Service } from '@angular/core';
import { AddTicketPurchaseRequest, PurchasedInvoiceSearchRequest, UpdatePurchasedInvoicePaymentRequest, UpdatePurchaseInvoiceRequest } from '../../Admin Models/Ticket Inventory Models/inventory-model';
import { ApiService } from '../../../../Core/Services/API Services/api-service';
import { Observable } from 'rxjs';
import { ApiResponse, AvailableTicketModel, AvailableTicketsRequest, ReduceSharedTicketQuantityRequest, ShareTicketsRequest, UpdateTicketSellingPriceRequest } from '../../Admin Models/Ticket Inventory Models/available-tickets';

@Injectable({
    providedIn: 'root'
})
export class InventoryServices {
    private api = inject(ApiService);


    // Get Purchased Invoices
    getPurchasedInvoices(request: PurchasedInvoiceSearchRequest) {
        return this.api.post(
            'BranchAdmin/GetPurchasedInvoices',
            request
        );
    }


    // Update Purchased Invoices/ Tickets
    updatePurchaseInvoice(request: UpdatePurchaseInvoiceRequest) {
        return this.api.put(
            'BranchAdmin/UpdatePurchaseInvoice',
            request
        );
    }



    // Add Tickets To Inventory
    addTicketPurchase(request: AddTicketPurchaseRequest): Observable<any> {
        return this.api.post(
            'BranchAdmin/AddTicketPurchase',
            request
        );
    }






    // Update Inventory Payment Invoices
    updatePurchasedInvoicePayment(request: UpdatePurchasedInvoicePaymentRequest) {
        return this.api.post<any>(
            `BranchAdmin/UpdatePurchasedInvoicePayment`,
            request
        );
    }






    // Available Tickets
    getAvailableTickets(
        request: AvailableTicketsRequest
    ): Observable<ApiResponse<AvailableTicketModel[]>> {

        return this.api.post<ApiResponse<AvailableTicketModel[]>>(
            'BranchAdmin/GetAvailableTickets',
            request
        );
    }












    // Update Ticket Selling Price
    updateTicketSellingPrice(
        request: UpdateTicketSellingPriceRequest
    ): Observable<ApiResponse<any>> {
        return this.api.put<ApiResponse<any>>(
            'BranchAdmin/UpdateTicketSellingPrice',
            request
        );
    }









    // Share Tickets To Customers
    shareTicketsToCustomers(
        request: ShareTicketsRequest
    ): Observable<ApiResponse<any>> {

        return this.api.post<ApiResponse<any>>(
            'BranchAdmin/ShareTicketsToCustomers',
            request
        );
    }








    // Reduce  Shared Tickets
    reduceSharedTicketQuantity(
        request: ReduceSharedTicketQuantityRequest
    ): Observable<any> {
        return this.api.post<any>(
            `BranchAdmin/ReduceSharedTicketQuantity`,
            request
        );
    }
}
