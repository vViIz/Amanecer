import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-modal',
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.scss'
})
export class ModalComponent {
@Input() maxWidth = '400px';
@Input() maxHeight = '600px';

@Output() closed = new EventEmitter<void>();

  private router = inject(Router);

ngOnInit() {
  document.documentElement.style.setProperty('--modal-max-width', this.maxWidth);
}

  close() {
    const hasModalOutlet = this.router.routerState.snapshot.root.children.some(
      r => r.outlet === 'modal'
    );

    if (hasModalOutlet) {
      // Ha router-outlet-ben van, akkor navigate
      this.router.navigate([{ outlets: { modal: null } }]);
    } else {
      // Egyébként csak emit
      this.closed.emit();
    }
  }
}
