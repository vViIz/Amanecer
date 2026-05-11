import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiCustomSelectComponent } from './multi-custom-select.component';

describe('MultiCustomSelectComponent', () => {
  let component: MultiCustomSelectComponent;
  let fixture: ComponentFixture<MultiCustomSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MultiCustomSelectComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiCustomSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
