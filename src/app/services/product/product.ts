// services/product.service.ts
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, signal, computed } from '@angular/core';
import { Observable, throwError, catchError, tap } from 'rxjs';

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

  // 🔥 1. Signals للحالة
  private productsSignal = signal<Product[]>([]);
  private categoriesSignal = signal<string[]>([]);
  public loading = signal(false);
  public error = signal<string | null>(null);

  // 🔥 2. Readonly Signals للاستخدام الخارجي
  public products = this.productsSignal.asReadonly();
  public categories = this.categoriesSignal.asReadonly();

  // 🔥 3. Computed Signals
  public totalProducts = computed(() => this.products().length);

  public productsByCategory = computed(() => {
    const categories = this.categories();
    const products = this.products();

    return categories.map((category) => ({
      category,
      products: products.filter((p) => p.category === category),
      count: products.filter((p) => p.category === category).length,
    }));
  });

  public averagePrice = computed(() => {
    const products = this.products();
    if (products.length === 0) return 0;

    const total = products.reduce((sum, product) => sum + product.price, 0);
    return total / products.length;
  });

  // 🔥 4. دالة معالجة الأخطاء المشتركة
  private handleError(operation: string, error: HttpErrorResponse) {
    console.error(`${operation} failed:`, error);

    let errorMessage = 'حدث خطأ ما';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `خطأ: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 400:
          errorMessage = 'طلب غير صالح';
          break;
        case 404:
          errorMessage = 'المنتج غير موجود';
          break;
        case 500:
          errorMessage = 'خطأ في الخادم';
          break;
        default:
          errorMessage = `خطأ ${error.status}: ${error.message}`;
      }
    }

    this.error.set(errorMessage);
    return throwError(() => new Error(errorMessage));
  }

  // 🔥 5. الحصول على جميع المنتجات
  getProducts(): Observable<Product[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Product[]>(`${this.baseUrl}/products`).pipe(
      tap((products) => {
        this.productsSignal.set(products);
        this.loading.set(false);
      }),
      catchError((error) => {
        this.loading.set(false);
        return this.handleError('Get Products', error);
      })
    );
  }

  // 🔥 6. الحصول على منتج واحد
  getProduct(id: number): Observable<Product> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Product>(`${this.baseUrl}/products/${id}`).pipe(
      tap(() => this.loading.set(false)),
      catchError((error) => {
        this.loading.set(false);
        return this.handleError(`Get Product ${id}`, error);
      })
    );
  }

  // 🔥 7. إنشاء منتج جديد
  createProduct(product: Omit<Product, 'id' | 'rating'>): Observable<Product> {
    this.loading.set(true);
    this.error.set(null);

    const newProduct: Omit<Product, 'id' | 'rating'> = product;

    return this.http.post<Product>(`${this.baseUrl}/products`, newProduct).pipe(
      tap((createdProduct) => {
        // تحديث قائمة المنتجات
        this.productsSignal.update((products) => [...products, createdProduct]);
        this.loading.set(false);
      }),
      catchError((error) => {
        this.loading.set(false);
        return this.handleError('Create Product', error);
      })
    );
  }

  // 🔥 8. تحديث منتج
  updateProduct(id: number, product: Partial<Product>): Observable<Product> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.put<Product>(`${this.baseUrl}/products/${id}`, product).pipe(
      tap((updatedProduct) => {
        // تحديث المنتج في القائمة
        this.productsSignal.update((products) =>
          products.map((p) => (p.id === id ? updatedProduct : p))
        );
        this.loading.set(false);
      }),
      catchError((error) => {
        this.loading.set(false);
        return this.handleError(`Update Product ${id}`, error);
      })
    );
  }

  // 🔥 9. حذف منتج
  deleteProduct(id: number): Observable<Product> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.delete<Product>(`${this.baseUrl}/products/${id}`).pipe(
      tap(() => {
        // حذف المنتج من القائمة
        this.productsSignal.update((products) => products.filter((p) => p.id !== id));
        this.loading.set(false);
      }),
      catchError((error) => {
        this.loading.set(false);
        return this.handleError(`Delete Product ${id}`, error);
      })
    );
  }

  // 🔥 10. الحصول على التصنيفات
  getCategories(): Observable<string[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<string[]>(`${this.baseUrl}/products/categories`).pipe(
      tap((categories) => {
        this.categoriesSignal.set(categories);
        this.loading.set(false);
      }),
      catchError((error) => {
        this.loading.set(false);
        return this.handleError('Get Categories', error);
      })
    );
  }

  // 🔥 11. الحصول على منتجات حسب التصنيف
  getProductsByCategory(category: string): Observable<Product[]> {
    this.loading.set(true);
    this.error.set(null);

    return this.http.get<Product[]>(`${this.baseUrl}/products/category/${category}`).pipe(
      tap((products) => {
        // تحديث القائمة مع المنتجات الجديدة فقط
        this.productsSignal.update((currentProducts) => {
          const newProducts = products.filter((p) => !currentProducts.some((cp) => cp.id === p.id));
          return [...currentProducts, ...newProducts];
        });
        this.loading.set(false);
      }),
      catchError((error) => {
        this.loading.set(false);
        return this.handleError(`Get Products by Category ${category}`, error);
      })
    );
  }

  // 🔥 12. دالة مساعدة للبحث المحلي
  searchProducts(query: string): Product[] {
    if (!query.trim()) return this.products();

    const searchTerm = query.toLowerCase();
    return this.products().filter(
      (product) =>
        product.title.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
  }

  // 🔥 13. دالة لفرز المنتجات محلياً
  sortProducts(criteria: 'title' | 'price' | 'rating', order: 'asc' | 'desc' = 'asc') {
    const products = [...this.products()];

    products.sort((a, b) => {
      let valueA, valueB;

      switch (criteria) {
        case 'price':
          valueA = a.price;
          valueB = b.price;
          break;
        case 'title':
          valueA = a.title.toLowerCase();
          valueB = b.title.toLowerCase();
          break;
        case 'rating':
          valueA = a.rating.rate;
          valueB = b.rating.rate;
          break;
        default:
          return 0;
      }

      if (valueA < valueB) return order === 'asc' ? -1 : 1;
      if (valueA > valueB) return order === 'asc' ? 1 : -1;
      return 0;
    });

    this.productsSignal.set(products);
  }

  // 🔥 14. تنظيف الإشارات
  clearProducts() {
    this.productsSignal.set([]);
  }

  clearCategories() {
    this.categoriesSignal.set([]);
  }

  clearError() {
    this.error.set(null);
  }
}
