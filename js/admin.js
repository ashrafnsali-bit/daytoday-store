// لوحة التحكم — تعديل المنتجات، إضافة منتج جديد، ونشر التغييرات إلى GitHub
(function () {
  'use strict';

  const DRAFT_KEY = 'daytoday_admin_draft';
  const OVERRIDE_KEY = 'daytoday_products_override';
  const CFG_KEY = 'daytoday_admin_cfg';

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const clone = (x) => JSON.parse(JSON.stringify(x));

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normalizeProduct(p) {
    return {
      id: String(p.id || ''),
      image: p.image || null,
      gallery: Array.isArray(p.gallery) ? p.gallery.filter(Boolean) : [],
      name: p.name || 'منتج',
      price: p.price === null || p.price === undefined || p.price === '' ? null : Number(p.price),
      category: p.category || 'عام',
      emoji: p.emoji || '🛍️',
      grad: Array.isArray(p.grad) && p.grad.length === 2 ? p.grad : ['#fce4ec', '#f8bbd0'],
      tag: p.tag || null,
      desc: p.desc || ''
    };
  }

  const BASE_PRODUCTS = (window.PRODUCTS || []).map(normalizeProduct);
  const BASE_LOOKBOOK = (window.LOOKBOOK || []).map((it) => ({ image: it.image, title: it.title || '', desc: it.desc || '' }));

  // ---------- الحالة ----------
  let draft = loadDraft();
  let selectedId = draft.products.length ? draft.products[0].id : null;
  let existingImages = [];
  let pickTarget = null;
  let saveTimer = null;

  // عناصر
  const listEl = $('#productList');
  const countEl = $('#productCount');
  const formEl = $('#productForm');
  const noSelEl = $('#noSelection');
  const saveStateEl = $('#saveState');
  const draftStateEl = $('#draftState');
  const pickerDialog = $('#pickerDialog');
  const publishDialog = $('#publishDialog');
  const publishLog = $('#publishLog');

  const fName = $('#fName');
  const fCategory = $('#fCategory');
  const fPrice = $('#fPrice');
  const fUnpriced = $('#fUnpriced');
  const fTag = $('#fTag');
  const fEmoji = $('#fEmoji');
  const fDesc = $('#fDesc');
  const fGradA = $('#fGradA');
  const fGradB = $('#fGradB');
  const mainPreview = $('#mainImagePreview');
  const galleryEl = $('#galleryEditor');

  // ---------- التخزين ----------
  function defaultDraft() {
    return { products: clone(BASE_PRODUCTS), lookbook: clone(BASE_LOOKBOOK), updatedAt: null };
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && Array.isArray(d.products)) {
          return {
            products: d.products.map(normalizeProduct),
            lookbook: Array.isArray(d.lookbook) ? d.lookbook : [],
            updatedAt: d.updatedAt || null
          };
        }
      }
    } catch (e) {
      /* تجاهل */
    }
    return defaultDraft();
  }

  function saveDraftNow() {
    draft.updatedAt = Date.now();
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setDraftState('محفوظ تلقائياً ' + new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }), true);
    } catch (e) {
      setDraftState('تعذر الحفظ: الذاكرة ممتلئة (قلل الصور المرفوعة)', false);
    }
  }

  function saveDraftSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveDraftNow, 400);
  }

  function setDraftState(text, ok) {
    draftStateEl.textContent = text;
    draftStateEl.classList.toggle('saved', !!ok);
  }

  // ---------- المساعدة ----------
  function currentProduct() {
    return draft.products.find((p) => p.id === selectedId) || null;
  }

  function nextId() {
    let n = 1;
    const ids = new Set(draft.products.map((p) => p.id));
    while (ids.has('p' + n)) n++;
    return 'p' + n;
  }

  function formatPrice(v) {
    return v === null || v === undefined ? 'سعر عند الطلب' : Number(v).toFixed(2) + ' ريال';
  }

  function isDataUrl(s) {
    return typeof s === 'string' && s.indexOf('data:') === 0;
  }

  function refreshCategoryOptions() {
    const cats = Array.from(new Set(draft.products.map((p) => p.category).filter(Boolean)));
    $('#categoryOptions').innerHTML = cats.map((c) => `<option value="${escapeHtml(c)}"></option>`).join('');
  }

  // ---------- القائمة ----------
  function renderList() {
    countEl.textContent = draft.products.length;
    if (!draft.products.length) {
      listEl.innerHTML = '<li class="empty-hint">لا توجد منتجات. أضف منتجاً جديداً.</li>';
      return;
    }
    listEl.innerHTML = draft.products
      .map(function (p, idx) {
        return `<li class="admin-item${p.id === selectedId ? ' active' : ''}" data-id="${escapeHtml(p.id)}">
          <div class="admin-item-thumb">${p.image ? `<img src="${escapeHtml(p.image)}" alt="">` : escapeHtml(p.emoji)}</div>
          <div class="admin-item-info">
            <div class="admin-item-name">${escapeHtml(p.name)}</div>
            <div class="admin-item-price">${formatPrice(p.price)}</div>
          </div>
          <div class="admin-item-actions">
            <button type="button" class="icon-btn" data-move="up" data-id="${escapeHtml(p.id)}" title="تحريك لأعلى" ${idx === 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="icon-btn" data-move="down" data-id="${escapeHtml(p.id)}" title="تحريك لأسفل" ${idx === draft.products.length - 1 ? 'disabled' : ''}>▼</button>
          </div>
        </li>`;
      })
      .join('');
  }

  function renderMainImage() {
    const p = currentProduct();
    if (!p) return;
    mainPreview.innerHTML = p.image
      ? `<img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`
      : `<span>${escapeHtml(p.emoji)}</span>`;
    galleryEl.innerHTML = (p.gallery || [])
      .map(
        (src, i) => `<div class="gallery-thumb">
          <img src="${escapeHtml(src)}" alt="">
          <button type="button" data-gallery-remove="${i}" title="إزالة">×</button>
        </div>`
      )
      .join('');
  }

  function fillForm(p) {
    formEl.hidden = !p;
    noSelEl.hidden = !!p;
    if (!p) return;
    fName.value = p.name;
    fCategory.value = p.category;
    fPrice.value = p.price === null ? '' : p.price;
    fUnpriced.checked = p.price === null;
    fPrice.disabled = p.price === null;
    fTag.value = p.tag || '';
    fEmoji.value = p.emoji;
    fDesc.value = p.desc;
    fGradA.value = /^#[0-9a-f]{6}$/i.test(p.grad[0]) ? p.grad[0] : '#fce4ec';
    fGradB.value = /^#[0-9a-f]{6}$/i.test(p.grad[1]) ? p.grad[1] : '#f8bbd0';
    renderMainImage();
  }

  function selectProduct(id) {
    selectedId = id;
    renderList();
    fillForm(currentProduct());
    refreshCategoryOptions();
  }

  // ---------- قراءة النموذج ----------
  function readForm() {
    const p = currentProduct();
    if (!p) return;
    p.name = fName.value.trim() || 'منتج بدون اسم';
    p.category = fCategory.value.trim() || 'عام';
    p.price = fUnpriced.checked ? null : fPrice.value === '' ? null : Number(fPrice.value);
    p.tag = fTag.value.trim() || null;
    p.emoji = fEmoji.value.trim() || '🛍️';
    p.desc = fDesc.value.trim();
    p.grad = [fGradA.value, fGradB.value];
    saveDraftSoon();
    renderList();
    refreshCategoryOptions();
  }

  // ---------- المعرض ----------
  function renderLookbook() {
    const wrap = $('#lookbookList');
    if (!draft.lookbook.length) {
      wrap.innerHTML = '<p class="empty-hint">لا توجد صور. أضف صورة جديدة.</p>';
      return;
    }
    wrap.innerHTML = draft.lookbook
      .map(
        (it, i) => `<div class="lookbook-admin-item">
          <div class="image-preview">${it.image ? `<img src="${escapeHtml(it.image)}" alt="">` : '🖼️'}</div>
          <div>
            <label class="field"><span>العنوان</span>
              <input type="text" data-lb="title" data-i="${i}" value="${escapeHtml(it.title)}"></label>
            <label class="field"><span>الوصف</span>
              <input type="text" data-lb="desc" data-i="${i}" value="${escapeHtml(it.desc)}"></label>
          </div>
          <div class="admin-item-actions">
            <button type="button" class="btn btn-ghost btn-sm" data-lb-pick="${i}">تغيير الصورة</button>
            <button type="button" class="btn btn-ghost btn-sm danger" data-lb-remove="${i}">حذف</button>
          </div>
        </div>`
      )
      .join('');
  }

  // ---------- اختيار الصور ----------
  async function loadExistingImages() {
    try {
      const res = await fetch('assets/img/index.json', { cache: 'no-store' });
      if (!res.ok) return [];
      const names = await res.json();
      return Array.isArray(names) ? names.map((n) => 'assets/img/' + n) : [];
    } catch (e) {
      return [];
    }
  }

  function openPicker(target) {
    pickTarget = target;
    const uploads = collectDraftImages().filter(isDataUrl);
    const all = uploads.concat(existingImages);
    $('#imageGrid').innerHTML = all
      .map((src) => `<button type="button" data-src="${escapeHtml(src)}"><img src="${escapeHtml(src)}" alt="" loading="lazy"></button>`)
      .join('');
    pickerDialog.showModal();
  }

  function collectDraftImages() {
    const out = [];
    draft.products.forEach((p) => {
      if (p.image) out.push(p.image);
      (p.gallery || []).forEach((g) => out.push(g));
    });
    draft.lookbook.forEach((it) => it.image && out.push(it.image));
    return Array.from(new Set(out));
  }

  function applyPickedImage(src) {
    if (pickTarget === 'main') {
      const p = currentProduct();
      if (p) p.image = src;
    } else if (pickTarget === 'gallery') {
      const p = currentProduct();
      if (p) {
        p.gallery = p.gallery || [];
        p.gallery.push(src);
      }
    } else if (pickTarget && typeof pickTarget.lookbook === 'number') {
      const it = draft.lookbook[pickTarget.lookbook];
      if (it) it.image = src;
    }
    saveDraftNow();
    renderAll();
  }

  // ضغط الصور المرفوعة قبل حفظها
  function fileToDataUrl(file, maxSize, quality) {
    return new Promise(function (resolve, reject) {
      maxSize = maxSize || 900;
      quality = quality || 0.85;
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = function () {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('تعذر قراءة الصورة'));
      };
      img.src = url;
    });
  }

  // ---------- الحفظ المحلي / المعاينة ----------
  function preview() {
    try {
      localStorage.setItem(OVERRIDE_KEY, JSON.stringify({ PRODUCTS: draft.products, LOOKBOOK: draft.lookbook }));
    } catch (e) {
      alert('تعذر تجهيز المعاينة: الذاكرة ممتلئة. قلل الصور المرفوعة.');
      return;
    }
    window.open('index.html', '_blank');
  }

  // ---------- بناء ملف products.js ----------
  function buildProductsFile(products, lookbook) {
    const header =
      '// بيانات المنتجات — تُدار من لوحة التحكم (store/admin.html)\n' +
      '// آخر تحديث: ' + new Date().toISOString() + '\n';

    const tail = `
// دعم وضع المعاينة من لوحة التحكم (تعديلات محلية على هذا المتصفح فقط)
(function applyLocalPreview() {
  try {
    const raw = localStorage.getItem('daytoday_products_override');
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data && Array.isArray(data.PRODUCTS)) {
      PRODUCTS.length = 0;
      Array.prototype.push.apply(PRODUCTS, data.PRODUCTS);
    }
    if (data && Array.isArray(data.LOOKBOOK)) {
      LOOKBOOK.length = 0;
      Array.prototype.push.apply(LOOKBOOK, data.LOOKBOOK);
    }
  } catch (e) {
    /* تجاهل بيانات معاينة تالفة */
  }
})();

// تحديد الفئات من المنتجات
const CATEGORIES = ["الكل", ...Array.from(new Set(PRODUCTS.map(p => p.category)))];

// وصولية للعامة
window.PRODUCTS = PRODUCTS;
window.CATEGORIES = CATEGORIES;
window.LOOKBOOK = LOOKBOOK;
`;

    return (
      header +
      '\nconst PRODUCTS = ' + JSON.stringify(products, null, 2) + ';\n\n' +
      'const LOOKBOOK = ' + JSON.stringify(lookbook, null, 2) + ';\n' +
      tail
    );
  }

  function downloadFile() {
    const content = buildProductsFile(draft.products, draft.lookbook);
    const blob = new Blob([content], { type: 'text/javascript;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'products.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
    }, 2000);
  }

  // ---------- إعدادات النشر ----------
  function defaultCfg() {
    return {
      token: '',
      owner: 'ashrafnsali-bit',
      repo: 'daytoday-store',
      branch: 'main',
      path: 'store/js/products.js',
      message: 'تحديث المنتجات من لوحة التحكم'
    };
  }

  function loadCfg() {
    let cfg = defaultCfg();
    try {
      const raw = localStorage.getItem(CFG_KEY);
      if (raw) cfg = Object.assign(cfg, JSON.parse(raw));
    } catch (e) {
      /* تجاهل */
    }
    return cfg;
  }

  function getCfg() {
    return {
      token: $('#cfgToken').value.trim(),
      owner: $('#cfgOwner').value.trim(),
      repo: $('#cfgRepo').value.trim(),
      branch: $('#cfgBranch').value.trim() || 'main',
      path: $('#cfgPath').value.trim().replace(/^\/+/, ''),
      message: $('#cfgMessage').value.trim() || 'تحديث المنتجات من لوحة التحكم'
    };
  }

  function fillCfg() {
    const cfg = loadCfg();
    $('#cfgToken').value = cfg.token;
    $('#cfgOwner').value = cfg.owner;
    $('#cfgRepo').value = cfg.repo;
    $('#cfgBranch').value = cfg.branch;
    $('#cfgPath').value = cfg.path;
    $('#cfgMessage').value = cfg.message;
  }

  function saveCfg() {
    try {
      localStorage.setItem(CFG_KEY, JSON.stringify(getCfg()));
      $('#cfgState').textContent = 'تم حفظ الإعدادات ✓';
      setTimeout(function () {
        $('#cfgState').textContent = '';
      }, 2500);
    } catch (e) {
      $('#cfgState').textContent = 'تعذر الحفظ';
    }
  }

  // ---------- GitHub API ----------
  function authHeaders(cfg) {
    return {
      Authorization: 'Bearer ' + cfg.token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };
  }

  function encodePath(path) {
    return path.split('/').map(encodeURIComponent).join('/');
  }

  function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin);
  }

  async function ghJson(cfg, url, opts) {
    const res = await fetch(url, Object.assign({}, opts, { headers: authHeaders(cfg) }));
    if (!res.ok) {
      let detail = '';
      try {
        const j = await res.json();
        if (j.message) detail = ' — ' + j.message;
      } catch (e) {
        /* ignore */
      }
      throw new Error(res.status + ' ' + res.statusText + detail);
    }
    return res.status === 204 ? null : res.json();
  }

  async function putFile(cfg, path, base64Content, message) {
    const api = 'https://api.github.com/repos/' + cfg.owner + '/' + cfg.repo + '/contents/' + encodePath(path);
    let sha = null;
    const head = await fetch(api + '?ref=' + encodeURIComponent(cfg.branch), { headers: authHeaders(cfg) });
    if (head.ok) {
      const j = await head.json();
      sha = j.sha;
    } else if (head.status !== 404) {
      throw new Error('تعذر قراءة ' + path + ' (' + head.status + ')');
    }
    const body = { message: message, content: base64Content, branch: cfg.branch };
    if (sha) body.sha = sha;
    const res = await fetch(api, {
      method: 'PUT',
      headers: Object.assign({ 'Content-Type': 'application/json' }, authHeaders(cfg)),
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      let detail = '';
      try {
        const j = await res.json();
        if (j.message) detail = ' — ' + j.message;
      } catch (e) {
        /* ignore */
      }
      throw new Error('فشل حفظ ' + path + ' (' + res.status + ')' + detail);
    }
    return res.json();
  }

  function storePrefix(cfg) {
    const parts = cfg.path.split('/');
    parts.pop(); // products.js
    if (parts[parts.length - 1] === 'js') parts.pop();
    return parts.join('/');
  }

  async function uploadDataImage(cfg, dataUrl, productId) {
    const match = /^data:image\/([a-z0-9+.-]+);base64,(.+)$/i.exec(dataUrl);
    if (!match) throw new Error('صيغة صورة غير مدعومة');
    let ext = match[1].toLowerCase();
    if (ext === 'jpeg') ext = 'jpg';
    if (ext === 'svg+xml') throw new Error('SVG غير مدعوم، استخدم PNG أو JPG');
    const filename = String(productId).replace(/[^a-z0-9_-]/gi, '') + '-' + Date.now() + '.' + ext;
    const prefix = storePrefix(cfg);
    const repoPath = (prefix ? prefix + '/' : '') + 'assets/img/uploads/' + filename;

    logLine('رفع صورة ' + filename + '…');
    await putFile(cfg, repoPath, match[2], 'إضافة صورة منتج من لوحة التحكم');
    logLine('تم رفع ' + filename, 'ok');
    return 'assets/img/uploads/' + filename;
  }

  // ---------- النشر ----------
  function logLine(text, kind) {
    const li = document.createElement('li');
    li.textContent = text;
    if (kind) li.className = kind;
    publishLog.appendChild(li);
    publishLog.scrollTop = publishLog.scrollHeight;
  }

  async function publish() {
    const cfg = getCfg();
    if (!cfg.token || !cfg.owner || !cfg.repo) {
      openTab('settings');
      alert('أدخل GitHub Token واسم الحساب والمستودع في «إعدادات النشر» أولاً.');
      return;
    }
    localStorage.setItem(CFG_KEY, JSON.stringify(cfg));

    publishLog.innerHTML = '';
    $('#publishResultLink').hidden = true;
    publishDialog.showModal();

    try {
      logLine('التحقق من الاتصال بـ GitHub…');
      const me = await ghJson(cfg, 'https://api.github.com/user');
      logLine('متصل بحساب: ' + me.login, 'ok');

      const products = clone(draft.products);
      const lookbook = clone(draft.lookbook);

      for (const p of products) {
        if (isDataUrl(p.image)) p.image = await uploadDataImage(cfg, p.image, p.id);
        if (Array.isArray(p.gallery)) {
          for (let i = 0; i < p.gallery.length; i++) {
            if (isDataUrl(p.gallery[i])) {
              p.gallery[i] = await uploadDataImage(cfg, p.gallery[i], p.id + '-g' + (i + 1));
            }
          }
        }
      }
      for (let i = 0; i < lookbook.length; i++) {
        if (isDataUrl(lookbook[i].image)) {
          lookbook[i].image = await uploadDataImage(cfg, lookbook[i].image, 'lookbook-' + (i + 1));
        }
      }

      logLine('حفظ ملف البيانات ' + cfg.path + '…');
      const content = buildProductsFile(products, lookbook);
      const result = await putFile(cfg, cfg.path, toBase64(content), cfg.message);
      logLine('تم حفظ البيانات ✓', 'ok');

      draft.products = products;
      draft.lookbook = lookbook;
      saveDraftNow();
      renderAll();

      const link = $('#publishResultLink');
      if (result && result.commit && result.commit.html_url) {
        link.href = result.commit.html_url;
        link.textContent = 'عرض الـ commit';
        link.hidden = false;
      }
      logLine('سيُنشر الموقع تلقائياً خلال دقيقة تقريباً.', 'ok');
      logLine('رابط المتجر: https://' + cfg.owner + '.github.io/' + cfg.repo + '/');
    } catch (err) {
      logLine('خطأ: ' + (err && err.message ? err.message : err), 'err');
    }
  }

  // ---------- التبويبات ----------
  function openTab(name) {
    $$('.tab').forEach(function (t) {
      t.classList.toggle('active', t.dataset.tab === name);
    });
    $$('.tab-panel').forEach(function (p) {
      p.hidden = p.id !== 'tab-' + name;
    });
    if (name === 'lookbook') renderLookbook();
  }

  function renderAll() {
    renderList();
    renderMainImage();
    refreshCategoryOptions();
    renderLookbook();
  }

  // ---------- الأحداث ----------
  function bindEvents() {
    listEl.addEventListener('click', function (e) {
      const moveBtn = e.target.closest('[data-move]');
      if (moveBtn) {
        e.stopPropagation();
        const id = moveBtn.dataset.id;
        const idx = draft.products.findIndex((p) => p.id === id);
        const to = moveBtn.dataset.move === 'up' ? idx - 1 : idx + 1;
        if (idx < 0 || to < 0 || to >= draft.products.length) return;
        const tmp = draft.products[idx];
        draft.products[idx] = draft.products[to];
        draft.products[to] = tmp;
        saveDraftNow();
        renderAll();
        return;
      }
      const item = e.target.closest('.admin-item');
      if (item) selectProduct(item.dataset.id);
    });

    [fName, fCategory, fPrice, fTag, fEmoji, fDesc, fGradA, fGradB].forEach(function (el) {
      el.addEventListener('input', readForm);
    });

    fUnpriced.addEventListener('change', function () {
      fPrice.disabled = fUnpriced.checked;
      if (fUnpriced.checked) fPrice.value = '';
      readForm();
    });

    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      readForm();
      saveDraftNow();
      saveStateEl.textContent = 'تم الحفظ ✓';
      setTimeout(function () {
        saveStateEl.textContent = '';
      }, 2000);
    });

    $('#addProductBtn').addEventListener('click', function () {
      const p = normalizeProduct({
        id: nextId(),
        name: 'منتج جديد',
        price: null,
        category: draft.products[0] ? draft.products[0].category : 'عام',
        emoji: '🛍️',
        grad: ['#fce4ec', '#f8bbd0'],
        desc: ''
      });
      draft.products.unshift(p);
      saveDraftNow();
      selectProduct(p.id);
      openTab('product');
      fName.focus();
      fName.select();
    });

    $('#deleteProductBtn').addEventListener('click', function () {
      const p = currentProduct();
      if (!p) return;
      if (!confirm('حذف المنتج «' + p.name + '»؟')) return;
      draft.products = draft.products.filter((x) => x.id !== p.id);
      selectedId = draft.products.length ? draft.products[0].id : null;
      saveDraftNow();
      selectProduct(selectedId);
    });

    $('#mainImagePreview').addEventListener('click', function () {
      openPicker('main');
    });
    document.addEventListener('click', function (e) {
      const pick = e.target.closest('[data-pick]');
      if (pick) {
        openPicker(pick.dataset.pick);
        return;
      }
      const pickLb = e.target.closest('[data-lb-pick]');
      if (pickLb) {
        openPicker({ lookbook: Number(pickLb.dataset.lbPick) });
        return;
      }
      const removeLb = e.target.closest('[data-lb-remove]');
      if (removeLb) {
        const i = Number(removeLb.dataset.lbRemove);
        if (!confirm('حذف هذه الصورة من المعرض؟')) return;
        draft.lookbook.splice(i, 1);
        saveDraftNow();
        renderAll();
        return;
      }
      const galleryRemove = e.target.closest('[data-gallery-remove]');
      if (galleryRemove) {
        const p = currentProduct();
        if (!p) return;
        p.gallery.splice(Number(galleryRemove.dataset.galleryRemove), 1);
        saveDraftNow();
        renderMainImage();
      }
    });

    $('#mainImageUrl').addEventListener('click', function () {
      const url = prompt('رابط الصورة (أو مسار داخل المتجر مثل assets/img/xxx.jpg):');
      if (!url) return;
      const p = currentProduct();
      if (!p) return;
      p.image = url.trim();
      saveDraftNow();
      renderAll();
    });

    $('#mainImageClear').addEventListener('click', function () {
      const p = currentProduct();
      if (!p) return;
      p.image = null;
      saveDraftNow();
      renderAll();
    });

    $('#mainImageUpload').addEventListener('change', async function (e) {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const p = currentProduct();
      if (!p) return;
      try {
        p.image = await fileToDataUrl(file);
        saveDraftNow();
        renderAll();
      } catch (err) {
        alert('تعذر رفع الصورة: ' + err.message);
      }
    });

    // نافذة اختيار الصور
    $('#imageGrid').addEventListener('click', function (e) {
      const btn = e.target.closest('button[data-src]');
      if (!btn) return;
      applyPickedImage(btn.dataset.src);
      pickerDialog.close();
    });

    $('#pickerUpload').addEventListener('change', async function (e) {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const dataUrl = await fileToDataUrl(file);
        applyPickedImage(dataUrl);
        pickerDialog.close();
      } catch (err) {
        alert('تعذر رفع الصورة: ' + err.message);
      }
    });

    $$('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const d = document.getElementById(btn.dataset.close);
        if (d) d.close();
      });
    });

    // إغلاق النافذة بالنقر على الخلفية
    [pickerDialog, publishDialog].forEach(function (d) {
      d.addEventListener('click', function (e) {
        if (e.target === d) d.close();
      });
    });

    $$('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        openTab(t.dataset.tab);
      });
    });

    $('#previewBtn').addEventListener('click', preview);
    $('#downloadBtn').addEventListener('click', downloadFile);
    $('#publishBtn').addEventListener('click', publish);

    $('#resetBtn').addEventListener('click', function () {
      if (!confirm('إعادة تعيين المسودة إلى نسخة المتجر المنشورة؟ ستُفقد التعديلات غير المنشورة.')) return;
      draft = defaultDraft();
      selectedId = draft.products.length ? draft.products[0].id : null;
      saveDraftNow();
      selectProduct(selectedId);
    });

    $('#addLookbookBtn').addEventListener('click', function () {
      draft.lookbook.push({ image: null, title: 'صورة جديدة', desc: '' });
      saveDraftNow();
      renderLookbook();
      openPicker({ lookbook: draft.lookbook.length - 1 });
    });

    $('#lookbookList').addEventListener('input', function (e) {
      const input = e.target.closest('[data-lb]');
      if (!input) return;
      const i = Number(input.dataset.i);
      const it = draft.lookbook[i];
      if (!it) return;
      it[input.dataset.lb] = input.value;
      saveDraftSoon();
    });

    $('#saveCfgBtn').addEventListener('click', saveCfg);
  }

  // ---------- التهيئة ----------
  async function init() {
    fillCfg();
    existingImages = await loadExistingImages();
    bindEvents();
    selectProduct(selectedId);
    if (draft.updatedAt) {
      setDraftState('مسودة محفوظة ' + new Date(draft.updatedAt).toLocaleString('ar-SA'), true);
    } else {
      setDraftState('لا توجد مسودة — تعرض النسخة المنشورة');
    }
  }

  init();
})();
