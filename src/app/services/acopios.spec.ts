import { TestBed } from '@angular/core/testing';

import { Acopios } from './acopios';

describe('Acopios', () => {
  let service: Acopios;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Acopios);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
