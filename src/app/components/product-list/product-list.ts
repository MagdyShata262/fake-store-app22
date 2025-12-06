import { Component, inject, signal } from '@angular/core';
import { Product } from '../../services/product/product';

@Component({
  selector: 'app-product-list',
  imports: [],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList {
  products: any[] = [];
  private productService = inject(Product);
  constructor() {
    this.loadProducts();
  }
  loadProducts(): void {
    this.productService.getProducts().subscribe({
      next: (data) => {
        console.log('📦 المنتجات:', data);
        this.products = data;
      },
      error: (err) => {
        console.error('❌ خطأ في جلب المنتجات:', err);
      },
    });
  }
}
