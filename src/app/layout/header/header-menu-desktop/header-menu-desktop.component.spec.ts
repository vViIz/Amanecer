import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HeaderMenuDesktopComponent } from './header-menu-desktop.component';

describe('HeaderMenuDesktopComponent', () => {
  let component: HeaderMenuDesktopComponent;
  let fixture: ComponentFixture<HeaderMenuDesktopComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeaderMenuDesktopComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HeaderMenuDesktopComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
