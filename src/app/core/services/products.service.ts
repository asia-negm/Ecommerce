import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';

@Service()
export class ProductsService {
  private _HttpClient= inject(HttpClient)

  GetAllProducts():Observable<any>{
    return this._HttpClient.get(`${environment.baseURL}/api/v1/products`)
  }

  GetProductsByCategory(categoryId: string): Observable<any> {
    const encodedCategoryId = encodeURIComponent(categoryId);
    return this._HttpClient.get(`${environment.baseURL}/api/v1/products?category=${encodedCategoryId}&limit=100`);
  }

  GetSpecificProducts(pId:string):Observable<any>{
        return this._HttpClient.get(`${environment.baseURL}/api/v1/products/${pId}`)

  }
}

