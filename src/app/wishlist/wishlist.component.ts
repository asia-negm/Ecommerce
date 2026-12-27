import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { ToastrService } from '@openng/ngx-toastr';
import { IProducts } from '../core/models/product/iproducts.interface';
import { ProductsService } from '../core/services/products.service';
import { CartService } from '../core/services/cart/cart.service';
import { WishlistService } from '../core/services/wishlist/wishlist.service';

@Component({
  imports: [RouterLink],
  selector: 'app-wishlist',
  styleUrl: './wishlist.component.css',
  templateUrl: './wishlist.component.html',
})
export class WishlistComponent {
  private _CookieService = inject(CookieService);
  private _ProductsService = inject(ProductsService);
  private _WishlistService = inject(WishlistService);
  private _CartService = inject(CartService);
  private _ToastrService = inject(ToastrService);

  items = signal<IProducts[]>([]);
  cartProductIds = signal<string[]>([]);
  isLoading = signal(true);
  errorMessage = signal('');

  ngOnInit(): void {
    this.loadCartProductIds();

    if (this.isLoggedIn()) {
      this._WishlistService.GetLoggedUserWishlist().subscribe({
        next: (res) => {
          const items = Array.isArray(res.data) ? res.data.map((item: any) => item.product ?? item) : [];
          this.items.set(items.filter((item: IProducts) => item?._id));
          this._WishlistService.setProductIds(items.map((item: IProducts) => item?._id).filter(Boolean));
          this.isLoading.set(false);
        },
        error: () => {
          this.errorMessage.set('Unable to load your wishlist. Please try again.');
          this.isLoading.set(false);
        },
      });
      return;
    }

    const savedIds = this._WishlistService.loadGuestWishlist();
    this._ProductsService.GetAllProducts().subscribe({
      next: (res) => {
        const products: IProducts[] = res.data ?? [];
        this.items.set(products.filter((product) => savedIds.includes(product._id)));
        this.isLoading.set(false);
      },
      error: () => {
        this.errorMessage.set('Unable to load your saved products. Please try again.');
        this.isLoading.set(false);
      },
    });
  }

  removeItem(productId: string): void {
    if (!this.isLoggedIn()) {
      this._WishlistService.removeGuestProduct(productId);
      this.items.update((items) => items.filter((item) => item._id !== productId));
      return;
    }

    this._WishlistService.RemoveProductFromWishlist(productId).subscribe({
      next: () => {
        this.items.update((items) => items.filter((item) => item._id !== productId));
        this._WishlistService.setProductIds(this._WishlistService.productIds().filter((id) => id !== productId));
        this._ToastrService.success('Removed from wishlist', 'Wishlist');
      },
      error: (err) => this._ToastrService.error(err.error?.message || 'Could not remove this product', 'Wishlist'),
    });
  }

  addToCart(productId: string): void {
    if (this.isLoggedIn()) {
      this._CartService.AddProductToCart(productId).subscribe({
        next: (res) => {
          this._CartService.count.set(res.numOfCartItems);
          this.cartProductIds.update((ids) => ids.includes(productId) ? ids : [...ids, productId]);
          this._ToastrService.success(res.message || 'Product added to cart', 'Cart');
        },
        error: (err) => this._ToastrService.error(err.error?.message || 'Could not add this product', 'Cart'),
      });
      return;
    }

    this._CartService.AddGuestProductToCart(productId);
    this.cartProductIds.update((ids) => ids.includes(productId) ? ids : [...ids, productId]);
    this._ToastrService.success('Product added to cart', 'Cart');
  }

  isInCart(productId: string): boolean {
    return this.cartProductIds().includes(productId);
  }

  private loadCartProductIds(): void {
    if (!this.isLoggedIn()) {
      this.cartProductIds.set(this._CartService.GetGuestCart().map((item) => item.productId));
      return;
    }

    this._CartService.GetLoggedUserCart().subscribe({
      next: (res) => {
        const products = res.data?.products ?? [];
        this.cartProductIds.set(products.map((item: any) => item.product?._id ?? item._id).filter(Boolean));
      },
      error: () => this.cartProductIds.set([]),
    });
  }

  private isLoggedIn(): boolean {
    return this._CookieService.check('token') || this._CookieService.check('userToken');
  }
}
