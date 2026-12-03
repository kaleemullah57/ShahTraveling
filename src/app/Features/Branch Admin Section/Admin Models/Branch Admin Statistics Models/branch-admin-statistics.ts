export interface BranchAdminStatistics {}



export interface BranchPaymentStatisticsModel {
  totalBookingAmount: number;
  totalPaid: number;
  pendingAmount: number;
}

export interface MonthlyPaymentStatisticsModel {
  year: number;
  monthNumber: number;
  monthName: string;
  totalBookingAmount: number;
  totalPaid: number;
  pendingAmount: number;
}

export interface BranchPaymentStatisticsResponse {
  overallStatistics: BranchPaymentStatisticsModel;
  monthlyStatistics: MonthlyPaymentStatisticsModel[];
}

export interface ApiResponse<T> {
  status: boolean;
  statusCode: number;
  message: string;
  data: T;
  success: boolean;
}