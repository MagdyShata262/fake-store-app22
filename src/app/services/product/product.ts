import { HttpClient } from '@angular/common/http';
import { inject, Injectable, resource, signal } from '@angular/core';
import { catchError, Observable, tap } from 'rxjs';
export interface Product {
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
export class ProductService {
  private http = inject(HttpClient);
  private baseUrl = 'https://fakestoreapi.com';

  // 🔥 استخدام Signals للتخزين المؤقت
  private productsCache = signal<Product[]>([]);
  private categoriesCache = signal<string[]>([]);

  // 🔥 إشارات لحالة التحميل
  isLoading = signal(false);
  error = signal<string | null>(null);

  // الحصول على المنتجات مع caching
  getProducts(): Observable<Product[]> {
    this.isLoading.set(true);

    return this.http.get<Product[]>(`${this.baseUrl}/products`).pipe(
      tap((products) => {
        this.productsCache.set(products);
        this.isLoading.set(false);
      }),
      catchError((error) => {
        this.error.set('Failed to load products');
        this.isLoading.set(false);
        throw error;
      })
    );
  }

  // الحصول على التصنيفات
  getCategories(): Observable<string[]> {
    return this.http
      .get<string[]>(`${this.baseUrl}/products/categories`)
      .pipe(tap((categories) => this.categoriesCache.set(categories)));
  }

  // 🔥 الحصول على المنتجات من الـ cache
  getCachedProducts() {
    return this.productsCache();
  }

  getCachedCategories() {
    return this.categoriesCache();
  }
}
