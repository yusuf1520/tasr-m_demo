/* NEXA Forge — Mağaza */

let _storeFilter = 'Tümü';

registerPage('store', {
  render() {
    const S = window.nexaState;
    const categories = ['Tümü', ...new Set(S.products.map(p => p.category))];

    const filterHTML = categories.map(c =>
      `<div class="filter-chip${c === _storeFilter ? ' active' : ''}" data-cat="${c}">${c}</div>`
    ).join('');

    return `
      <div class="page-header">
        <div class="page-header-left">
          <h2>Mağaza</h2>
          <p>Yarışma ekipmanı ve parça satın al</p>
        </div>
      </div>
      <div class="store-filter">${filterHTML}</div>
      <div class="store-layout">
        <div>
          <div class="product-grid" id="product-grid">${renderProductGrid(S.products)}</div>
        </div>
        <div class="cart-panel" id="cart-panel"></div>
      </div>
    `;
  },

  init() {
    renderCart();

    document.querySelectorAll('.filter-chip[data-cat]').forEach(chip => {
      chip.addEventListener('click', () => {
        _storeFilter = chip.dataset.cat;
        document.querySelectorAll('.filter-chip[data-cat]').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        const filtered = _storeFilter === 'Tümü'
          ? window.nexaState.products
          : window.nexaState.products.filter(p => p.category === _storeFilter);
        document.getElementById('product-grid').innerHTML = renderProductGrid(filtered);
        bindProductEvents();
      });
    });

    bindProductEvents();
  }
});

function renderProductGrid(products) {
  return products.map(p => {
    const stockLabel = p.stock > 10
      ? `<span class="product-stock in-stock">✓ Stokta (${p.stock})</span>`
      : p.stock > 0
      ? `<span class="product-stock low-stock">⚠ Az kaldı (${p.stock})</span>`
      : `<span class="product-stock no-stock">✗ Tükendi</span>`;

    return `
      <div class="product-card">
        <div class="product-image">${p.emoji}</div>
        <div class="product-body">
          <div class="product-cat">${p.category}</div>
          <div class="product-name">${p.name}</div>
          <div class="product-desc">${p.desc}</div>
        </div>
        <div class="product-footer">
          <div class="product-price">${Utils.formatPrice(p.price)} <span>/ adet</span></div>
          ${stockLabel}
        </div>
        <div style="padding:0 var(--space-md) var(--space-md)">
          <button class="btn btn-primary" style="width:100%" data-add-to-cart="${p.id}" ${p.stock === 0 ? 'disabled style="opacity:.4;cursor:not-allowed"' : ''}>
            ${Icons.shoppingCart} Sepete Ekle
          </button>
        </div>
      </div>`;
  }).join('');
}

function bindProductEvents() {
  document.querySelectorAll('[data-add-to-cart]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = +btn.dataset.addToCart;
      const S  = window.nexaState;
      const existing = S.cart.find(i => i.productId === id);
      if (existing) {
        existing.qty++;
      } else {
        S.cart.push({ productId: id, qty: 1 });
      }
      renderCart();
      updateSidebarActive(getPage());

      btn.innerHTML = `${Icons.check} Eklendi!`;
      btn.classList.remove('btn-primary');
      btn.classList.add('btn-success');
      setTimeout(() => {
        btn.innerHTML = `${Icons.shoppingCart} Sepete Ekle`;
        btn.classList.remove('btn-success');
        btn.classList.add('btn-primary');
      }, 1500);
    });
  });
}

function renderCart() {
  const S    = window.nexaState;
  const cart = document.getElementById('cart-panel');
  if (!cart) return;

  const count    = Utils.cartItemCount();
  const subtotal = S.cart.reduce((sum, i) => {
    const p = S.products.find(x => x.id === i.productId);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
  const kdv   = Math.round(subtotal * 0.20);
  const total = subtotal + kdv;

  const itemsHTML = S.cart.length === 0
    ? `<div class="cart-empty">${Icons.shoppingCart}<div>Sepetiniz boş</div></div>`
    : `<div class="cart-items">
        ${S.cart.map(item => {
          const p = S.products.find(x => x.id === item.productId);
          if (!p) return '';
          return `
            <div class="cart-item">
              <div class="ci-emoji">${p.emoji}</div>
              <div class="ci-info">
                <div class="ci-name">${p.name}</div>
                <div class="ci-price">${Utils.formatPrice(p.price * item.qty)}</div>
              </div>
              <div class="ci-qty">
                <div class="ci-qty-btn" data-cart-dec="${p.id}">−</div>
                <div class="ci-qty-val">${item.qty}</div>
                <div class="ci-qty-btn" data-cart-inc="${p.id}">+</div>
              </div>
            </div>`;
        }).join('')}
       </div>`;

  cart.innerHTML = `
    <div class="cart-header">
      <div class="cart-title">${Icons.shoppingCart} Sepet ${count > 0 ? `<span class="cart-badge">${count}</span>` : ''}</div>
    </div>
    ${itemsHTML}
    ${S.cart.length > 0 ? `
      <div class="cart-footer">
        <div class="cart-total-row"><span>Ara Toplam</span><span>${Utils.formatPrice(subtotal)}</span></div>
        <div class="cart-total-row"><span>KDV (%20)</span><span>${Utils.formatPrice(kdv)}</span></div>
        <div class="cart-total-row grand"><span>Toplam</span><span>${Utils.formatPrice(total)}</span></div>
        <button class="btn btn-primary" style="width:100%" id="checkout-btn">${Icons.check2} Sipariş Ver</button>
        <button class="btn btn-ghost" style="width:100%;margin-top:6px;font-size:12px" id="clear-cart-btn">Sepeti Temizle</button>
      </div>` : ''}
  `;

  cart.querySelectorAll('[data-cart-inc]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = S.cart.find(i => i.productId === +btn.dataset.cartInc);
      if (item) { item.qty++; renderCart(); }
    });
  });
  cart.querySelectorAll('[data-cart-dec]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = S.cart.find(i => i.productId === +btn.dataset.cartDec);
      if (item) {
        item.qty--;
        if (item.qty <= 0) S.cart = S.cart.filter(i => i.productId !== +btn.dataset.cartDec);
        renderCart();
      }
    });
  });

  document.getElementById('checkout-btn')?.addEventListener('click', () => {
    openModal({
      title: 'Siparişi Onayla',
      content: `
        <p style="color:var(--text-secondary);font-size:14px;margin-bottom:var(--space-lg)">
          Toplam <strong style="color:var(--text-primary);font-size:18px">${Utils.formatPrice(total)}</strong> tutarındaki siparişinizi onaylamak istiyor musunuz?
        </p>
        <div style="background:var(--bg-tertiary);border-radius:var(--radius-md);padding:var(--space-md);font-size:13px;color:var(--text-secondary)">
          📦 Teslimat süresi: 3–5 iş günü<br>
          🔒 Güvenli ödeme
        </div>
      `,
      footer: `
        <button class="btn btn-ghost" onclick="closeModal()">İptal</button>
        <button class="btn btn-success" id="confirm-order">${Icons.check} Sipariş Ver</button>
      `,
    });
    document.getElementById('confirm-order')?.addEventListener('click', () => {
      S.budget.spent += subtotal;
      S.budget.orders.push({ id: Date.now(), items: [...S.cart], total: subtotal, date: new Date().toLocaleDateString('tr-TR') });
      S.cart = [];
      closeModal();
      renderCart();
      window.nexaState.notifications.unshift({
        id: Date.now(), type: 'milestone',
        title: 'Sipariş verildi!',
        message: `${Utils.formatPrice(total)} tutarında sipariş başarıyla alındı`,
        time: 'Az önce', read: false,
      });
      updateSidebarActive(getPage());
    });
  });

  document.getElementById('clear-cart-btn')?.addEventListener('click', () => {
    S.cart = [];
    renderCart();
  });
}
