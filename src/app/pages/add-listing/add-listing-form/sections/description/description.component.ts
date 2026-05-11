import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CommonModule } from '@angular/common';
import {  TranslateModule } from '@ngx-translate/core';


@Component({
  selector: 'app-description',
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './description.component.html',
  styleUrl: './description.component.scss',
  changeDetection: ChangeDetectionStrategy.Default 
})
export class DescriptionComponent implements OnInit {
  @Input() maxLength!: number;
  @Input() group!: FormGroup;
  @Output() next = new EventEmitter<void>();

  //kézzel állítjuk a blur eseményt, mivel a charactercounter miatt a formba updateOn: 'change' szükséges
  hasBlurred = false;

  ngOnInit() {
    if(this.group.invalid && this.group.touched){
      this.onBlur();
    }

    this.group.get('description')?.valueChanges.subscribe(() => {
      this.hasBlurred = false;
    });
  }

  onBlur() {
    this.hasBlurred = true;
  }


  onNext() {
    if (this.group.valid) {
      this.next.emit();
    } else {
      this.onBlur();
      this.group.markAllAsTouched();
    }
  }
}
