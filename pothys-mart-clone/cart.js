const CART_KEY = 'pm_cart';
const cartItemsEl = document.getElementById('cartItems');
const orderStatus = document.getElementById('orderStatus');

function getCart(){ return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); }
function saveCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); updateHeaderCount(); }

function updateHeaderCount(){
  const cart = getCart();
  const count = cart.reduce((s,i)=>s+i.qty,0);
  document.querySelectorAll('#cart-count').forEach(el => el.textContent = count);
}

function renderCart() {
  const cart = getCart();
  if (!cart.length) {
    cartItemsEl.innerHTML = '<p style="padding:12px">Your cart is empty.</p>'; return;
  }
  cartItemsEl.innerHTML = cart.map(item => `
    <div class="cart-row">
      <img src="${item.image}" alt="${escapeHtml(item.name)}" />
      <div class="meta">
        <div><strong>${escapeHtml(item.name)}</strong></div>
        <div>₹${Number(item.price).toFixed(0)} × ${item.qty} = ₹${(item.price*item.qty).toFixed(0)}</div>
      </div>
      <div class="qty">
        <button onclick="changeQty(${item.id}, -1)" class="btn-secondary small">-</button>
        <span style="padding:0 8px">${item.qty}</span>
        <button onclick="changeQty(${item.id}, 1)" class="btn-secondary small">+</button>
      </div>
      <div>
        <button onclick="removeItem(${item.id})" class="btn-secondary small">Remove</button>
      </div>
    </div>
  `).join('') + `<div style="padding:12px;text-align:right;font-weight:700">Total: ₹${cart.reduce((s,i)=>s+i.price*i.qty,0).toFixed(0)}</div>`;
}

function changeQty(id, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    const idx = cart.findIndex(i => i.id === id); if (idx>=0) cart.splice(idx,1);
  }
  saveCart(cart); renderCart();
}

function removeItem(id) {
  const cart = getCart(); const idx = cart.findIndex(i => i.id===id);
  if (idx>=0) cart.splice(idx,1);
  saveCart(cart); renderCart();
}

document.getElementById('checkoutForm') && document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const cart = getCart();
  if (!cart.length) { orderStatus.innerText = 'Your cart is empty.'; return; }

  const order = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    address: document.getElementById('address').value,
    items: cart,
    total: cart.reduce((s,i)=>s+i.price*i.qty,0),
    createdAt: new Date().toISOString()
  };

  try {
    const res = await fetch('http://localhost:4000/orders', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(order)
    });
    if (res.ok) {
      orderStatus.innerText = 'Order placed! (Saved to local fake API)';
      localStorage.removeItem(CART_KEY);
      renderCart(); updateHeaderCount();
    } else {
      orderStatus.innerText = 'Failed to place order.';
    }
  } catch(err) {
    orderStatus.innerText = 'Network error — is json-server running?';
    console.error(err);
  }
});

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

renderCart();
updateHeaderCount();
