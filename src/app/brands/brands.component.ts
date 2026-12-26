import { Component, inject, signal } from '@angular/core';
import { BrandsService } from '../core/services/Brands/brands.service';
import { Ibrands } from '../core/models/IBrands/ibrands.interface';

@Component({
  imports: [],
  selector: 'app-brands',
  styleUrl: './brands.component.css',
  templateUrl: './brands.component.html',
})
export class BrandsComponent {
  private _BrandsService = inject(BrandsService);

  brands = signal<Ibrands[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit(): void {
    this._BrandsService.GetAllBrands().subscribe({
      next: (res) => {
        this.brands.set(res.data ?? []);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load brands. Please try again.');
        this.isLoading.set(false);
      },
    });
  }
}
