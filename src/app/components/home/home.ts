import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LandingComponent } from '../landing/landing.component';
import { LandingMerruicComponent } from '../landing-merruic/landing-merruic';
import { LandingVmaComponent } from '../landing-vma/landing-vma';
import { getBrand } from '../../utils/brand';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, LandingComponent, LandingMerruicComponent, LandingVmaComponent],
  template: `
    <app-landing *ngIf="brand === 'ivan'"></app-landing>
    <app-landing-merruic *ngIf="brand === 'merruic'"></app-landing-merruic>
    <app-landing-vma *ngIf="brand === 'vma'"></app-landing-vma>
  `
})
export class HomeComponent {
  brand = getBrand();
}
