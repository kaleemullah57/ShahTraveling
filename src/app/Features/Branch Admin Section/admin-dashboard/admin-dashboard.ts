
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';

import { Sidebar } from '../../../Shared/Admin/sidebar/sidebar';
import { Topbar } from '../../../Shared/Admin/topbar/topbar';

import { BranchAdminService } from '../Admin Services/Admin Global Services/branch-admin-service';
import { AuthService } from '../../../Core/Services/auth.service/auth.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    Sidebar,
    Topbar,
    RouterOutlet
  ],
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.scss'
})
export class AdminDashboard implements OnInit {

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly branchAdminService = inject(BranchAdminService);
  private readonly cdr = inject(ChangeDetectorRef);
  sidebarOpen = true;

  userName = '';
  branchId = 0;
  branchName = '';

  loadingStatistics = false;

  dashboardStatistics: any = {
    totalBookings: 0,
    total_Held: 0,
    total_Confirmed: 0,
    total_CancelledBy_Customer: 0,
    total_CancelledBy_Admin: 0,
    total_Expired: 0
  };

  get stats() {
    return [
      {
        title: 'Total Bookings',
        value: this.dashboardStatistics.totalBookings,
        change: '',
        icon: 'fa-solid fa-plane-departure'
      },
      {
        title: 'Confirmed Bookings',
        value: this.dashboardStatistics.total_Confirmed,
        change: '',
        icon: 'fa-solid fa-circle-check'
      },
      {
        title: 'Cancelled Bookings By Admin',
        value:
          this.dashboardStatistics.total_CancelledBy_Admin,
        change: '',
        icon: 'fa-solid fa-ban'
      },
      {
        title: 'Cancelled Bookings Customer',
        value:
          this.dashboardStatistics.total_CancelledBy_Customer,
        change: '',
        icon: 'fa-solid fa-ban'
      },
      {
        title: 'Expired Bookings',
        value: this.dashboardStatistics.total_Expired,
        change: '',
        icon: 'fa-solid fa-clock'
      }
    ];
  }

  get isDashboardHome(): boolean {
    return this.router.url === '/AdminDashboard';
  }

  ngOnInit(): void {

    this.userName = this.authService.getUserName();
    this.branchId = this.authService.getBranchId();

    // Load branch details
    if (this.branchId > 0) {
      this.getBranchDetails();
    } else {
      console.error('BranchId not found in JWT.');
    }

    // Load dashboard statistics
    this.getBranchDashboardStatistics();
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  getBranchDetails(): void {
    this.branchAdminService
      .getBranchByBranchId(this.branchId)
      .subscribe({
        next: (response: any) => {
          if (
            response.statusCode === 200 &&
            response.status === true &&
            response.data
          ) {
            this.branchName = response.data.branchName;
          }
        },
        error: (error) => {
          console.error('Branch API Error:', error);
        }

      });
  }


  getBranchDashboardStatistics(): void {
    const request = {
      fromDate: null,
      endDate: null
    };
    this.loadingStatistics = true;
    this.branchAdminService
      .getBranchDashboardStatistics(request)
      .subscribe({
        next: (response: any) => {
          const statistics = response?.data?.data;
          if (response?.status === true && statistics) {
            this.dashboardStatistics = {
              ...statistics
            };
            // Force Angular UI refresh
            this.cdr.detectChanges();
          } else {
            console.error('Statistics data not found:', response);
          }
          this.loadingStatistics = false;
        },
        error: (error: any) => {
          console.error('Dashboard Statistics API Error:', error);
          this.loadingStatistics = false;
          this.cdr.detectChanges();
        }
      });
  }
}
