// Data Produk
const products = [
    {
        id: 1,
        name: "Ocean Breeze",
        category: "pria",
        price: 450000,
        description: "Wewangian segar dengan aroma laut yang menenangkan",
        icon: "🌊"
    },
    {
        id: 2,
        name: "Rose Garden",
        category: "wanita",
        price: 520000,
        description: "Aroma mawar yang elegan dan mempesona",
        icon: "🌹"
    },
    {
        id: 3,
        name: "Midnight Mystery",
        category: "unisex",
        price: 680000,
        description: "Parfum misterius untuk malam yang berkesan",
        icon: "🌙"
    },
    {
        id: 4,
        name: "Forest Spirit",
        category: "pria",
        price: 490000,
        description: "Sentuhan alam dengan aroma kayu dan rempah",
        icon: "🌲"
    },
    {
        id: 5,
        name: "Lavender Dreams",
        category: "wanita",
        price: 475000,
        description: "Lavender lembut untuk ketenangan sempurna",
        icon: "💜"
    },
    {
        id: 6,
        name: "Citrus Sunrise",
        category: "unisex",
        price: 425000,
        description: "Kesegaran jeruk untuk memulai hari",
        icon: "🍊"
    },
    {
        id: 7,
        name: "Velvet Night",
        category: "wanita",
        price: 750000,
        description: "Kemewahan malam dengan sentuhan vanilla",
        icon: "✨"
    },
    {
        id: 8,
        name: "Spice King",
        category: "pria",
        price: 550000,
        description: "Rempah eksotis untuk pria percaya diri",
        icon: "👑"
    },
    {
        id: 9,
        name: "Cherry Blossom",
        category: "wanita",
        price: 495000,
        description: "Kelembutan bunga sakura yang memikat",
        icon: "🌸"
    },
    {
        id: 10,
        name: "Arctic Fresh",
        category: "pria",
        price: 460000,
        description: "Kesegaran Arktik yang tahan lama",
        icon: "❄️"
    },
    {
        id: 11,
        name: "Tropical Paradise",
        category: "unisex",
        price: 510000,
        description: "Aroma tropis yang membawa liburan",
        icon: "🌴"
    },
    {
        id: 12,
        name: "Golden Amber",
        category: "unisex",
        price: 620000,
        description: "Amber hangat dengan sentuhan emas",
        icon: "🔶"
    }
];

// State Management
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let currentCategory = 'semua';
let searchQuery = '';

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    renderProducts();
    updateCartBadge();
    initEventListeners();
});

// Event Listeners
function initEventListeners() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            currentCategory = this.getAttribute('data-category');
            renderProducts();
        });
    });

    // Search
    document.getElementById('btnCari').addEventListener('click', handleSearch);
    document.getElementById('searchInput').addEventListener('keyup', function(e) {
        if (e.key === 'Enter') handleSearch();
    });

    // Cart modal
    document.getElementById('btnKeranjang').addEventListener('click', openCartModal);
    document.getElementById('closeKeranjang').addEventListener('click', closeCartModal);

    // Checkout modal
    document.getElementById('btnCheckout').addEventListener('click', openCheckoutModal);
    document.getElementById('closeCheckout').addEventListener('click', closeCheckoutModal);
    document.getElementById('formCheckout').addEventListener('submit', handleCheckout);

    // Orders modal
    document.getElementById('btnPesanan').addEventListener('click', openOrdersModal);
    document.getElementById('closePesanan').addEventListener('click', closeOrdersModal);
    document.getElementById('closeDetailPesanan').addEventListener('click', closeDetailOrderModal);

    // Close modal on outside click
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('active');
        }
    });

    // Payment method change
    document.getElementById('metodePembayaran').addEventListener('change', updateCheckoutTotal);
}

// Render Products
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    let filteredProducts = products;

    // Filter by category
    if (currentCategory !== 'semua') {
        filteredProducts = filteredProducts.filter(p => p.category === currentCategory);
    }

    // Filter by search
    if (searchQuery) {
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    if (filteredProducts.length === 0) {
        grid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #999;">Tidak ada produk yang ditemukan</p>';
        return;
    }

    grid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <div class="product-image">${product.icon}</div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">Rp ${formatPrice(product.price)}</div>
                <div class="product-actions">
                    <button class="btn-cart" onclick="addToCart(${product.id})">
                        🛒 Keranjang
                    </button>
                    <button class="btn-buy" onclick="buyNow(${product.id})">
                        💳 Beli
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Search Handler
function handleSearch() {
    searchQuery = document.getElementById('searchInput').value;
    renderProducts();
}

// Add to Cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCartBadge();
    showNotification('Produk ditambahkan ke keranjang!');
}

// Buy Now
function buyNow(productId) {
    addToCart(productId);
    openCartModal();
}

// Cart Modal
function openCartModal() {
    renderCart();
    document.getElementById('modalKeranjang').classList.add('active');
}

function closeCartModal() {
    document.getElementById('modalKeranjang').classList.remove('active');
}

function renderCart() {
    const body = document.getElementById('keranjangBody');
    
    if (cart.length === 0) {
        body.innerHTML = '<div class="empty-cart">🛒<br>Keranjang Anda kosong</div>';
        document.getElementById('totalHarga').textContent = 'Rp 0';
        return;
    }

    body.innerHTML = cart.map((item, index) => `
        <div class="cart-item">
            <div class="cart-item-image">${item.icon}</div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">Rp ${formatPrice(item.price)}</div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" onclick="updateQuantity(${index}, -1)">-</button>
                    <span class="qty-value">${item.quantity}</span>
                    <button class="qty-btn" onclick="updateQuantity(${index}, 1)">+</button>
                </div>
                <button class="btn-remove" onclick="removeFromCart(${index})">Hapus</button>
            </div>
        </div>
    `).join('');

    updateCartTotal();
}

// Update Quantity
function updateQuantity(index, change) {
    cart[index].quantity += change;
    
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    
    saveCart();
    updateCartBadge();
    renderCart();
}

// Remove from Cart
function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartBadge();
    renderCart();
}

// Update Cart Total
function updateCartTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('totalHarga').textContent = `Rp ${formatPrice(total)}`;
}

// Update Cart Badge
function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('badgeKeranjang').textContent = totalItems;
}

// Save Cart
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Checkout Modal
function openCheckoutModal() {
    if (cart.length === 0) {
        showNotification('Keranjang Anda kosong!');
        return;
    }
    
    closeCartModal();
    updateCheckoutTotal();
    document.getElementById('modalCheckout').classList.add('active');
}

function closeCheckoutModal() {
    document.getElementById('modalCheckout').classList.remove('active');
    document.getElementById('formCheckout').reset();
}

function updateCheckoutTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const metodePembayaran = document.getElementById('metodePembayaran').value;
    
    // Ongkir gratis untuk pembelian di atas 500.000
    let ongkir = subtotal >= 500000 ? 0 : 25000;
    
    // Biaya tambahan untuk COD
    if (metodePembayaran === 'cod') {
        ongkir += 10000;
    }
    
    const total = subtotal + ongkir;
    
    document.getElementById('subtotalCheckout').textContent = `Rp ${formatPrice(subtotal)}`;
    document.getElementById('ongkirCheckout').textContent = `Rp ${formatPrice(ongkir)}`;
    document.getElementById('totalCheckout').textContent = `Rp ${formatPrice(total)}`;
}

// Handle Checkout
function handleCheckout(e) {
    e.preventDefault();
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const metodePembayaran = document.getElementById('metodePembayaran').value;
    let ongkir = subtotal >= 500000 ? 0 : 25000;
    if (metodePembayaran === 'cod') ongkir += 10000;
    const total = subtotal + ongkir;
    
    const order = {
        id: 'ORD' + Date.now(),
        tanggal: new Date().toLocaleString('id-ID'),
        nama: document.getElementById('namaPembeli').value,
        email: document.getElementById('emailPembeli').value,
        telepon: document.getElementById('teleponPembeli').value,
        alamat: document.getElementById('alamatPembeli').value,
        metodePembayaran: metodePembayaran,
        catatan: document.getElementById('catatanPesanan').value,
        items: [...cart],
        subtotal: subtotal,
        ongkir: ongkir,
        total: total,
        status: 'pending'
    };
    
    orders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartBadge();
    
    closeCheckoutModal();
    showNotification(`Pesanan berhasil! ID: ${order.id}`);
    
    // Show order details
    setTimeout(() => {
        openOrdersModal();
    }, 1000);
}

// Orders Modal
function openOrdersModal() {
    renderOrders();
    document.getElementById('modalPesanan').classList.add('active');
}

function closeOrdersModal() {
    document.getElementById('modalPesanan').classList.remove('active');
}

function renderOrders() {
    const body = document.getElementById('pesananBody');
    
    if (orders.length === 0) {
        body.innerHTML = '<div class="empty-orders">📋<br>Belum ada pesanan</div>';
        return;
    }
    
    body.innerHTML = orders.map(order => `
        <div class="order-item">
            <div class="order-header">
                <span class="order-id">${order.id}</span>
                <span class="order-status ${order.status}">${order.status === 'pending' ? 'Diproses' : 'Selesai'}</span>
            </div>
            <div class="order-info">📅 ${order.tanggal}</div>
            <div class="order-info">👤 ${order.nama}</div>
            <div class="order-info">💳 ${getPaymentMethodName(order.metodePembayaran)}</div>
            <div class="order-total">Total: Rp ${formatPrice(order.total)}</div>
            <button class="btn-detail" onclick="showOrderDetail('${order.id}')">Lihat Detail</button>
        </div>
    `).join('');
}

// Show Order Detail
function showOrderDetail(orderId) {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;
    
    const body = document.getElementById('detailPesananBody');
    
    body.innerHTML = `
        <div class="detail-section">
            <h4>Informasi Pesanan</h4>
            <div class="detail-row">
                <span>ID Pesanan:</span>
                <strong>${order.id}</strong>
            </div>
            <div class="detail-row">
                <span>Tanggal:</span>
                <strong>${order.tanggal}</strong>
            </div>
            <div class="detail-row">
                <span>Status:</span>
                <strong>${order.status === 'pending' ? 'Diproses' : 'Selesai'}</strong>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>Informasi Pembeli</h4>
            <div class="detail-row">
                <span>Nama:</span>
                <strong>${order.nama}</strong>
            </div>
            <div class="detail-row">
                <span>Email:</span>
                <strong>${order.email}</strong>
            </div>
            <div class="detail-row">
                <span>Telepon:</span>
                <strong>${order.telepon}</strong>
            </div>
            <div class="detail-row">
                <span>Alamat:</span>
                <strong>${order.alamat}</strong>
            </div>
        </div>
        
        <div class="detail-section">
            <h4>Produk</h4>
            <div class="order-products">
                ${order.items.map(item => `
                    <div class="order-product-item">
                        <div>
                            <strong>${item.name}</strong><br>
                            <small>${item.quantity} x Rp ${formatPrice(item.price)}</small>
                        </div>
                        <div><strong>Rp ${formatPrice(item.price * item.quantity)}</strong></div>
                    </div>
                `).join('')}
            </div>
        </div>
        
        <div class="detail-section">
            <h4>Pembayaran</h4>
            <div class="detail-row">
                <span>Metode:</span>
                <strong>${getPaymentMethodName(order.metodePembayaran)}</strong>
            </div>
            <div class="detail-row">
                <span>Subtotal:</span>
                <strong>Rp ${formatPrice(order.subtotal)}</strong>
            </div>
            <div class="detail-row">
                <span>Ongkir:</span>
                <strong>Rp ${formatPrice(order.ongkir)}</strong>
            </div>
            <div class="detail-row" style="font-size: 1.3rem; color: #1565c0; margin-top: 1rem; padding-top: 1rem; border-top: 2px solid #90caf9;">
                <span>Total:</span>
                <strong>Rp ${formatPrice(order.total)}</strong>
            </div>
        </div>
        
        ${order.catatan ? `
            <div class="detail-section">
                <h4>Catatan</h4>
                <p>${order.catatan}</p>
            </div>
        ` : ''}
    `;
    
    document.getElementById('modalDetailPesanan').classList.add('active');
}

function closeDetailOrderModal() {
    document.getElementById('modalDetailPesanan').classList.remove('active');
}

// Utility Functions
function formatPrice(price) {
    return price.toLocaleString('id-ID');
}

function getPaymentMethodName(method) {
    const methods = {
        'transfer': 'Transfer Bank',
        'ewallet': 'E-Wallet',
        'cod': 'Cash on Delivery',
        'kartu': 'Kartu Kredit/Debit'
    };
    return methods[method] || method;
}

function showNotification(message) {
    // Simple notification (you can enhance this with a modal or toast)
    alert(message);
}

// Optional: Auto-update order status (simulation)
function simulateOrderProcessing() {
    setInterval(() => {
        orders.forEach(order => {
            if (order.status === 'pending' && Math.random() > 0.7) {
                order.status = 'selesai';
            }
        });
        localStorage.setItem('orders', JSON.stringify(orders));
    }, 30000); // Check every 30 seconds
}

// Start simulation
simulateOrderProcessing();