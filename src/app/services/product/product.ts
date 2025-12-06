import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
interface Producte {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
  rating: {
    rate: number;
    count: number;
  };
}
@Injectable({
  providedIn: 'root',
})
export class Product {
  private http = inject(HttpClient);
  private baseUrl = 'https://fakestoreapi.com';

  getProducts(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/products`);
  }
}
