const API = 'http://localhost:4000/products';
const productsGrid = document.getElementById('productsGrid');
const cartCountEl = document.getElementById('cart-count');
const searchInput = document.getElementById('searchInput');

function getCart() {
  return JSON.parse(localStorage.getItem('pm_cart') || '[]');
}
function saveCart(cart) {
  localStorage.setItem('pm_cart', JSON.stringify(cart));
  if (cartCountEl) cartCountEl.textContent = cart.reduce((s,i)=>s+i.qty,0);
}
saveCart(getCart());

async function fetchProducts(query='') {
  try {
    const res = await fetch(API);
    let products = await res.json();
    if (query) {
      const q = query.toLowerCase();
      products = products.filter(p => p.name.toLowerCase().includes(q) || (p.category||'').toLowerCase().includes(q));
    }
    renderProducts(products);
  } catch (err) {
    console.error(err);
    productsGrid && (productsGrid.innerHTML = '<p style="padding:16px">Failed to load products. Is json-server running on port 4000?</p>');
  }
}

function renderProducts(products) {
  if (!productsGrid) return;
  productsGrid.innerHTML = products.map(p => `
    <div class="product-card">
      <img src="${p.image}" alt="${escapeHtml(p.name)}" />
      <h3>${escapeHtml(p.name)}</h3>
      <div class="price">₹${Number(p.price).toFixed(0)}</div>
      <div class="card-actions">
        <button class="btn-secondary small" onclick="viewProduct(${p.id})">View</button>
        <button class="btn small" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    </div>
  `).join('');
}

function viewProduct(id) {
  window.location = `product.html?id=${id}`;
}

async function addToCart(id) {
  try {
    const res = await fetch(`http://localhost:4000/products/${id}`);
    const prod = await res.json();
    const cart = getCart();
    const exists = cart.find(i => i.id === prod.id);
    if (exists) exists.qty += 1; else cart.push({ id: prod.id, name: prod.name, price: prod.price, image: prod.image, qty: 1 });
    saveCart(cart);
    alert('Added to cart');
  } catch (err) {
    alert('Failed to add to cart. Is the API running?');
    console.error(err);
  }
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

searchInput && searchInput.addEventListener('input', e => fetchProducts(e.target.value));
fetchProducts();
