import { AfterViewInit, Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Flowbite } from '../../../core/services/flowbite/flowbite';
import { initFlowbite } from 'flowbite';
import { CookieService } from 'ngx-cookie-service';
import { AuthService } from '../../../core/services/Auth/auth.service';
import { LoggedUser } from '../../../core/models/logged-user.IloggedUser';
import { CartService } from '../../../core/services/cart/cart.service';
import { CategoriesService } from '../../../core/services/Categories/categories.service';
import { Category } from '../../../core/models/product/iproducts.interface';

@Component({
  imports: [RouterLink , RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.component.css',
  templateUrl: './navbar.component.html',
})
export class NavbarComponent implements OnInit   {
  private _Flowbite= inject(Flowbite);
  private _AuthService =inject(AuthService);
  private _CookieService = inject(CookieService);
  private _CartService = inject(CartService)
  private _CategoriesService = inject(CategoriesService)
  categories = signal<Category[]>([])
  isLogged = computed( ()=> this._AuthService.isLogging() )
  userDetails = computed( ()=> this._AuthService.userOnfo)
  cartBage = computed( ()=> this._CartService.count())

   ngOnInit(): void {
    this._CategoriesService.GetAllCategories().subscribe({
      next: (res) => this.categories.set(res.data ?? []),
      error: () => this.categories.set([]),
    });

    if(this._CookieService.check('token') || this._CookieService.check('userToken')){
      this._AuthService.isLogging.set(true)
      this._AuthService.decodeToken()
      this._CartService.getCount()
    } else {
      const guestItems = this._CartService.GetGuestCart();
      this._CartService.count.set(guestItems.reduce((total, item) => total + item.quantity, 0));
    }
    this._Flowbite.loadFlowbite((flowbite) => {
      initFlowbite();
    });
  }

  ngAfterViewInit(): void {
     this._Flowbite.loadFlowbite((flowbite) => {
      initFlowbite();
    });
  }

  logOut(){
    this._CookieService.delete('userToken');
    this._AuthService.isLogging.set(false);
    this._AuthService.userOnfo.set( {} as LoggedUser)
  }
}
