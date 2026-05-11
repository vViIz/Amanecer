import { Component, ElementRef, EventEmitter, HostListener, Input, Output, ViewChild } from '@angular/core';
import { Apartment } from '../../../core/models/Apartment';
import { CommonModule } from '@angular/common';
import { APARTMENT_TABS } from '../apartment-ui.config';
import { TranslateModule } from '@ngx-translate/core';
import { SortOption } from '../../../core/models/SortOption';
import { CustomSelectComponent } from "../../../shared/ui/form/custom-select/custom-select.component";
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-apartment-details',
  imports: [
    CommonModule,
    TranslateModule,
    CustomSelectComponent,
    ReactiveFormsModule
  ],
  templateUrl: './apartment-details.component.html',
  styleUrl: './apartment-details.component.scss'
})
export class ApartmentDetailsComponent {

  @Input() mode: 'view' | 'edit' = 'view';
  @Input() canEdit: boolean = false;
  @Input() apartment!: Apartment;
  @Input() form!: FormGroup;

  @Output() edit = new EventEmitter<void>();

  tabs = APARTMENT_TABS;
  activeTabIndex = 0;
  openSelectKey: string | null = null;


  editClicked() {
    this.edit.emit();
  }


  hasValue(value: unknown): boolean {
    return value !== null && value !== undefined;
  }



  setTab(index: number) {
    this.activeTabIndex = index;
  }


  @ViewChild('container') container!: ElementRef<HTMLDivElement>;

  fullNumber = '+36301234567';
  maskedNumber = '+36 30 XXX XXXX';

  revealed = false;

  width = 60;
  private isDragging = false;
  private startX = 0;
  private startWidth = 60;

  startDrag(event: PointerEvent) {
    this.isDragging = true;
    this.startX = event.clientX;
    this.startWidth = this.width;
  }

  onDrag(event: PointerEvent) {
    if (!this.isDragging) return;

    const deltaX = this.startX - event.clientX;
    const containerWidth = this.container.nativeElement.offsetWidth;

    let newWidth = this.startWidth + deltaX;

    if (newWidth < 60) newWidth = 60;
    if (newWidth > containerWidth) newWidth = containerWidth;

    this.width = newWidth;

    if (this.width >= containerWidth) {
      this.completeReveal();
    }
  }

  endDrag() {
    this.isDragging = false;

    // ha nem ért a végére → visszacsúszik
    if (!this.revealed) {
      this.width = 60;
    }
  }

  completeReveal() {
    this.revealed = true;
    this.isDragging = false;

    setTimeout(() => {
      this.width = 60; // animált reset
    }, 200);
  }





  booleanOptions: SortOption[] = [
    { value: '', label: 'APARTMENTS.COMMON.NOT_SPECIFIED' },
    { value: 'true', label: 'APARTMENTS.COMMON.YES' },
    { value: 'false', label: 'APARTMENTS.COMMON.NO' }
  ];

  getEnumOptions(enumObj: any, prefix: string): SortOption[] {
    return Object.values(enumObj).map(value => ({
      value: value as string,
      label: `${prefix}.${value}`
    }));
  }


  toggleSelect(key: string) {
    this.openSelectKey = this.openSelectKey === key ? null : key;
  }

  onSelectChange(key: string, value: string) {
    this.form.get(key)?.setValue(value);
    this.openSelectKey = null;
  }


  @HostListener('document:mousedown', ['$event'])
  closeAll(event: Event) {
    if (!(event.target as HTMLElement).closest('.custom-select')) {
      this.openSelectKey = null;
    }
  }

  trackByField(index: number, field: any) {
    return field.key;
  }

  get activeTab() {
    return this.tabs[this.activeTabIndex];
  }

  ngOnInit() {
    for (const tab of this.tabs) {
      for (const field of tab.fields) {
        if (field.type === 'select') {
          field.options = Object.values(field.enumObj).map(value => ({
            value: value as string,
            label: `${field.prefix}.${value}`
          }));
        }
      }
    }
  }
}
