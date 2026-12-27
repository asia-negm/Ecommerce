import { Component, inject, OnInit ,signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ProductsService } from '../core/services/products.service';
import { IProducts } from '../core/models/product/iproducts.interface';
import { CarouselModule, OwlOptions } from 'ngx-owl-carousel-o';
import { CartService } from '../core/services/cart/cart.service';
import { ToastrService } from '@openng/ngx-toastr';
import { CreateCommentComponent } from '../create-comment/create-comment.component';
import { WishlistService } from '../core/services/wishlist/wishlist.service';
import { CookieService } from 'ngx-cookie-service';


@Component({
  imports: [CarouselModule, CreateCommentComponent],
  selector: 'app-p-details',
  styleUrl: './p-details.component.css',
  templateUrl: './p-details.component.html',
})
export class PDetailsComponent implements OnInit{
   customOptions: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
    navText: ['<', '>'],
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 3
      },
      940: {
        items: 4
      }
    },
    nav: true
  }
  private _ActivatedRoute= inject(ActivatedRoute);
  private _ProductsService= inject(ProductsService);
  private _CartService= inject(CartService);
  private _ToastrService= inject(ToastrService);
  private _CookieService = inject(CookieService);
  readonly _WishlistService = inject(WishlistService);
  pDetails =signal<IProducts>(  {} as IProducts)
  pId =signal<string>('')

  ngOnInit(): void {
    if (this._CookieService.check('token') || this._CookieService.check('userToken')) {
      this._WishlistService.GetLoggedUserWishlist().subscribe({
        next: (res) => {
          const products = Array.isArray(res.data) ? res.data : [];
          this._WishlistService.setProductIds(products.map((item: any) => item.product?._id ?? item.product?.id ?? item._id ?? item.id).filter(Boolean));
        },
        error: () => this._WishlistService.setProductIds([]),
      });
    } else {
      this._WishlistService.loadGuestWishlist();
    }

    this._ActivatedRoute.paramMap.subscribe( (route) =>{
    const id = route.get('id');
    if (id){
      this.pId.set(id);
    this.GetProductsDetails()

  }
  });
}

  GetProductsDetails(){
  this._ProductsService.GetSpecificProducts(this.pId()).subscribe({
    next:(res)=>{
      console.log(res);
      this.pDetails.set(res.data)
    }
  })
  }

  addToProduct(p_id:string){
  if (this._CookieService.check('token') || this._CookieService.check('userToken')) {
    this._CartService.AddProductToCart(p_id).subscribe({
      next:(res)=>{
        this._ToastrService.success(res.message , 'Add To Cart');
        this._CartService.count.set(res.numOfCartItems);
      },
      error: (err) => this._ToastrService.error(err.error?.message || 'Could not add this product', 'Cart'),
    });
    return;
  }

  this._CartService.AddGuestProductToCart(p_id);
  this._ToastrService.success('Product added to cart', 'Add To Cart');
}

toggleWishlist(): void {
  const productId = this.pDetails()._id;
  if (!productId) return;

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

  const isSaved = this._WishlistService.isSaved(productId);
  const request = isSaved
    ? this._WishlistService.RemoveProductFromWishlist(productId)
    : this._WishlistService.AddProductToWishlist(productId);

  request.subscribe({
    next: (res) => {
      if (isSaved) {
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
