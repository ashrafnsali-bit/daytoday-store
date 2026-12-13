// منطق المتجر: السلة، الفلاتر، نافذات المنتج والطلب
(function () {
  'use strict';

  const PRODUCTS = window.PRODUCTS;
  const CATEGORIES = window.CATEGORIES;

  // ---------- الحالة ----------
  let cart = loadCart();
  let currentCategory = 'الكل';
  let searchTerm = '';

  // ---------- التخزين ----------
  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem('daytoday_cart')) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem('daytoday_cart', JSON.stringify(cart));
  }

  function findProduct(id) {
    return PRODUCTS.find((p) => p.id === id);
  }

  // ---------- السلة ----------
  function addToCart(id, qty) {
    const p = findProduct(id);
    if (!p) return;
    const existing = cart.find((i) => i.id === id);
    if (existing) existing.qty += qty;
    else cart.push({ id: id, qty: qty });
    saveCart();
    renderCart();
    updateCartBadge();
  }

  function setQty(id, qty) {
    const item = cart.find((i) => i.id === id);
    if (!item) return;
    if (qty <= 0) {
      cart = cart.filter((i) => i.id !== id);
    } else {
      item.qty = qty;
    }
    saveCart();
    renderCart();
    updateCartBadge();
  }

  function removeFromCart(id) {
    cart = cart.filter((i) => i.id !== id);
    saveCart();
    renderCart();
    updateCartBadge();
  }

  function cartDetailed() {
    return cart
      .map((item) => {
        const p = findProduct(item.id);
        if (!p) return null;
        return { product: p, qty: item.qty, total: p.price === null ? null : +(p.price * item.qty).toFixed(2) };
      })
      .filter(Boolean);
  }

  // مجموع كل السلع: عدد القطع، مجموع الأسعار المعروفة، وعدد القطع بسعر عند الطلب
  function cartTotals() {
    const items = cartDetailed();
    let qty = 0;
    let subtotal = 0;
    let unpricedQty = 0;
    let unpricedLines = 0;
    items.forEach(function (it) {
      qty += it.qty;
      if (it.total === null) {
        unpricedQty += it.qty;
        unpricedLines++;
      } else {
        subtotal += it.total;
      }
    });
    return {
      items: items,
      qty: qty,
      subtotal: +subtotal.toFixed(2),
      unpricedQty: unpricedQty,
      unpricedLines: unpricedLines
    };
  }

  function cartTotal() {
    return cartTotals().subtotal;
  }

  function hasUnpriced() {
    return cartTotals().unpricedQty > 0;
  }

  function updateCartBadge() {
    const n = cart.reduce((s, i) => s + i.qty, 0);
    const countEl = document.getElementById('cartCount');
    const drawerCountEl = document.getElementById('cartDrawerCount');
    if (countEl) countEl.textContent = n;
    if (drawerCountEl) drawerCountEl.textContent = n;
  }

  // ---------- تنسيق الأسعار ----------
  function formatPrice(v) {
    if (v === null || v === undefined || isNaN(v)) return 'سعر عند الطلب';
    return v.toFixed(2) + ' ريال';
  }

  // ---------- الفلاتر ----------
  function filteredProducts() {
    let list = PRODUCTS.filter((p) => currentCategory === 'الكل' || p.category === currentCategory);
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      list = list.filter((p) => (p.name + ' ' + p.desc + ' ' + p.category).toLowerCase().includes(q));
    }
    return list;
  }

  function renderChips() {
    const chips = document.getElementById('chips');
    chips.innerHTML = '';
    CATEGORIES.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'chip' + (c === currentCategory ? ' active' : '');
      b.dataset.cat = c;
      b.textContent = c;
      b.addEventListener('click', function () { setCategory(c); });
      chips.appendChild(b);
    });
  }

  function setCategory(c) {
    currentCategory = c;
    renderChips();
    renderProducts();
  }

  function renderProducts() {
    const grid = document.getElementById('productGrid');
    const list = filteredProducts();
    if (list.length === 0) {
      grid.innerHTML = '<p class="empty">لا توجد منتجات مطابقة.</p>';
      return;
    }
    grid.innerHTML = list.map(productCardHTML).join('');
  }

  function productCardHTML(p) {
    return `<div class="product-card" data-id="${p.id}">
      <div class="product-visual" style="background: linear-gradient(135deg, ${p.grad[0]}, ${p.grad[1]})">
        ${p.image ? `<img src="${p.image}" alt="${p.name}" class="product-img">` : `<span class="product-emoji">${p.emoji}</span>`}
        ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ''}
      </div>
      <div class="product-body">
        <div class="product-cat">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price">${formatPrice(p.price)}</div>
        <button class="btn btn-primary btn-block add-btn" data-add="${p.id}">أضف إلى السلة</button>
      </div>
    </div>`;
  }

  // أحداث شبكة المنتجات
  document.getElementById('productGrid').addEventListener('click', function (e) {
    const addBtn = e.target.closest('.add-btn');
    if (addBtn) {
      addToCart(addBtn.dataset.add, 1);
      return;
    }
    const card = e.target.closest('.product-card');
    if (card) openProductModal(card.dataset.id);
  });

  // البحث
  document.getElementById('searchInput').addEventListener('input', function (e) {
    searchTerm = e.target.value;
    renderProducts();
  });

  // ---------- لوحة السلة ----------
  function renderCart() {
    const container = document.getElementById('cartItems');
    const totals = cartTotals();
    const items = totals.items;

    // تحديث المجموع الكلي وعدد القطع أسفل السلة
    const totalEl = document.getElementById('cartTotal');
    const metaEl = document.getElementById('cartMeta');
    const noteEl = document.getElementById('cartNote');

    if (totalEl) {
      if (totals.qty === 0) totalEl.textContent = formatPrice(0);
      else if (totals.subtotal === 0 && totals.unpricedQty > 0) totalEl.textContent = 'حسب الطلب';
      else totalEl.textContent = formatPrice(totals.subtotal);
    }

    if (metaEl) {
      metaEl.textContent = totals.qty === 0
        ? ''
        : 'عدد القطع: ' + totals.qty + ' • ' + (totals.unpricedQty > 0 ? 'المجموع للأسعار المعروفة' : 'المجموع الكلي للمشتريات');
    }

    if (noteEl) {
      if (totals.unpricedQty > 0) {
        noteEl.hidden = false;
        noteEl.textContent = 'ملاحظة: ' + totals.unpricedQty + ' قطعة سعرها عند الطلب، يحدده المتجر عند التواصل.';
      } else {
        noteEl.hidden = true;
        noteEl.textContent = '';
      }
    }

    if (items.length === 0) {
      container.innerHTML = '<p class="empty">السلة فارغة.</p>';
      return;
    }
    container.innerHTML = items
      .map(function (it) {
        return `<div class="cart-item">
          <div class="ci-visual" style="background: linear-gradient(135deg, ${it.product.grad[0]}, ${it.product.grad[1]})">${it.product.image ? `<img src="${it.product.image}" alt="${it.product.name}" class="ci-img">` : it.product.emoji}</div>
          <div class="ci-info">
            <div class="ci-name">${it.product.name}</div>
            <div class="ci-price">${formatPrice(it.product.price)}</div>
            <div class="qty">
              <button class="qty-btn" data-dec="${it.product.id}" aria-label="إنقاص">−</button>
              <span>${it.qty}</span>
              <button class="qty-btn" data-inc="${it.product.id}" aria-label="زيادة">+</button>
            </div>
          </div>
          <div class="ci-right">
            <div class="ci-total">${it.total === null ? 'سعر عند الطلب' : formatPrice(it.total)}</div>
            <button class="ci-remove" data-remove="${it.product.id}">حذف</button>
          </div>
        </div>`;
      })
      .join('');
  }

  document.addEventListener('click', function (e) {
    const dec = e.target.closest('[data-dec]');
    if (dec) {
      setQty(dec.dataset.dec, parseInt(dec.target.closest('.qty').querySelector('span').textContent, 10) - 1);
      return;
    }
    const inc = e.target.closest('[data-inc]');
    if (inc) {
      const row = inc.closest('.cart-item');
      const qty = parseInt(row.querySelector('.qty span').textContent, 10) + 1;
      setQty(inc.dataset.inc, qty);
      return;
    }
    const rem = e.target.closest('[data-remove]');
    if (rem) {
      removeFromCart(rem.dataset.remove);
      return;
    }
  });

  function openCart() {
    renderCart();
    document.getElementById('cartDrawer').hidden = false;
  }

  function closeCart() {
    document.getElementById('cartDrawer').hidden = true;
  }

  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('cartDrawerClose').addEventListener('click', closeCart);

  // ---------- نافذة تفاصيل المنتج ----------
  let modalProductId = null;
  let modalQty = 1;

  function openProductModal(id) {
    const p = findProduct(id);
    if (!p) return;
    modalProductId = id;
    modalQty = 1;
    const pmVisual = document.getElementById('pmVisual');
    const imgs = [p.image].concat(p.gallery || []).filter(Boolean);
    pmVisual.innerHTML = imgs.length
      ? `<img id="pmMainImg" src="${imgs[0]}" alt="${p.name}" class="pm-img">`
      : `<span class="pm-emoji">${p.emoji}</span>`;
    const thumbs = document.getElementById('pmThumbs');
    thumbs.innerHTML = imgs.length > 1
      ? imgs
          .map(function (src, i) {
            return `<button type="button" class="pm-thumb${i === 0 ? ' active' : ''}" data-src="${src}" aria-label="صورة ${i + 1}">
              <img src="${src}" alt="${p.name} ${i + 1}" class="pm-thumb-img">
            </button>`;
          })
          .join('')
      : '';
    document.getElementById('pmName').textContent = p.name;
    document.getElementById('pmPrice').textContent = formatPrice(p.price);
    document.getElementById('pmDesc').textContent = p.desc;
    document.getElementById('pmQty').textContent = '1';
    document.getElementById('productModal').hidden = false;
  }

  // تبديل الصورة الرئيسية من الصور المصغرة
  document.getElementById('pmThumbs').addEventListener('click', function (e) {
    const thumb = e.target.closest('.pm-thumb');
    if (!thumb) return;
    document.getElementById('pmMainImg').src = thumb.dataset.src;
    this.querySelectorAll('.pm-thumb').forEach(function (t) {
      t.classList.toggle('active', t === thumb);
    });
  });

  function closeProductModal() {
    document.getElementById('productModal').hidden = true;
  }

  document.getElementById('productModalClose').addEventListener('click', closeProductModal);
  document.getElementById('pmMinus').addEventListener('click', function () {
    if (modalQty > 1) {
      modalQty--;
      document.getElementById('pmQty').textContent = String(modalQty);
    }
  });
  document.getElementById('pmPlus').addEventListener('click', function () {
    modalQty++;
    document.getElementById('pmQty').textContent = String(modalQty);
  });
  document.getElementById('pmAdd').addEventListener('click', function () {
    addToCart(modalProductId, modalQty);
    closeProductModal();
  });

  // إغلاق النافذة عند النقر خارجها
  document.getElementById('productModal').addEventListener('click', function (e) {
    if (e.target === e.currentTarget) closeProductModal();
  });

  // ---------- إتمام الطلب ----------
  function openCheckout() {
    renderCart();
    const totals = cartTotals();
    if (totals.items.length === 0) {
      alert('السلة فارغة.');
      return;
    }
    let html = '<div class="form-summary">';
    totals.items.forEach(function (it) {
      html += `<div class="summary-line"><span>${it.product.name} × ${it.qty}</span><span>${it.total === null ? 'سعر عند الطلب' : formatPrice(it.total)}</span></div>`;
    });
    html += `<div class="summary-line"><span>عدد القطع</span><span>${totals.qty}</span></div>`;
    if (totals.unpricedQty > 0) {
      html += `<div class="summary-line"><strong>المجموع (للأسعار المعروفة)</strong><strong>${totals.subtotal > 0 ? formatPrice(totals.subtotal) : 'حسب الطلب'}</strong></div>`;
      html += `<div class="summary-note">يوجد ${totals.unpricedQty} قطعة بسعر عند الطلب — يحددها المتجر عند التواصل.</div>`;
    } else {
      html += `<div class="summary-line"><strong>الإجمالي</strong><strong>${formatPrice(totals.subtotal)}</strong></div>`;
    }
    html += '</div>';
    document.getElementById('formSummary').innerHTML = html;
    document.getElementById('checkoutFormWrap').classList.remove('hidden');
    document.getElementById('orderSuccessWrap').classList.add('hidden');
    document.getElementById('checkoutModal').hidden = false;
  }

  function closeCheckout() {
    document.getElementById('checkoutModal').hidden = true;
  }

  document.getElementById('checkoutBtn').addEventListener('click', function () {
    openCheckout();
  });
  document.getElementById('checkoutModalClose').addEventListener('click', closeCheckout);
  document.getElementById('checkoutModal').addEventListener('click', function (e) {
    if (e.target === e.currentTarget) closeCheckout();
  });

  document.getElementById('checkoutForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const name = document.getElementById('fName').value.trim();
    const phone = document.getElementById('fPhone').value.trim();
    const email = document.getElementById('fEmail').value.trim();
    const card = document.getElementById('fCard').value.replace(/\s/g, '');
    const expiry = document.getElementById('fExpiry').value.trim();
    const cvv = document.getElementById('fCvv').value.trim();

    if (!name || !/^\d{10}$/.test(phone) || !/^\d{16}$/.test(card) || !/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry) || !/^\d{3}$/.test(cvv)) {
      alert('يرجى تعبئة الحقول بشكل صحيح.');
      return;
    }

    const totals = cartTotals();
    let msg = 'مرحباً ' + name + '\nتم استلام طلبك من متجر دي تو دِي:\n';
    totals.items.forEach(function (it) {
      msg += '- ' + it.product.name + ' × ' + it.qty + ' = ' + (it.total === null ? 'سعر عند الطلب' : formatPrice(it.total)) + '\n';
    });
    msg += 'عدد القطع: ' + totals.qty + '\n';
    if (totals.unpricedQty > 0) {
      msg += 'المجموع (للأسعار المعروفة): ' + (totals.subtotal > 0 ? formatPrice(totals.subtotal) : 'حسب الطلب') + '\n';
      msg += 'ملاحظة: يوجد ' + totals.unpricedQty + ' قطعة بسعر عند الطلب.\n';
    } else {
      msg += 'الإجمالي: ' + formatPrice(totals.subtotal) + '\n';
    }
    msg += 'الاسم: ' + name + '\nرقم الجوال: ' + phone;

    const waLink = document.getElementById('waLink');
    waLink.href = 'https://wa.me/966938252055?text=' + encodeURIComponent(msg);

    // عرض رسالة النجاح ثم تنظيف السلة
    document.getElementById('checkoutFormWrap').classList.add('hidden');
    document.getElementById('orderSuccessWrap').classList.remove('hidden');

    cart = [];
    saveCart();
    renderCart();
    updateCartBadge();
  });

  // إغلاق لوحة السلة بالضغط على Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeProductModal();
      closeCart();
      closeCheckout();
    }
  });

  // ---------- لمحة من معروضات الحساب ----------
  function renderLookbook() {
    const grid = document.getElementById('lookbookGrid');
    const items = window.LOOKBOOK || [];
    if (!grid) return;
    grid.innerHTML = items
      .map(function (item) {
        return `<figure class="lookbook-card">
          <div class="lookbook-visual"><img src="${item.image}" alt="${item.title}" loading="lazy" class="lookbook-img"></div>
          <figcaption>
            <h3>${item.title}</h3>
            <p>${item.desc}</p>
          </figcaption>
        </figure>`;
      })
      .join('');
  }

  // ---------- شارة وضع المعاينة ----------
  function renderPreviewBadge() {
    let active = false;
    try {
      active = !!localStorage.getItem('daytoday_products_override');
    } catch (e) {
      return;
    }
    if (!active) return;
    const bar = document.createElement('div');
    bar.className = 'preview-bar';
    bar.innerHTML =
      '<span>وضع المعاينة: التعديلات محلية على هذا المتصفح فقط</span>' +
      '<button type="button" id="exitPreview">إنهاء المعاينة</button>';
    document.body.appendChild(bar);
    document.getElementById('exitPreview').addEventListener('click', function () {
      localStorage.removeItem('daytoday_products_override');
      location.reload();
    });
  }

  // ---------- التهيئة ----------
  renderChips();
  renderProducts();
  renderCart();
  updateCartBadge();
  renderLookbook();
  renderPreviewBadge();
})();
