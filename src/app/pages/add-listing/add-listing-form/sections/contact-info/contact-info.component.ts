import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ModalComponent } from '../../../../../shared/ui/modal/modal.component';
import { User } from '../../../../../core/models/User';



@Component({
  selector: 'app-contact-info',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    ModalComponent
  ],
  templateUrl: './contact-info.component.html',
  styleUrl: './contact-info.component.scss',
  changeDetection: ChangeDetectionStrategy.Default 
})
export class ContactInfoComponent {
  @Input() user!: User | null;
  @Input() group!: FormGroup;
  @Output() next = new EventEmitter<void>();

  isInfoModalOpen = false;

  onNext() {
    if (this.group.valid) {
      this.next.emit();
    } else {
      this.group.markAllAsTouched();
    }
  } 

  openInfoModal() {
    this.isInfoModalOpen = true;
  }
}
