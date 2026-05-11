import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApartmentViewPageComponent } from './apartment-view-page.component';

describe('ApartmentViewPageComponent', () => {
  let component: ApartmentViewPageComponent;
  let fixture: ComponentFixture<ApartmentViewPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApartmentViewPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApartmentViewPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
