import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApartmentEditPageComponent } from './apartment-edit-page.component';

describe('ApartmentEditPageComponent', () => {
  let component: ApartmentEditPageComponent;
  let fixture: ComponentFixture<ApartmentEditPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApartmentEditPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApartmentEditPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
