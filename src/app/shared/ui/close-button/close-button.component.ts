import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-close-button',
  imports: [],
  templateUrl: './close-button.component.html',
  styleUrl: './close-button.component.scss'
})
export class CloseButtonComponent {
  @Input() color: 'dark' | 'light' = 'dark';
  @Input() size = 24;

  @Output() close = new EventEmitter<void>();
}
