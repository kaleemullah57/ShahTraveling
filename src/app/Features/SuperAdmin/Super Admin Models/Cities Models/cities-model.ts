export interface CitiesModel {}



// Get Cities
export interface GetCitiesListRequest {
  search: string;
  pageNumber: number;
  pageSize: number;
}

export interface CityListModel {
  cityId: number;
  cityName: string;
  countryId: number;
  countryName: string;
  provinceId: number;
  provinceName: string;
  isActive : boolean;
  createdOn: string;
  createdById: number;
  userName: string;
}

export interface GetCitiesListResponse {
  success: boolean;
  statusCode: number;
  message: string;
  totalCount: number;
  data: CityListModel[];
}


// Add Cities 
export interface AddCityModel {
  cityName: string;
  countryId: number;
  provinceId: number;
  isActive: boolean;
}
export interface AddCityResponse {
  success: boolean;
  statusCode: number;
  message: string;
}