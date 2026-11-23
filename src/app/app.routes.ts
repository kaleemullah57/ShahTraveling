
import { Routes } from '@angular/router';
import { About } from './Features/about/about';
import { authGuard } from './Core/Guards/auth-guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./Features/home/home').then(m => m.Home)
  },
  {
    path: 'SharedTickets',
    loadComponent: () =>
      import('./Features/Shared Tickets/shared-tickets/shared-tickets').then(m => m.SharedTickets)
  },

  {
    path: 'destinations',
    loadComponent: () =>
      import('./Features/destinations/destinations').then(m => m.Destinations)
  },

  {
    path: 'services',
    loadComponent: () =>
      import('./Features/services/services')
        .then(m => m.Services)
  },

  {
    path: 'about',
    component: About
  },

  {
    path: 'contact',
    loadComponent: () =>
      import('./Features/contact/contact')
        .then(m => m.Contact)
  },

  {
    path: 'login',
    loadComponent: () =>
      import('./Features/Auth/login/login')
        .then(m => m.Login)
  },


























  {
    path: 'SuperAdminDashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./Features/SuperAdmin/Dashboard/admin-dashobard/admin-dashobard')
        .then(m => m.AdminDashobard),

    children: [
      {
        path: 'branches',
        loadComponent: () =>
          import('./Features/SuperAdmin/branches/branches')
            .then(m => m.Branches)
      },
      {
        path: 'registerUsers',
        loadComponent: () =>
          import('./Features/SuperAdmin/Register Users/register-users/register-users')
            .then(m => m.RegisterUsers)
      },
      {
        path: 'Countries',
        loadComponent: () =>
          import('./Features/SuperAdmin/Countries/countries/countries')
            .then(m => m.Countries)
      },
      {
        path: 'Provinces',
        loadComponent: () =>
          import('./Features/SuperAdmin/Provinces/provinces/provinces')
            .then(m => m.Provinces)
      },
      {
        path: 'city',
        loadComponent: () =>
          import('./Features/SuperAdmin/CitiesComponent/city/city')
            .then(m => m.city)
      },
      {
        path: 'PostTypes',
        loadComponent: () =>
          import('./Features/SuperAdmin/PostTypes/post-type/post-type')
            .then(m => m.PostType)
      },
      {
        path: 'PostCategories',
        loadComponent: () =>
          import('./Features/SuperAdmin/Post Category/post-category/post-category')
            .then(m => m.PostCategory)
      },
      {
        path: 'Airlines',
        loadComponent: () =>
          import('./Features/SuperAdmin/Airlines/airlines/airlines')
            .then(m => m.Airlines)
      },
      {
        path: 'Airports',
        loadComponent: () =>
          import('./Features/SuperAdmin/Airports/airports/airports')
            .then(m => m.Airports)
      },
      {
        path: 'Services',
        loadComponent: () =>
          import('./Features/SuperAdmin/Services/services/services')
            .then(m => m.Services)
      },
      {
        path: 'passengerTypes',
        loadComponent: () =>
          import('./Features/SuperAdmin/Passenger Types/passenger-types/passenger-types')
            .then(m => m.PassengerTypes)
      },
      {
        path: 'flight-types',
        loadComponent: () =>
          import('./Features/SuperAdmin/Flight Types/flight-types/flight-types')
            .then(m => m.FlightTypes)
      },
      {
        path: 'FlightRoutesTypes',
        loadComponent: () =>
          import('./Features/SuperAdmin/Flight Routes Types/flight-routes-types/flight-routes-types')
            .then(m => m.FlightRoutesTypes)
      }
    ]
  },






  // Admin routes
  {
    path: 'AdminDashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./Features/Branch Admin Section/admin-dashboard/admin-dashboard')
        .then(m => m.AdminDashboard),

    children: [
      {
        path: 'Destinations',
        loadComponent: () =>
          import('./Features/Branch Admin Section/Destinations/destinations/destinations')
            .then(m => m.DestinationsComponent)
      },
      {
        path: 'BranchService',
        loadComponent: () =>
          import('./Features/Branch Admin Section/Services/branch-services/branch-services')
            .then(m => m.BranchServices)
      },
      {
        path: 'Inventory',
        loadComponent: () =>
          import('./Features/Branch Admin Section/Inventory Management/Purchase Tickets/purchase-ticket/purchase-ticket')
            .then(m => m.PurchaseTicket)
      },
      {
        path: 'AvailableTickets',
        loadComponent: () =>
          import('./Features/Branch Admin Section/Inventory Management/Purchase Tickets/Available Tickets/available-tickets/available-tickets')
            .then(m => m.AvailableTickets)
      },
      {
        path: 'PendingHoldConfirmBookingsComponent',
        loadComponent: () =>
          import('./Features/Branch Admin Section/Hold Confirm Cancel/hold-confirm-cancel-tickets/hold-confirm-cancel-tickets')
            .then(m => m.PendingHoldConfirmBookingsComponent)
      },
      {
        path: 'CustomerLedgerComponent',
        loadComponent: () =>
          import('./Features/Branch Admin Section/Branch Admin Ledgers/customer-ledger-component/customer-ledger-component')
            .then(m => m.CustomerLedgerComponent)
      },
      {
        path: 'LedgerDetails',
        loadComponent: () =>
          import('./Features/Branch Admin Section/Full Ledger/ledger-details/ledger-details')
            .then(m => m.LedgerDetails)
      }
    ]
  },








  // Customers
  {
    path: 'CustomerDashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./Features/Customer Section/Customers Pages/Customer Dashboard/customer-dashboard/customer-dashboard')
        .then(m => m.CustomerDashboard),
  },
  {
    path: 'BookedTickets',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./Features/Customer Section/Customers Pages/Booked Tickets/booked-tickets/booked-tickets')
        .then(m => m.BookedTickets)
  },
  // {
  //   path: 'tickets',
  //   canActivate: [authGuard],
  //   loadComponent: () =>
  //     import('./Features/Customer Section/Customers Pages/Tickets/tickets/tickets')
  //       .then(m => m.Tickets)
  // }
  {
    path: 'CustomerLedger',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./Features/Customer Section/Customers Pages/customer ledger/customer-ledger/customer-ledger')
        .then(m => m.CustomerLedger)
  }
];
