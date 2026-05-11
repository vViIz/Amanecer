import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-password-toggle',
  imports: [CommonModule],
  templateUrl: './password-toggle.component.html',
  styleUrl: './password-toggle.component.scss'
})
export class PasswordToggleComponent {
  @Input() isVisible: boolean = false;
  @Output() isVisibleChange = new EventEmitter<boolean>();

  toggleVisibility() {
    this.isVisible = !this.isVisible;
    this.isVisibleChange.emit(this.isVisible);
  }
}
