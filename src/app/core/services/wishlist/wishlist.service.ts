import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Service()
export class WishlistService {
  private _HttpClient = inject(HttpClient);
  private readonly storageKey = 'unLoggedWishlist';

  productIds = signal<string[]>([]);

  GetLoggedUserWishlist(): Observable<any> {
    return this._HttpClient.get(`${environment.baseURL}/api/v1/wishlist`);
  }

  AddProductToWishlist(productId: string): Observable<any> {
    return this._HttpClient.post(`${environment.baseURL}/api/v1/wishlist`, { productId });
  }

  RemoveProductFromWishlist(productId: string): Observable<any> {
    return this._HttpClient.delete(`${environment.baseURL}/api/v1/wishlist/${productId}`);
  }

  loadGuestWishlist(): string[] {
    if (typeof localStorage === 'undefined') return [];

    try {
      const savedIds: unknown = JSON.parse(localStorage.getItem(this.storageKey) ?? '[]');
      const ids = Array.isArray(savedIds) ? savedIds.filter((id): id is string => typeof id === 'string') : [];
      this.productIds.set(ids);
      return ids;
    } catch {
      this.productIds.set([]);
      return [];
    }
  }

  addGuestProduct(productId: string): void {
    const ids = [...new Set([...this.loadGuestWishlist(), productId])];
    this.saveGuestWishlist(ids);
  }

  removeGuestProduct(productId: string): void {
    const ids = this.loadGuestWishlist().filter((id) => id !== productId);
    this.saveGuestWishlist(ids);
  }

  setProductIds(ids: string[]): void {
    this.productIds.set([...new Set(ids.filter((id): id is string => typeof id === 'string' && id.length > 0))]);
  }

  isSaved(productId: string): boolean {
    return this.productIds().includes(productId);
  }

  private saveGuestWishlist(ids: string[]): void {
    this.productIds.set(ids);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(ids));
    }
  }
}
