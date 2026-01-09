document.addEventListener('DOMContentLoaded', function(){
  // small helper to escape HTML
  function escHtml(s){ return String(s).replace(/[&<>"']/g, c=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' })[c]); }

  const grid = document.getElementById('productGrid');
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const cartCountEl = document.getElementById('cartCount');

  // show a Bootstrap toast (if Bootstrap available) or fallback to simple notice
  function showLoginRequiredNotice(text, duration = 3500){
    text = text || 'Please log in to continue.';
    try{
      // If Bootstrap's Toast is available, create a toast element and show it
      if (typeof bootstrap !== 'undefined' && typeof bootstrap.Toast === 'function'){
        // remove existing
        const existing = document.getElementById('loginNoticeToast');
        if (existing) existing.remove();
        const toast = document.createElement('div');
        toast.id = 'loginNoticeToast';
        toast.className = 'toast align-items-center text-white bg-primary border-0';
        toast.setAttribute('role','alert');
        toast.setAttribute('aria-live','assertive');
        toast.setAttribute('aria-atomic','true');
        toast.style.position = 'fixed';
        toast.style.bottom = '1rem';
        toast.style.right = '1rem';
        toast.style.zIndex = 2120;
        toast.innerHTML = `
          <div class="d-flex">
            <div class="toast-body">${text}</div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
          </div>
        `;
        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast, { delay: duration });
        bsToast.show();
        // cleanup when hidden
        toast.addEventListener('hidden.bs.toast', ()=> { try{ toast.remove(); }catch(e){} });
        return;
      }
    }catch(e){ /* fall back to simple notice below */ }

    // Fallback simple notice
    try{
      let n = document.getElementById('loginNotice');
      if (!n){
        n = document.createElement('div');
        n.id = 'loginNotice';
        n.style.position = 'fixed';
        n.style.bottom = '20px';
        n.style.left = '50%';
        n.style.transform = 'translateX(-50%)';
        n.style.background = 'rgba(0,0,0,0.85)';
        n.style.color = '#fff';
        n.style.padding = '8px 14px';
        n.style.borderRadius = '8px';
        n.style.zIndex = 2100;
        n.style.fontSize = '0.95rem';
        n.style.boxShadow = '0 6px 18px rgba(0,0,0,0.35)';
        document.body.appendChild(n);
      }
      n.textContent = text;
      n.style.display = 'block';
      setTimeout(()=>{ try{ n.style.display = 'none'; }catch(e){} }, duration);
    }catch(e){ /* ignore */ }
  }

  // Return a sanitized current URL (remove nested `redirect` and `modal` params)
  function getSanitizedCurrentUrlForRedirect(){
    try{
      const u = new URL(window.location.href);
      u.searchParams.delete('redirect');
      u.searchParams.delete('modal');
      // return a relative URL (path + query + hash) to keep the redirect short
      return (u.pathname || '') + (u.search || '') + (u.hash || '');
    }catch(e){
      // fallback: best-effort trim the visible location
      try{ const p = window.location.pathname || ''; const s = window.location.search || ''; const h = window.location.hash || ''; return p + s + h; }catch(ex){ return window.location.href; }
    }
  }

  // Store/restore a pending action (resume after login). Uses sessionStorage to avoid long query strings.
  function setPendingAction(obj){
    try{ sessionStorage.setItem('pending_action_after_login', JSON.stringify(obj || {})); }catch(e){}
  }
  function getPendingAction(){
    try{ const v = sessionStorage.getItem('pending_action_after_login'); return v ? JSON.parse(v) : null; }catch(e){ return null; }
  }
  function clearPendingAction(){ try{ sessionStorage.removeItem('pending_action_after_login'); }catch(e){} }

  // Request login via modal if available; otherwise navigate to Cart.php with modal flag.
  function requestLoginViaModal(pending){
    const overlay = document.getElementById('loginModalOverlay');
    setPendingAction(pending || {});
    if (overlay){
      // prefer jQuery animation if present
      if (window.jQuery){
        try{ $('#loginModalOverlay').fadeIn(120).css('display','flex'); $('#loginEmail').focus(); try{ if (!history.state || history.state.modal !== 'login') history.pushState({modal:'login'}, '', '?modal=login'); }catch(e){} }catch(e){ try{ overlay.style.display = 'flex'; const email = document.getElementById('loginEmail'); if (email) email.focus(); }catch(_){} }
      } else {
        try{ overlay.style.display = 'flex'; const email = document.getElementById('loginEmail'); if (email) email.focus(); try{ if (!history.state || history.state.modal !== 'login') history.pushState({modal:'login'}, '', '?modal=login'); }catch(e){} }catch(e){}
      }
    } else {
      // navigate to Cart page which hosts the modal; modal will open on load
      window.location.href = 'Cart.php?modal=login';
    }
  }

  // (No guest cart) Cart operations require server-side session/login

  // auth state: null = unknown, true = logged in, false = not logged in
  window.isAuthenticated = null;
  async function checkAuth(){
    try{
      const r = await fetch('cart_api.php', { method: 'GET' });
      window.isAuthenticated = r.ok;
    }catch(e){ window.isAuthenticated = false; }
    // (no UI disabling here) — add-to-cart click will perform a server pre-check and redirect if needed
    // Update add-to-cart buttons based on auth state
    try{ refreshAddButtons(window.isAuthenticated); }catch(e){}
    return window.isAuthenticated;
  }

  // Update add-to-cart buttons: if not authenticated, change behavior to redirect to login
  function refreshAddButtons(isAuth){
    // Buttons may be re-rendered; attach a lightweight handler
    document.querySelectorAll('.add-to-cart').forEach(btn => {
      // remove any previous marker
      try{ btn.classList.remove('requires-auth'); }catch(e){}
      if (isAuth === false) {
        btn.classList.add('requires-auth');
        btn.title = 'Login required to add to cart';
        // ensure click will redirect directly (avoid attempting AJAX)
        btn.replaceWith(btn.cloneNode(true));
        const newBtn = document.querySelector('.add-to-cart[data-id="' + btn.dataset.id + '"]');
        if (newBtn) newBtn.addEventListener('click', function(){
          const id = this.dataset.id;
          const clean = getSanitizedCurrentUrlForRedirect();
          requestLoginViaModal({ redirect: clean, add_product: id, add_qty: 1 });
        });
      } else {
        // If authenticated, ensure the button uses the normal addToCart handler
        // We'll leave existing handlers (renderProducts wires them). If buttons were replaced above, renderProducts will re-wire when called.
      }
    });
  }

  // Cart functions using server API
  async function addToCart(productId, quantity = 1) {
    try {
      // quick auth check: ensure server recognizes a logged-in session before attempting to add
      try{
        const chk = await fetch('cart_api.php', { method: 'GET' });
        console.debug('addToCart: pre-check GET status', chk.status, chk.ok);
        // If the pre-check is not OK (401 or other), treat as not authenticated and redirect to login
        if (!chk.ok) {
          // Request login via modal (store pending action so we can resume after login)
          const clean = getSanitizedCurrentUrlForRedirect();
          requestLoginViaModal({ redirect: clean, add_product: productId, add_qty: quantity });
          return false;
        }
  }catch(e){ console.warn('addToCart: pre-check GET failed', e); const _clean = getSanitizedCurrentUrlForRedirect(); requestLoginViaModal({ redirect: _clean }); return false; }

      const response = await fetch('cart_api.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: productId, quantity: quantity })
      });

      // If server requires login, show a notice and open the login modal if present (graceful)
      if (response.status === 401) {
        showLoginRequiredNotice('Please log in to add items to your cart.');

        // If the page includes the login modal overlay, open it without reloading
        const overlay = document.getElementById('loginModalOverlay');
        if (overlay) {
          // Prefer using page's jQuery animation if available
          if (window.jQuery) {
            try{
              $('#loginModalOverlay').fadeIn(120).css('display','flex');
              $('#loginEmail').focus();
              try{ if (!history.state || history.state.modal !== 'login') history.pushState({modal:'login'}, '', '?modal=login'); }catch(e){}
            }catch(e){
              // fallback to simple show
              try{ overlay.style.display = 'flex'; const email = document.getElementById('loginEmail'); if (email) email.focus(); }catch(e){}
            }
          } else {
            try{ overlay.style.display = 'flex'; const email = document.getElementById('loginEmail'); if (email) email.focus(); try{ if (!history.state || history.state.modal !== 'login') history.pushState({modal:'login'}, '', '?modal=login'); }catch(e){} }catch(e){}
          }
          return false;
        }

        // Fallback: request login via modal (store pending action)
        const _cleanUrl = getSanitizedCurrentUrlForRedirect();
        requestLoginViaModal({ redirect: _cleanUrl, add_product: productId, add_qty: quantity });
        return false;
      }

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to add to cart');
      }

      updateCartCount(data.cart_count);
      return true;
    } catch (err) {
      console.error('Cart error:', err);
      return false;
    }
  }

  async function updateCartCount(count = null) {
    if (count === null) {
      try {
        const response = await fetch('cart_api.php');
        if (response.ok) {
          const data = await response.json();
          count = data.cart_count;
        } else if (response.status === 401) {
          // not logged in — show zero and let UI prompt to login when needed
          count = 0;
        }
      } catch (err) {
        console.error('Failed to fetch cart count:', err);
        count = 0;
      }
    }

    if (!cartCountEl) return;
    cartCountEl.textContent = count;
    cartCountEl.style.display = count > 0 ? 'inline-block' : 'none';
  }

  function renderProducts(list){
    // If this page doesn't have a product grid, nothing to render
    if (!grid) return;
    grid.innerHTML = '';
    if (!list || !list.length){ grid.innerHTML = '<div class="col-12"><p class="text-muted">No products found.</p></div>'; return; }
    list.forEach(p=>{
      const col = document.createElement('div'); col.className = 'col-sm-6 col-md-4';
      const imgSrc = p.image ? escHtml(p.image) : 'https://picsum.photos/400/220?placeholder';
      col.innerHTML = `
        <div class="card product-card h-100">
          <img src="${imgSrc}" class="card-img-top" alt="${escHtml(p.title)}" style="height:220px;object-fit:cover;border-top-left-radius:12px;border-top-right-radius:12px;">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${escHtml(p.title)}</h5>
            <p class="card-text text-muted mb-2">${escHtml(p.description || '')}</p>
            <div class="mt-auto d-grid gap-2">
              <div class="d-flex gap-2">
                <button class="btn btn-primary btn-sm w-100 add-to-cart" data-id="${p.id}">Add to Cart</button>
              </div>
              <small class="text-muted">$${parseFloat(p.price||0).toFixed(2)}</small>
            </div>
          </div>
        </div>
      `;
      grid.appendChild(col);
      // store original title for later (no disabling — clicking will redirect if not authenticated)
      try{
        const btn = col.querySelector('.add-to-cart');
        if (btn && !btn.getAttribute('data-title')) btn.setAttribute('data-title', btn.textContent || 'Add to cart');
      }catch(e){}
    });

    // wire add to cart with login check
    grid.querySelectorAll('.add-to-cart').forEach(btn => btn.addEventListener('click', async function(){
      const id = this.dataset.id;
      const orig = this.innerHTML;
      
      // Try to add to cart
      // If auth state is not explicitly true (null or false), redirect to login immediately to avoid races
      if (window.isAuthenticated !== true) {
        const clean = getSanitizedCurrentUrlForRedirect();
        requestLoginViaModal({ redirect: clean, add_product: id, add_qty: 1 });
        return;
      }
      const success = await addToCart(id, 1);
      if (success) {
        // Show success animation
        this.innerHTML = 'Added ✓';
        setTimeout(() => this.innerHTML = orig, 900);
      }
    }));

    // After wiring, refresh buttons to reflect current auth state
    try{ refreshAddButtons(window.isAuthenticated); }catch(e){}
  }

  function fetchProducts(){
    fetch('products.php').then(r=>{
      if (!r.ok) throw new Error('Network response not ok');
      return r.json();
    }).then(data=> renderProducts(data)).catch(err=>{
      console.warn('products.php fetch failed, using local fallback', err);
      const fallback = [
        { id:1, title:'Elegant Chair', description:'Comfortable wood chair', price:99.00, image:'https://www.artsandclassy.com/wp-content/uploads/2015/02/Elegant-Accent-Chairs-On-A-Budget-Under-200-1045x1150.jpg'},
        { id:2, title:'Smart Lamp', description:'Modern lamp with dimmer', price:49.00, image:'https://static0.makeuseofimages.com/wordpress/wp-content/uploads/2021/09/addlon-smart-1.jpg' }
      ];
      renderProducts(fallback);
    });
  }

  // initial fetch and UI update
  // Only fetch products on pages that include the #productGrid element
  if (grid) fetchProducts();
  updateCartCount();

  // Check authentication state and enable/disable add-to-cart buttons accordingly
  checkAuth();

  // Clear any leftover guest cart key (we removed guest fallback)
  try{ localStorage.removeItem('guest_cart_v1'); }catch(e){}

  // Helper to format money
  function formatMoney(n){ return '$' + (Number(n) || 0).toFixed(2); }

  // Load cart items (used on Cart.php)
  async function loadCartItems(){
    try{
      const res = await fetch('cart_api.php');
      if (!res.ok) {
        if (res.status === 401) {
          // require login to view cart — store pending and navigate to Cart.php which hosts modal
          const c = getSanitizedCurrentUrlForRedirect();
          requestLoginViaModal({ redirect: c });
          return;
        }
        return;
      }

      const data = await res.json();
      const items = data.items || [];
      renderCartItems(items);
      updateCartCount(data.cart_count || 0);
      return;
    }catch(err){ console.error('Failed to load cart items', err); }
  }

  // Expose helpers globally so inline page scripts (e.g. Cart.php) can call them
  try{
    window.loadCartItems = loadCartItems;
    window.updateCartCount = updateCartCount;
    window.addToCart = addToCart;
  }catch(e){}

  // Render cart rows into Cart page table
  function renderCartItems(items){
    const tbody = document.getElementById('cartBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    let subtotal = 0;
    items.forEach(it=>{
      const price = parseFloat(it.price) || 0;
      const qty = parseInt(it.quantity) || 0;
      const lineTotal = price * qty;
      subtotal += lineTotal;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><img src="${escHtml(it.image||'https://picsum.photos/80/60?product') }" alt="${escHtml(it.title)}" class="img-thumbnail" style="width:80px;height:60px;object-fit:cover;"></td>
        <td>${escHtml(it.title)}</td>
        <td>${formatMoney(price)}</td>
        <td><input type="number" min="1" value="${qty}" class="form-control qty-input" data-product-id="${it.product_id}" style="width:90px;"></td>
        <td class="line-total">${formatMoney(lineTotal)}</td>
        <td><button class="btn btn-danger btn-sm btn-remove" data-product-id="${it.product_id}"><i class="bi bi-trash"></i> Remove</button></td>
      `;
      tbody.appendChild(tr);
    });

    // update summary: shipping fixed (read from DOM if present)
    const shippingEl = document.getElementById('shippingAmount');
    const shipping = shippingEl ? parseFloat(shippingEl.textContent.replace(/[^0-9.-]+/g,'')) || 0 : 0;
    const total = subtotal + shipping;
    const subtotalEl = document.getElementById('subtotalAmount');
    const totalEl = document.getElementById('totalAmount');
    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotal);
    if (totalEl) totalEl.textContent = formatMoney(total);

    // wire qty change with debounce
    const debounced = {};
    tbody.querySelectorAll('.qty-input').forEach(inp=>{
      inp.addEventListener('input', function(){
        const pid = this.dataset.productId;
        const val = parseInt(this.value) || 1;
        if (debounced[pid]) clearTimeout(debounced[pid]);
        debounced[pid] = setTimeout(()=> updateQuantity(pid, val), 600);
      });
    });

    // wire remove buttons
    tbody.querySelectorAll('.btn-remove').forEach(btn=> btn.addEventListener('click', async function(){
      const pid = this.dataset.productId;
      try{
        const res = await fetch('cart_api.php', { method: 'DELETE', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ product_id: pid }) });
        if (!res.ok) {
          if (res.status === 401) { requestLoginViaModal({ redirect: getSanitizedCurrentUrlForRedirect() }); return; }
          throw new Error('Failed to remove');
        }
        const d = await res.json();
        // remove row and update counts
        loadCartItems();
        updateCartCount(d.cart_count || 0);
      }catch(err){ console.error(err); }
    }));
  }

  // Update quantity via PUT
  async function updateQuantity(productId, quantity){
    try{
      const res = await fetch('cart_api.php', { method: 'PUT', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ product_id: productId, quantity: quantity }) });
      if (!res.ok) {
        if (res.status === 401) { requestLoginViaModal({ redirect: getSanitizedCurrentUrlForRedirect() }); return; }
        throw new Error('Failed to update quantity');
      }
      const d = await res.json();
      updateCartCount(d.cart_count || 0);
      // refresh rows to get accurate totals
      loadCartItems();
    }catch(err){ console.error(err); }
  }

  // search (client-side filter when data is available from server)
  if (searchBtn){
    searchBtn.addEventListener('click', function(){
      const q = (searchInput.value||'').toLowerCase().trim();
      fetch('products.php').then(r=>r.json()).then(list=>{
        if (!q) return renderProducts(list);
        const results = list.filter(p=> (p.title + ' ' + (p.description||'')).toLowerCase().includes(q));
        renderProducts(results);
      }).catch(()=>{/* ignore */});
    });
  }
  if (searchInput){ searchInput.addEventListener('keydown', function(e){ if (e.key === 'Enter') searchBtn.click(); }); }

  // CSRF token fetch to populate any forms on the page (keeps previous behavior)
  fetch('csrf_token.php').then(r=>r.json()).then(data=>{
    if (!data) return;
    document.querySelectorAll('input[name="csrf_token"]').forEach(i=> i.value = data.csrf_token);
  }).catch(()=>{});

  // fetch flash.php to allow server to update session flashes if implemented (no-op if not)
  fetch('flash.php').catch(()=>{});

});
