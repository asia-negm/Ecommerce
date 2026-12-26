import { Component, inject, signal } from '@angular/core';
import { Category } from '../core/models/product/iproducts.interface';
import { CategoriesService } from '../core/services/Categories/categories.service';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  selector: 'app-categories',
  styleUrl: './categories.component.css',
  templateUrl: './categories.component.html',
})
export class CategoriesComponent {
  private _CategoriesService = inject(CategoriesService);

  categories = signal<Category[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit(): void {
    this._CategoriesService.GetAllCategories().subscribe({
      next: (res) => {
        this.categories.set(res.data ?? []);
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load categories. Please try again.');
        this.isLoading.set(false);
      },
    });
  }
}
