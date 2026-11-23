import { TestBed } from '@angular/core/testing';

import { CitiesServices } from './cities-services';

describe('CitiesServices', () => {
  let service: CitiesServices;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(CitiesServices);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
