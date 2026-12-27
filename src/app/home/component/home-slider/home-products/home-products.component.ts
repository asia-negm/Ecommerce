import { Component, inject, input, InputSignal, OnInit, signal } from '@angular/core';
import { ProductsService } from '../../../../core/services/products.service';
import { IProducts } from '../../../../core/models/product/iproducts.interface';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../../../core/services/cart/cart.service';
import { ToastrService } from '@openng/ngx-toastr';
import { CookieService } from 'ngx-cookie-service';
import {  NgxSpinnerService } from 'ngx-spinner';
import { AllProductComponent } from '../../../../shared/componets/allProduct/all-product/all-product.component';

@Component({
  imports: [CurrencyPipe, RouterLink, AllProductComponent],
  selector: 'app-home-products',
  styleUrl: './home-products.component.css',
  templateUrl: './home-products.component.html',
})
export class HomeProductsComponent implements OnInit{
  private _ProductsService = inject(ProductsService);
  private _CartService = inject(CartService)
  private _ToastrService = inject(ToastrService)
  private _CookieService = inject(CookieService)
  private _NgxSpinnerService = inject(NgxSpinnerService)
  products = signal<IProducts[]>([]);

    flag:InputSignal<boolean> = input.required()


ngOnInit(): void {
 this.GetAllProducts()
}

GetAllProducts(){
  this._NgxSpinnerService.show()
  this._ProductsService.GetAllProducts().subscribe({
    next:(res)=>{
      console.log(res)
      this.products.set(res.data)
        this._NgxSpinnerService.hide()


    },
    error:(err)=> {
      console.log(err)

    },
  })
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


}
