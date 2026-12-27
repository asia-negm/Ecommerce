import { DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/services/cart/cart.service';
import { ICart } from '../core/models/cart/icart.interface';
import { ToastrService } from '@openng/ngx-toastr';
import { CookieService } from 'ngx-cookie-service';
import { ProductsService } from '../core/services/products.service';
import { IProducts } from '../core/models/product/iproducts.interface';

type CartItem = { id: number; name: string; category: string; sku: string; price: number; image: string; quantity: number };

@Component({
  imports: [DecimalPipe, RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.component.css',
  templateUrl: './cart.component.html',
})
export class CartComponent implements OnInit {

  private _CartService =inject(CartService);
  private _ToastrService =inject(ToastrService)
  private _CookieService = inject(CookieService);
  private _ProductsService = inject(ProductsService);
  CartDetails =signal<ICart>( {} as ICart)
  isGuest = signal(false);

  ngOnInit(): void {
    if (!this.isLoggedIn()) {
      this.isGuest.set(true);
      this.loadGuestCart();
      return;
    }

    this._CartService.GetLoggedUserCart().subscribe({
      next:(res)=>{
        console.log(res)
        this.CartDetails.set(res)
      }
    })
  }

  updateCartCount(p_id:string ,count:number){
    if(count >= 1){
      if (this.isGuest()) {
        this._CartService.UpdateGuestProductQuantity(p_id, count);
        this.loadGuestCart();
        return;
      }

      this._CartService.UpdateCartProductQuantity(p_id , count).subscribe({
        next:(res)=>{
    console.log(res);
               this.CartDetails.set(res)

        }
      })

    }
  }

  removeFromCart(p_id:string){
    if (this.isGuest()) {
      this._CartService.RemoveGuestProductFromCart(p_id);
      this.loadGuestCart();
      return;
    }

    this._CartService.RemoveProductFromCart(p_id).subscribe({
      next:(res)=>{
              this._ToastrService.warning(res.message , ' Remove product ')
              this.CartDetails.set(res)

      }
    })
  }
  clearProducts(){
    if (this.isGuest()) {
      this._CartService.ClearGuestCart();
      this.loadGuestCart();
      return;
    }

    this._CartService.ClearUserCart().subscribe({
    next:(res)=>{
         this._ToastrService.warning(res.message , 'Clear all ')
              this.CartDetails.set(res)
    }
    })
  }

  private loadGuestCart(): void {
    const guestItems = this._CartService.GetGuestCart();
    const itemCount = guestItems.reduce((total, item) => total + item.quantity, 0);
    this._CartService.count.set(itemCount);

    this._ProductsService.GetAllProducts().subscribe({
      next: (res) => {
        const products: IProducts[] = res.data ?? [];
        const cartProducts = guestItems.flatMap((guestItem) => {
          const product = products.find((item) => item._id === guestItem.productId);
          if (!product) return [];
          return [{
            _id: product._id,
            count: guestItem.quantity,
            product,
            price: product.price,
          }];
        });

        this.CartDetails.set({
          status: 'success',
          numOfCartItems: itemCount,
          cartId: '',
          data: {
            _id: 'guest-cart',
            cartOwner: '',
            products: cartProducts,
            createdAt: '',
            updatedAt: '',
            __v: 0,
            totalCartPrice: cartProducts.reduce((total, item) => total + item.price * item.count, 0),
          },
        });
      },
      error: () => this._ToastrService.error('Could not load your saved cart', 'Cart'),
    });
  }

  private isLoggedIn(): boolean {
    return this._CookieService.check('token') || this._CookieService.check('userToken');
  }
}
