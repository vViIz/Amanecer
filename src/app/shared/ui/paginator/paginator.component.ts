import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-paginator',
  imports: [CommonModule],
  templateUrl: './paginator.component.html',
  styleUrl: './paginator.component.scss'
})
export class PaginatorComponent {
  @Input() totalPages = 12;   // összes oldal
  @Input() currentPage = 1;   // éppen aktív oldal

  @Output() pageChange = new EventEmitter<number>();
  @Input() compact = false;



  get pages(): (number | string)[] {
    const total = this.totalPages;
    const current = this.currentPage;

    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);

    // első három
    if (current < 3) {
      return [1, 2, 3, '...', total - 2, total - 1, total];
    }

    // utolsó három
    if (current > total - 2) {
      return [1, 2, 3, '...', total - 2, total - 1, total];
    }

    // ha pontosan 3, középen legyen (2,3,4)
    if (current === 3) {
      return [1, '...', 2, 3, 4, '...', total];
    }

    // ha pontosan total-2, középen legyen (total-3,total-2,total-1)
    if (current === total - 2) {
      return [1, '...', total - 3, total - 2, total - 1, '...', total];
    }

    // középen bárhol máshol
    return [1, '...', current - 1, current, current + 1, '...', total];
  }



  goToPage(page: number | string) {
    if (page === '...') return;
    this.currentPage = page as number;
    this.pageChange.emit(this.currentPage);
  }




  prev() {
    if (this.currentPage > 1){
      this.currentPage--;
    this.pageChange.emit(this.currentPage);
    } 
  }




  next() {
    if (this.currentPage < this.totalPages){
      this.currentPage++;
    this.pageChange.emit(this.currentPage);
    } 
  }




  get activeIndex(): number {
    return this.pages.findIndex(p => p === this.currentPage);
  }
}
