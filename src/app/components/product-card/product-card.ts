import { CommonModule } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { Product } from '../../services/product/product';

@Component({
  selector: 'app-product-card',
  imports: [CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  // 🔥 استخدام signal للإدخال بدلاً من @Input العادي
  product = input.required<Product>();

  // 🔥 حالة داخلية
  isFavorite = signal(false);

  // 🔥 Computed signals
  formattedCategory = computed(() => {
    return this.product().category.toUpperCase();
  });

  ratingStars = computed(() => {
    const rate = this.product().rating.rate;
    return '⭐'.repeat(Math.round(rate));
  });

  toggleFavorite() {
    this.isFavorite.update((value) => !value);
  }
}
