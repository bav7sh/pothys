const cartCountEls = document.querySelectorAll('#cart-count');

function getCart(){ return JSON.parse(localStorage.getItem('pm_cart') || '[]'); }
function saveCart(c){ localStorage.setItem('pm_cart', JSON.stringify(c)); cartCountEls.forEach(el => el.textContent = c.reduce((s,i)=>s+i.qty,0)); }

function queryParam(name){
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

async function loadProduct() {
  const id = queryParam('id');
  const container = document.getElementById('productDetail');
  if (!id) { container.innerHTML = '<p>No product selected.</p>'; return; }
  try {
    const res = await fetch(`http://localhost:4000/products/${id}`);
    if (!res.ok) { container.innerHTML = '<p>Product not found.</p>'; return; }
    const p = await res.json();
    container.innerHTML = `
      <img src="${p.image}" alt="${escapeHtml(p.name)}" />
      <div class="product-meta">
        <h2>${escapeHtml(p.name)}</h2>
        <p class="price">₹${Number(p.price).toFixed(0)}</p>
        <p>${escapeHtml(p.description)}</p>
        <div class="qty-controls">
          <label>Qty: </label>
          <input type="number" id="prodQty" value="1" min="1" style="width:70px;padding:6px;border:1px solid #ddd;border-radius:6px;margin-left:8px;">
        </div>
        <div style="margin-top:14px;">
          <button id="addToCartBtn" class="btn">Add to Cart</button>
        </div>
      </div>
    `;
    document.getElementById('addToCartBtn').addEventListener('click', () => {
      const qty = parseInt(document.getElementById('prodQty').value || '1', 10);
      const cart = getCart();
      const exists = cart.find(i => i.id === p.id);
      if (exists) exists.qty += qty; else cart.push({ id: p.id, name: p.name, price: p.price, image: p.image, qty: qty });
      saveCart(cart);
      alert('Added to cart');
    });
  } catch (err) {
    container.innerHTML = '<p>Error loading product.</p>';
    console.error(err);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

loadProduct();
