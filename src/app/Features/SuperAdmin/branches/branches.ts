import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import {
  DataTable,
  TableColumn,
  TableAction
} from '../../../Shared/components/DataTables/data-table/data-table';

import { ApiService } from '../../../Core/Services/API Services/api-service';
import { finalize } from 'rxjs';
import { BranchFormModel } from '../Super Admin Models/BranchModels/branch-model';
import { FormsModule } from '@angular/forms';
import { FormButton, FormField, forms } from '../../../Shared/components/Forms/forms/forms';
import { NotificationService } from '../../../Core/Services/Notification Services/notification-service';
import { Button } from '../../../Shared/components/button/button';

@Component({
  selector: 'app-branches',
  standalone: true,

  imports: [
    DataTable,
    FormsModule,
    forms,
    Button
  ],
  templateUrl: './branches.html',
  styleUrl: './branches.scss'
})
export class Branches implements OnInit, OnDestroy {

  private readonly apiService = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly notification = inject(NotificationService);

  loading = false;

  pageNumber = 1;

  pageSize = 10;

  totalRecords = 0;

  search = '';

  branches: any[] = [];


  columns: TableColumn[] = [

    {
      key: 'branchName',
      label: 'Branch Name',
      type: 'text',
      sortable: true
    },

    {
      key: 'location',
      label: 'Location',
      type: 'text',
      sortable: true
    },

    {
      key: 'isActive',
      label: 'Status',
      type: 'status',
      sortable: true
    }

  ];



  actions: TableAction[] = [

    // {
    //   type: 'view',
    //   label: 'View',
    //   icon: 'fa fa-eye'
    // },

    {
      type: 'edit',
      label: 'Edit',
      icon: 'fa fa-pencil'
    },

    {
      type: 'delete',
      label: 'Delete',
      icon: 'fa fa-trash'
    }

  ];
  ngOnInit(): void {
    this.loadBranches();

  }
  ngOnDestroy(): void {
  }

  loadBranches(): void {
    this.loading = true;

    const startTime = performance.now();


    const request = {
      search: this.search,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    };



    this.apiService
      .post<any>(
        'SuperAdminSetup/GetAllBranches',
        request
      )
      .pipe(

        finalize(() => {

          this.loading = false;
          this.cdr.detectChanges();

        })

      )
      .subscribe({

        next: (response) => {
          this.branches =
            response?.data ?? [];

          this.totalRecords =
            response?.recordsTotal ??
            response?.totalRecords ??
            this.branches.length;
        },


        error: (error) => {

          console.error(
            '❌ ADD BRANCH ERROR:',
            error
          );

        }
      });

  }


  onSearch(search: string): void {

    this.search = search;
    this.pageNumber = 1;
    this.loadBranches();

  }


  onPageChange(page: number): void {
    this.pageNumber = page;
    this.loadBranches();
  }


  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageNumber = 1;
    this.loadBranches();
  }


  onAction(event: {
    action: TableAction;
    row: any;
  }): void {
    switch (event.action.type) {


      case 'edit':
        this.editBranch(event.row);
        break;

    }

  }






  // Add Branches
  branchModel: BranchFormModel = {
    branchID: null,
    branchName: '',
    location: '',
    isActive: true
  };

  showAddBranchForm = false;
  saving = false;

  // ADD MODE
  openAddBranchForm(): void {

    this.branchModel = {
      branchID: null,
      branchName: '',
      location: '',
      isActive: true
    };

    this.formFields = [
      {
        key: 'branchName',
        label: 'Branch Name',
        type: 'text',
        placeholder: 'Enter branch name',
        required: true
      },
      {
        key: 'location',
        label: 'Location',
        type: 'text',
        placeholder: 'Enter location',
        required: true
      },
      {
        key: 'isActive',
        label: 'Status',
        type: 'checkbox',
        placeholder: 'Active'
      }
    ];

    this.formButtons = [
      {
        label: 'Cancel',
        type: 'reset',
        style: 'secondary'
      },
      {
        label: 'Add Branch',
        type: 'submit',
        style: 'primary'
      }
    ];

    this.showAddBranchForm = true;
  }


  // EDIT MODE
 editBranch(row: any): void {

  this.branchModel = {
    branchID: Number(row.branchId),
    branchName: row.branchName,
    location: row.location,
    isActive: row.isActive
  };

  this.formFields = [
    {
      key: 'branchName',
      label: 'Branch Name',
      type: 'text',
      placeholder: 'Enter branch name',
      required: true
    },
    {
      key: 'location',
      label: 'Location',
      type: 'text',
      placeholder: 'Enter location',
      required: true
    },
    {
      key: 'isActive',
      label: 'Status',
      type: 'checkbox',
      placeholder: 'IsActive'
    }
  ];

  this.formButtons = [
    {
      label: 'Cancel',
      type: 'reset',
      style: 'secondary'
    },
    {
      label: 'Update Branch',
      type: 'submit',
      style: 'primary'
    }
  ];

  this.showAddBranchForm = true;
}




saveBranch(model: BranchFormModel): void {

  const branchID = this.branchModel.branchID;

  const isUpdate = branchID !== null && branchID > 0;
  const payload = isUpdate
    ? {
        branchID: branchID,
        branchName: model.branchName.trim(),
        branchAddress: model.location.trim(),
        isActive: model.isActive
      }
    : {
        branchName: model.branchName.trim(),
        location: model.location.trim(),
        isActive: model.isActive
      };

  this.saving = true;

  const request$ = isUpdate
    ? this.apiService.put<any>(
        'SuperAdminSetup/UpdateBranch',
        payload
      )
    : this.apiService.post<any>(
        'SuperAdminSetup/AddBranch',
        payload
      );

  request$
    .pipe(
      finalize(() => {
        this.saving = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({

      next: (response) => {

        if (response?.success === true) {

          this.notification.success(response.message);

          this.cancelAddBranch();

          this.loadBranches();
        }

      },

      error: (error) => {

        console.error(
          isUpdate ? 'UPDATE BRANCH ERROR:' : 'ADD BRANCH ERROR:',
          error
        );

      }

    });
}

  cancelAddBranch(): void {

    this.showAddBranchForm = false;

    this.branchModel = {
      branchID: null,
      branchName: '',
      location: '',
      isActive: true
    };

  }

  formFields: FormField[] = [

    {
      key: 'branchName',
      label: 'Branch Name',
      type: 'text',
      placeholder: 'Enter branch name',
      required: true
    },

    {
      key: 'location',
      label: 'Location',
      type: 'text',
      placeholder: 'Enter location',
      required: true
    },

    {
      key: 'isActive',
      label: 'Status',
      type: 'checkbox',
      placeholder: 'Active'
    }

  ];

  formButtons: FormButton[] = [

    {
      label: 'Cancel',
      type: 'reset',
      style: 'secondary'
    },

    {
      label: 'Add Branch',
      type: 'submit',
      style: 'primary'
    }

  ];
}