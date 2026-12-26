import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Category } from '../core/models/product/iproducts.interface';
import { CategoriesService } from '../core/services/Categories/categories.service';
import { AllProductComponent } from '../shared/componets/allProduct/all-product/all-product.component';

@Component({
  imports: [AllProductComponent, RouterLink],
  selector: 'app-c-details',
  styleUrl: './c-details.component.css',
  templateUrl: './c-details.component.html',
})
export class CDetailsComponent {
  private _ActivatedRoute = inject(ActivatedRoute);
  private _CategoriesService = inject(CategoriesService);

  categoryId = signal('');
  category = signal<Category | null>(null);

  ngOnInit(): void {
    this._ActivatedRoute.paramMap.subscribe((params) => {
      this.categoryId.set(params.get('id') ?? '');
      this.loadCategory();
    });
  }

  private loadCategory(): void {
    this._CategoriesService.GetAllCategories().subscribe({
      next: (res) => {
        const categories: Category[] = res.data ?? [];
        this.category.set(categories.find((item) => item._id === this.categoryId()) ?? null);
      },
      error: () => this.category.set(null),
    });
  }
}
