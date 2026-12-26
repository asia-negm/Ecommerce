import { HttpClient } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';

@Service()
export class CartService {
  private _HttpClient=inject(HttpClient);
  private readonly guestCartKey = 'unLoggedCart';
  count = signal<number>(0)

  GetGuestCart(): { productId: string; quantity: number }[] {
    if (typeof localStorage === 'undefined') return [];

    try {
      const cart: unknown = JSON.parse(localStorage.getItem(this.guestCartKey) ?? '[]');
      if (!Array.isArray(cart)) return [];
      return cart.filter((item): item is { productId: string; quantity: number } =>
        typeof item?.productId === 'string' && typeof item?.quantity === 'number' && item.quantity > 0
      );
    } catch {
      return [];
    }
  }

  AddGuestProductToCart(productId: string): number {
    const cart = this.GetGuestCart();
    const existingItem = cart.find((item) => item.productId === productId);
    if (existingItem) existingItem.quantity += 1;
    else cart.push({ productId, quantity: 1 });
    this.saveGuestCart(cart);
    return this.count();
  }

  UpdateGuestProductQuantity(productId: string, quantity: number): void {
    const cart = this.GetGuestCart().map((item) => item.productId === productId ? { ...item, quantity } : item);
    this.saveGuestCart(cart.filter((item) => item.quantity > 0));
  }

  RemoveGuestProductFromCart(productId: string): void {
    this.saveGuestCart(this.GetGuestCart().filter((item) => item.productId !== productId));
  }

  ClearGuestCart(): void {
    this.saveGuestCart([]);
  }

  private saveGuestCart(cart: { productId: string; quantity: number }[]): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.guestCartKey, JSON.stringify(cart));
    }
    this.count.set(cart.reduce((total, item) => total + item.quantity, 0));
  }

  getCount(){
    this.GetLoggedUserCart().subscribe({
      next:(res)=>{
        this.count.set(res.numOfCartItems)
      }
    })
  }

  AddProductToCart(p_id:string):Observable<any>{
    return this._HttpClient.post(`${environment.baseURL}/api/v2/cart` , {productId:p_id })
  }
  GetLoggedUserCart():Observable<any>{
    return this._HttpClient.get(`${environment.baseURL}/api/v2/cart` )
  }
  UpdateCartProductQuantity(p_id:string , count:number):Observable<any>{
    return this._HttpClient.put(`${environment.baseURL}/api/v2/cart/${p_id}`,{"count":count} )
  }
  RemoveProductFromCart(p_id:string):Observable<any>{
    return this._HttpClient.delete(`${environment.baseURL}/api/v2/cart/${p_id}` )
  }
  ClearUserCart():Observable<any>{
    return this._HttpClient.delete(`${environment.baseURL}/api/v2/cart/` )
  }
  ApplyCouponToCart(coupon:string):Observable<any>{
    return this._HttpClient.put(`${environment.baseURL}/api/v2/cart/applyCoupon` , {"couponName":coupon})
  }

}
