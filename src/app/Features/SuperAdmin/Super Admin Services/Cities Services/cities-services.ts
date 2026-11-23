import { inject, Injectable } from '@angular/core';
import { ApiService } from '../../../../Core/Services/API Services/api-service';
import { HttpClient } from '@angular/common/http';
import { AddCityModel, AddCityResponse, GetCitiesListRequest, GetCitiesListResponse } from '../../Super Admin Models/Cities Models/cities-model';

@Injectable({ providedIn: 'root' })
export class CitiesServices {

    private readonly apiService = inject(ApiService);
    private readonly http = inject(HttpClient);

    addCity(model: AddCityModel) {
        return this.apiService.post<AddCityResponse>(
            `SuperAdminSetup/AddCity`,
            model
        );
    }



    // Get Cities
    getCitiesList(request: GetCitiesListRequest) {
        return this.apiService.post<GetCitiesListResponse>(
            `SuperAdminSetup/GetCitiesList`,
            request
        );
    }
}