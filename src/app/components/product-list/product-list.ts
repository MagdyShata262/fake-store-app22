import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService, Product } from '../../services/product/product';
import { ProductCard } from '../product-card/product-card';

import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  standalone: true,
  selector: 'app-product-list',
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatPaginatorModule,
    ProductCard,
  ],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList implements OnInit {
  // 🔥 حقن الخدمة
  // 🔥 حقن الخدمات
  productService = inject(ProductService);
  private snackBar = inject(MatSnackBar);
  // private cartService = inject(CartService); // 🔥 خدمة السلة (يمكنك إنشاؤها لاحقاً)

  // 🔥 إشارات محلية للمكون
  searchQuery = signal('');
  selectedCategory = signal<string | null>(null);
  sortBy = signal<'title' | 'price' | 'rating'>('title');
  sortOrder = signal<'asc' | 'desc'>('asc');
  pageSize = signal(12);
  currentPage = signal(0);

  // 🔥 إشارات مؤقتة
  quickViewProduct = signal<Product | null>(null);

  // 🔥 Computed Signals للبيانات المشتقة
  filteredProducts = computed(() => {
    const query = this.searchQuery().toLowerCase();
    const category = this.selectedCategory();
    const products = this.productService.products();

    if (!query && !category) {
      return products;
    }

    return products.filter((product) => {
      const matchesSearch =
        !query ||
        product.title.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);

      const matchesCategory = !category || product.category === category;

      return matchesSearch && matchesCategory;
    });
  });

  sortedProducts = computed(() => {
    const products = [...this.filteredProducts()];
    const sortBy = this.sortBy();
    const order = this.sortOrder();

    return products.sort((a, b) => {
      let valueA: any, valueB: any;

      switch (sortBy) {
        case 'title':
          valueA = a.title.toLowerCase();
          valueB = b.title.toLowerCase();
          break;
        case 'price':
          valueA = a.price;
          valueB = b.price;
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
  });

  paginatedProducts = computed(() => {
    const startIndex = this.currentPage() * this.pageSize();
    const endIndex = startIndex + this.pageSize();
    return this.sortedProducts().slice(startIndex, endIndex);
  });

  // 🔥 Computed للإحصائيات
  totalProducts = computed(() => this.productService.products().length);
  filteredCount = computed(() => this.filteredProducts().length);
  categoriesCount = computed(() => this.productService.categories().length);
  averagePrice = computed(() => this.productService.averagePrice());

  // 🔥 دورة الحياة
  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  // 🔥 تحميل البيانات
  loadProducts() {
    this.productService.getProducts().subscribe({
      next: () => {
        console.log('✅ Products loaded successfully');
      },
      error: (error) => {
        console.error('❌ Error loading products:', error);
      },
    });
  }

  loadCategories() {
    this.productService.getCategories().subscribe({
      next: () => {
        console.log('✅ Categories loaded successfully');
      },
      error: (error) => {
        console.error('❌ Error loading categories:', error);
      },
    });
  }

  // 🔥 معالجة الأحداث الجديدة
  onAddToCart(product: Product): void {
    // إضافة المنتج إلى السلة
    // this.cartService.addToCart(product);

    // عرض إشعار
    this.snackBar.open(`✅ ${product.title} added to cart!`, 'Close', {
      duration: 3000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: ['success-snackbar'],
    });

    console.log('🛒 Product added to cart:', product);
  }

  onQuickView(product: Product): void {
    // حفظ المنتج للعرض السريع
    this.quickViewProduct.set(product);

    // عرض تفاصيل المنتج في console (يمكنك استبدال هذا بmodal)
    console.log('👁️ Quick view product:', product);

    // عرض إشعار
    this.snackBar.open(`👁️ Viewing ${product.title}`, 'Close', {
      duration: 2000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });

    // يمكنك فتح modal هنا
    // this.openQuickViewModal(product);
  }

  // 🔥 معالجة الأحداث القديمة
  onDeleteProduct(productId: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(productId).subscribe({
        next: () => {
          this.snackBar.open('✅ Product deleted successfully', 'Close', {
            duration: 3000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['success-snackbar'],
          });
        },
        error: (error) => {
          this.snackBar.open(`❌ Error deleting product: ${error.message}`, 'Close', {
            duration: 5000,
            horizontalPosition: 'right',
            verticalPosition: 'top',
            panelClass: ['error-snackbar'],
          });
        },
      });
    }
  }

  onSearchChange(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchQuery.set(input.value);
    this.currentPage.set(0); // العودة للصفحة الأولى عند البحث
  }

  onSortChange(criteria: 'title' | 'price' | 'rating') {
    if (this.sortBy() === criteria) {
      // تبديل الترتيب إذا كان نفس المعيار
      this.sortOrder.set(this.sortOrder() === 'asc' ? 'desc' : 'asc');
    } else {
      // تعيين معيار جديد مع الترتيب الافتراضي
      this.sortBy.set(criteria);
      this.sortOrder.set('asc');
    }
  }

  onPageChange(event: PageEvent) {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  refreshData() {
    this.loadProducts();
    this.loadCategories();

    this.snackBar.open('🔄 Refreshing data...', 'Close', {
      duration: 2000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
  }

  clearFilters() {
    this.searchQuery.set('');
    this.selectedCategory.set(null);
    this.sortBy.set('title');
    this.sortOrder.set('asc');
    this.currentPage.set(0);

    this.snackBar.open('🧹 Filters cleared', 'Close', {
      duration: 2000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
  }

  // 🔥 دوال مساعدة للقالب
  getSortIcon(criteria: 'title' | 'price' | 'rating'): string {
    if (this.sortBy() !== criteria) return 'sort';

    return this.sortOrder() === 'asc' ? 'arrow_upward' : 'arrow_downward';
  }

  isLoading(): boolean {
    return this.productService.loading();
  }

  hasError(): string | null {
    return this.productService.error();
  }

  getCategories(): string[] {
    return this.productService.categories();
  }

  // 🔥 دالة لفتح modal العرض السريع (اختياري)
  private openQuickViewModal(product: Product): void {
    // يمكنك تنفيذ منطق modal هنا
    // مثال:
    // const dialogRef = this.dialog.open(ProductQuickViewComponent, {
    //   width: '800px',
    //   data: { product }
    // });
  }
}
