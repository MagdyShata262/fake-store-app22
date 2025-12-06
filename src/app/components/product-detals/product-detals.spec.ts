import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductDetals } from './product-detals';

describe('ProductDetals', () => {
  let component: ProductDetals;
  let fixture: ComponentFixture<ProductDetals>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductDetals]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductDetals);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
