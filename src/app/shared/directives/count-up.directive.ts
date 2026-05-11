import { Directive, ElementRef, Input, OnInit } from '@angular/core';
import { CountUp } from 'countup.js';

@Directive({
  selector: '[appCountUp]'
})
export class CountUpDirective implements OnInit {
  @Input() endValue = 0;
  @Input() duration = 3;

  private observer!: IntersectionObserver;

  constructor(private el: ElementRef) { }

  ngOnInit() {
    this.observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const countUp = new CountUp(this.el.nativeElement, this.endValue, {
            duration: this.duration,
            separator: ' ',
          });
          countUp.start();
          this.observer.disconnect();
        }
      });
    });
    this.observer.observe(this.el.nativeElement);
  }

}
