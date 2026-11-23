
import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import {
  FormButton,
  FormField,
  forms
} from '../../../../Shared/components/Forms/forms/forms';

import { DataTable, TableAction, TableColumn } from '../../../../Shared/components/DataTables/data-table/data-table';

import { CitiesServices } from '../../Super Admin Services/Cities Services/cities-services';

import { NotificationService } from '../../../../Core/Services/Notification Services/notification-service';

import {
  AddCityModel,
  CityListModel,
  GetCitiesListRequest
} from '../../Super Admin Models/Cities Models/cities-model';
import { GlobalDropdownService } from '../../../../Core/Services/Dropdown Services/global-dropdown-service';

@Component({
  selector: 'app-cities',
  standalone: true,
  imports: [CommonModule, FormsModule, forms, DataTable],
  templateUrl: './city.html',
  styleUrl: './city.scss'
})
export class city implements OnInit {

  private citiesService = inject(CitiesServices);
  private DropDownService = inject(GlobalDropdownService);
  private notificationService = inject(NotificationService);
  private cdr = inject(ChangeDetectorRef);

  isLoading = false;
  showAddForm = false;

  // Get Cities
  cities: CityListModel[] = [];

  search = '';
  pageNumber = 1;
  pageSize = 10;

  totalCount = 0;
  filteredCount = 0;

  ngOnInit(): void {
    this.loadCities();
  }

  cityColumns: TableColumn[] = [
  {
    key: 'cityName',
    label: 'City Name',
    type: 'text',
    sortable: true
  },
  {
    key: 'countryName',
    label: 'Country Name',
    type: 'text',
    sortable: true
  },
  {
    key: 'provinceName',
    label: 'Province Name',
    type: 'text',
    sortable: true
  },
  {
    key: 'isActive',
    label: 'Status',
    type:'status'
  },
  {
    key: 'userName',
    label: 'Created By',
    type: 'text'
  },
  {
    key: 'createdOn',
    label: 'Created On',
    type: 'date'
  }
];


cityActions: TableAction[] = [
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

  // =========================
  // GET CITIES
  // =========================

  loadCities(): void {

    const request: GetCitiesListRequest = {
      search: this.search,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    };

    this.citiesService.getCitiesList(request).subscribe({

      next: (response) => {
        if (response.success) {

          this.cities = [...(response.data ?? [])];

          this.totalCount = response.totalCount ?? 0;
          this.filteredCount = response.totalCount ?? 0;

          this.cdr.detectChanges();
        } else {

          this.cities = [];
          this.notificationService.error(response.message);

        }

      },

      error: (error) => {
        this.notificationService.error(
          error?.error?.message || 'Failed to load cities'
        );

      }

    });
  }

  onSearch(): void {
    this.pageNumber = 1;
    this.loadCities();
  }

  onPageChange(page: number): void {
    this.pageNumber = page;
    this.loadCities();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.pageNumber = 1;
    this.loadCities();
  }































  // =========================
  // ADD CITY FORM
  // =========================





  formModel: AddCityModel = this.getEmptyModel();

  formFields: FormField[] = [
    {
      key: 'cityName',
      label: 'City Name',
      type: 'text',
      placeholder: 'Enter city name',
      required: true
    },
    {
      key: 'countryId',
      label: 'Country',
      type: 'select',
      placeholder: 'Select country',
      required: true,
      options: []
    },
    {
      key: 'provinceId',
      label: 'Province',
      type: 'select',
      placeholder: 'Select province',
      required: true,
      disabled: true,
      options: []
    },
    {
      key: 'isActive',
      label: 'Status',
      type: 'checkbox',
      required: false
    }
  ];

  formButtons: FormButton[] = [
    {
      label: 'Save City',
      type: 'submit',
      style: 'primary',
      loading: false
    },
    {
      label: 'Cancel',
      type: 'button',
      style: 'secondary'
    }
  ];

  getEmptyModel(): AddCityModel {
    return {
      cityName: '',
      countryId: 0,
      provinceId: 0,
      isActive: true
    };
  }

openAddCity(): void {
  this.formModel = this.getEmptyModel();
  this.showAddForm = true;

  // Reset province dropdown
  this.updateFieldOptions('provinceId', []);
  this.setFieldDisabled('provinceId', true);

  // Load countries
  this.loadCountries();
}

// import { finalize } from 'rxjs';

onFormSubmit(model: AddCityModel): void {
  if (this.isLoading) return;

  const payload: AddCityModel = {
    cityName: model.cityName?.trim(),
    countryId: Number(model.countryId),
    provinceId: Number(model.provinceId),
    isActive: model.isActive ?? true
  };

  if (!payload.cityName) {
    this.notificationService.error('City name is required');
    return;
  }

  if (payload.countryId <= 0) {
    this.notificationService.error('Please select a country');
    return;
  }

  if (payload.provinceId <= 0) {
    this.notificationService.error('Please select a province');
    return;
  }

  this.isLoading = true;

  this.citiesService.addCity(payload)
    .pipe(
      finalize(() => {
        this.isLoading = false;
        this.cdr.detectChanges();
      })
    )
    .subscribe({
      next: (response) => {
        if (response.success) {
          this.notificationService.success(
            response.message || 'City added successfully'
          );

          this.formModel = this.getEmptyModel();
          this.showAddForm = false;
          this.pageNumber = 1;
          this.loadCities();
        }
      },
      error: (error) => {
        console.error('Add City Error:', error);
        // Error notification is handled by the HTTP interceptor.
        // Keep the form open so the user can correct the city name.
      }
    });
}

  onFormCancel(): void {
    this.formModel = this.getEmptyModel();
    this.showAddForm = false;
  }



  // =========================
  // UPDATE FORM FIELD OPTIONS
  // =========================

 updateFieldOptions(key: string, options: any[]): void {
  this.formFields = this.formFields.map(field =>
    field.key === key
      ? { ...field, options: [...options] }
      : field
  );

  this.cdr.detectChanges();
}

  setFieldDisabled(key: string, disabled: boolean): void {
  this.formFields = this.formFields.map(field =>
    field.key === key
      ? { ...field, disabled }
      : field
  );

  this.cdr.detectChanges();
}


  // =========================
  // LOAD COUNTRIES
  // =========================

loadCountries(): void {
  this.DropDownService.getCountries().subscribe({
    next: (response) => {
      const countries = response.data ?? [];
      const options = countries.map((item: any) => ({
        label: item.Text ?? item.text ?? item.countryName,
        value: Number(item.Value ?? item.value ?? item.countryId)
      }));

      this.updateFieldOptions('countryId', options);
    },
    error: (error) => {
      this.notificationService.error(
        error?.error?.message || 'Failed to load countries'
      );
    }
  });
}


  // =========================
  // LOAD PROVINCES
  // =========================

 loadProvinces(countryId: number): void {

  this.DropDownService.getProvincesByCountryId(countryId).subscribe({

    next: (response) => {

      const provinces = response.data ?? [];

      const options = provinces.map((item: any) => ({
        label: item.TEXT ?? item.Text ?? item.text ?? item.provinceName,
        value: Number(item.Value ?? item.value ?? item.provinceId)
      }));

      this.updateFieldOptions('provinceId', options);

      // Enable only when provinces exist
      this.setFieldDisabled('provinceId', options.length === 0);

    },

    error: (error) => {
      this.setFieldDisabled('provinceId', true);

      this.notificationService.error(
        error?.error?.message || 'Failed to load provinces'
      );
    }

  });
}


  // =========================
  // COUNTRY CHANGE
  // =========================

onFieldChange(event: any): void {

  if (event.key === 'countryId') {

    const countryId = Number(event.value);

    // Reset previously selected province
    this.formModel.provinceId = 0;

    // Clear and disable province dropdown
    this.updateFieldOptions('provinceId', []);
    this.setFieldDisabled('provinceId', true);

    if (countryId > 0) {
      this.loadProvinces(countryId);
    }
  }
}
}
