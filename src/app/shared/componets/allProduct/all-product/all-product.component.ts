import { Component, inject, input, InputSignal, OnChanges, signal, SimpleChanges } from '@angular/core';
import { ProductsService } from '../../../../core/services/products.service';
import { CartService } from '../../../../core/services/cart/cart.service';
import { ToastrService } from '@openng/ngx-toastr';
import { CookieService } from 'ngx-cookie-service';
import { NgxSpinnerService } from 'ngx-spinner';
import { IProducts } from '../../../../core/models/product/iproducts.interface';
import { RouterLink } from '@angular/router';
import { CurrencyPipe } from '@angular/common';
import { WishlistService } from '../../../../core/services/wishlist/wishlist.service';

@Component({
  imports: [CurrencyPipe, RouterLink],
  selector: 'app-all-product',
  styleUrl: './all-product.component.css',
  templateUrl: './all-product.component.html',
})
export class AllProductComponent implements OnChanges {
  private _ProductsService = inject(ProductsService);
  private _CartService = inject(CartService)
  private _ToastrService = inject(ToastrService)
  private _CookieService = inject(CookieService)
  readonly _WishlistService = inject(WishlistService)
  private _NgxSpinnerService = inject(NgxSpinnerService)
  products = signal<IProducts[]>([]);
  private allProducts = signal<IProducts[]>([]);
  isLoaded = signal(false);
  private hasRequestedProducts = false;

    flag:InputSignal<boolean> = input.required()
    categoryId = input<string | null>(null)


ngOnInit(): void {
 this.loadWishlistState()
 if (!this.hasRequestedProducts) this.GetAllProducts()
}

ngOnChanges(changes: SimpleChanges): void {
  if (changes['categoryId'] && this.hasRequestedProducts) this.GetAllProducts();
}

loadWishlistState(): void {
  if (this._CookieService.check('token') || this._CookieService.check('userToken')) {
    this._WishlistService.GetLoggedUserWishlist().subscribe({
      next: (res) => {
        const products = Array.isArray(res.data) ? res.data : [];
        this._WishlistService.setProductIds(products.map((item: any) => item.product?._id ?? item.product?.id ?? item._id ?? item.id));
      },
      error: () => this._WishlistService.setProductIds([]),
    });
  } else {
    this._WishlistService.loadGuestWishlist();
  }
}

GetAllProducts(){
  this.hasRequestedProducts = true;
  this._NgxSpinnerService.show()
  const categoryId = this.categoryId();
  const request = categoryId
    ? this._ProductsService.GetProductsByCategory(categoryId)
    : this._ProductsService.GetAllProducts();
  this.isLoaded.set(false);

  request.subscribe({
    next:(res)=>{
      console.log(res)
      this.allProducts.set(res.data ?? [])
      this.applyCategoryFilter()
      this.isLoaded.set(true)
        this._NgxSpinnerService.hide()


    },
    error:(err)=> {
      console.log(err)
      this.isLoaded.set(true)
      this._NgxSpinnerService.hide()

    },
  })
}

private applyCategoryFilter(): void {
  const categoryId = this.categoryId();
  const allProducts = this.allProducts();
  this.products.set(categoryId
    ? allProducts.filter((product) => product.category?._id === categoryId)
    : allProducts
  );
}

addToProduct(p_id:string){
  if(this._CookieService.check('token') || this._CookieService.check('userToken')){
    this._CartService.AddProductToCart(p_id).subscribe({
      next:(res)=>{
        this._ToastrService.success(res.message , 'Add To Cart')
        this._CartService.count.set(res.numOfCartItems)
      }
    })

  }else{
    this._CartService.AddGuestProductToCart(p_id);
    this._ToastrService.success('Product added to cart', 'Add To Cart');
  }
}

toggleWishlist(productId: string, event: Event): void {
  event.stopPropagation();
  const isLoggedIn = this._CookieService.check('token') || this._CookieService.check('userToken');

  if (!isLoggedIn) {
    if (this._WishlistService.isSaved(productId)) {
      this._WishlistService.removeGuestProduct(productId);
      this._ToastrService.info('Removed from wishlist', 'Wishlist');
    } else {
      this._WishlistService.addGuestProduct(productId);
      this._ToastrService.success('Added to wishlist', 'Wishlist');
    }
    return;
  }

  const request = this._WishlistService.isSaved(productId)
    ? this._WishlistService.RemoveProductFromWishlist(productId)
    : this._WishlistService.AddProductToWishlist(productId);

  request.subscribe({
    next: (res) => {
      if (this._WishlistService.isSaved(productId)) {
        this._WishlistService.setProductIds(this._WishlistService.productIds().filter((id) => id !== productId));
        this._ToastrService.info(res.message || 'Removed from wishlist', 'Wishlist');
      } else {
        this._WishlistService.setProductIds([...this._WishlistService.productIds(), productId]);
        this._ToastrService.success(res.message || 'Added to wishlist', 'Wishlist');
      }
    },
    error: (err) => this._ToastrService.error(err.error?.message || 'Could not update wishlist', 'Wishlist'),
  });
}


}


