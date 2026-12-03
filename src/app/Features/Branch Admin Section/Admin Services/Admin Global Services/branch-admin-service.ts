import { inject, Service } from '@angular/core';
import { ApiService } from '../../../../Core/Services/API Services/api-service';
import { Observable } from 'rxjs';
import { ApiResponse, BranchPaymentStatisticsResponse } from '../../Admin Models/Branch Admin Statistics Models/branch-admin-statistics';
@Service()
export class BranchAdminService {
  private readonly apiService = inject(ApiService);



  getBranchByBranchId(branchId: number) {
    return this.apiService.get(
      `SuperAdminSetup/GetBranchByBranchId/${branchId}`
    );
  }


  getBranchDashboardStatistics(request: any): Observable<any> {
    return this.apiService.post(
      `BranchAdminStatistics/GetBranchDashboardStatistics`,
      request
    );
  }


  // Monthyl Statistics Of Branch Dashboard
  getBranchPaymentStatistics():
    Observable<ApiResponse<BranchPaymentStatisticsResponse>> {
    return this.apiService.get<ApiResponse<BranchPaymentStatisticsResponse>>(
      `BranchAdminStatistics/GetBranchPaymentStatistics`
    );
  }
}


