export interface BranchModel {
    branchName: string;
    location: string;
    isActive: boolean;
    isDelete: boolean;
    createdById: number;
    userName: string;
}



// Add Branch Models
export interface BranchFormModel {
  branchID: number | null;
  branchName: string;
  location: string;
  isActive: boolean;
}

