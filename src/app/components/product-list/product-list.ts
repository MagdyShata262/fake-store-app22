import { Component, computed, inject, OnInit, signal } from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product/product';
import { ProductCard } from '../product-card/product-card';

@Component({
  selector: 'app-product-list',
  imports: [CommonModule, FormsModule, ProductCard],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList implements OnInit {
  apiService = inject(ProductService);

  // 🔥 تعريف Signals
  products = signal<Product[]>([]);
  categories = signal<string[]>([]);
  selectedCategory = signal('');
  searchQuery = signal('');

  // 🔥 Computed Signals
  filteredProducts = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().toLowerCase();
    const products = this.products();

    return products.filter((product) => {
      const matchesCategory = !category || product.category === category;
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  });

  async ngOnInit() {
    // تحميل المنتجات
    this.apiService.getProducts().subscribe((products) => {
      this.products.set(products);
    });

    // تحميل التصنيفات
    this.apiService.getCategories().subscribe((categories) => {
      this.categories.set(categories);
    });
  }

  addToCart(product: Product) {
    // إضافة المنتج للسلة
    console.log('Added to cart:', product);
  }

  filterProducts() {
    // سيتم تحديث filteredProducts تلقائياً بسبب computed signal
  }
}
