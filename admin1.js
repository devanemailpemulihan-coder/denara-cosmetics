
/* =========================================================
   DENARA COSMETICS - ADMIN DASHBOARD
   Terhubung dengan data pesanan pelanggan:
   denaraOrders, denaraLastOrder, denaraNotifications
   ========================================================= */

const STATUS_LIST = [
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Diproses',
  'Dikirim',
  'Selesai'
];

const KATEGORI = ['Facial Wash', 'Moisturizer', 'Sunscreen', 'Serum'];

const DEFAULT_PROFILE = {
  nama: 'Admin DENARA',
  email: 'admin@denara.id',
  telepon: '',
  jabatan: 'Administrator',
  foto: ''
};

const PAGE_TITLES = {
  dashboard: ['Dasbor', 'Ringkasan performa toko hari ini.'],
  orders: ['Pesanan', 'Kelola pesanan asli dari pelanggan.'],
  products: ['Produk', 'Kelola daftar produk toko.']
};

const $ = (sel) => document.querySelector(sel);
const rupiah = (n) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const initialOf = (name) => (String(name || 'A').trim().charAt(0) || 'A').toUpperCase();

const esc = (str) => String(str ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const slug = (text) => String(text || '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');

function parseOrderDate(value) {
  if (!value) return new Date(0);
  const direct = new Date(value);
  if (!Number.isNaN(direct.getTime())) return direct;

  const match = String(value).match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:,\s*|\s+)?(\d{1,2})[.:](\d{2})(?:[.:](\d{2}))?/
  );

  if (match) {
    return new Date(
      Number(match[3]), Number(match[2]) - 1, Number(match[1]),
      Number(match[4]), Number(match[5]), Number(match[6] || 0)
    );
  }

  return new Date(0);
}

function formatTanggal(value) {
  const date = parseOrderDate(value);

  if (!date.getTime()) return esc(value || '-');

  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

function readImageFile(file, onLoad) {
  if (!file) return false;

  if (file.size > 300 * 1024) {
    showToast('Ukuran foto maksimal 300 KB');
    return false;
  }

  const reader = new FileReader();

  reader.onload = () => onLoad(reader.result);
  reader.readAsDataURL(file);

  return true;
}

function setAvatar(el, foto, name) {
  if (!el) return;

  el.innerHTML = foto
    ? `<img src="${esc(foto)}" alt="">`
    : esc(initialOf(name));
}

/* ================= PENYIMPANAN ================= */

// Membaca pesanan asli dari halaman pelanggan.
function loadOrders() {
  try {
    const parsed = JSON.parse(
      localStorage.getItem('denaraOrders') || '[]'
    );

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Data denaraOrders tidak valid:', error);
    return [];
  }
}

let orders = loadOrders();

function saveOrders() {
  localStorage.setItem('denaraOrders', JSON.stringify(orders));

  const last = getLastOrder();

  if (last) {
    const updated = orders.find(
      order => order.orderNumber === last.orderNumber
    );

    if (updated) {
      localStorage.setItem(
        'denaraLastOrder',
        JSON.stringify(updated)
      );
    }
  }
}

function getLastOrder() {
  try {
    return JSON.parse(
      localStorage.getItem('denaraLastOrder') || 'null'
    );
  } catch {
    return null;
  }
}

function refreshOrders() {
  orders = loadOrders();
  renderAll();
}

// Membuat notifikasi untuk halaman pelanggan.
function addCustomerNotification(order, status, message) {
  let notifications = [];

  try {
    notifications = JSON.parse(
      localStorage.getItem('denaraNotifications') || '[]'
    );

    if (!Array.isArray(notifications)) {
      notifications = [];
    }
  } catch {
    notifications = [];
  }

  notifications.unshift({
    id: `${order.orderNumber || 'DNR'}-${Date.now()}`,
    orderNumber: order.orderNumber || '',
    status,
    message,
    read: false,
    date: new Date().toLocaleString('id-ID')
  });

  localStorage.setItem(
    'denaraNotifications',
    JSON.stringify(notifications)
  );
}

// Produk asli Denara, bukan produk contoh.
function loadProducts() {
  const saved = localStorage.getItem('denara_products');

  if (saved) {
    try {
      const data = JSON.parse(saved);

      if (Array.isArray(data)) {
        return data;
      }
    } catch (error) {
      console.error('Data produk tidak valid:', error);
    }
  }

  return [
    {
      id: 1,
      nama: 'Gentle Facial Wash',
      kategori: 'Facial Wash',
      harga: 89000,
      stok: 0,
      deskripsi: 'Aloe Vera, Glycerin, Panthenol',
      foto: 'facialwash1.png',
      aktif: true
    },
    {
      id: 2,
      nama: 'Hydrating Cream',
      kategori: 'Moisturizer',
      harga: 119000,
      stok: 0,
      deskripsi: 'Ceramide, Hyaluronic Acid, Squalane',
      foto: 'moisturizer1.png',
      aktif: true
    },
    {
      id: 3,
      nama: 'Daily Sunscreen',
      kategori: 'Sunscreen',
      harga: 99000,
      stok: 0,
      deskripsi: 'Niacinamide, Vitamin E, UV Filters',
      foto: 'sunscreen1.png',
      aktif: true
    },
    {
      id: 4,
      nama: 'Daily Facial Serum',
      kategori: 'Serum',
      harga: 129000,
      stok: 0,
      deskripsi: 'Niacinamide, Hyaluronic Acid, Panthenol',
      foto: 'serum1.png',
      aktif: true
    }
  ];
}

let products = loadProducts();

let profile = loadProfile();

function saveProducts() {
  localStorage.setItem(
    'denara_products',
    JSON.stringify(products)
  );
}

function loadProfile() {
  try {
    return {
      ...DEFAULT_PROFILE,
      ...JSON.parse(
        localStorage.getItem('denara_profile') || '{}'
      )
    };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

function saveProfile() {
  localStorage.setItem(
    'denara_profile',
    JSON.stringify(profile)
  );
}

/* ================= DATA PESANAN ================= */

function orderId(order) {
  return order.orderNumber || order.id || '-';
}

function customerName(order) {
  return order.recipient || order.customer || 'Pelanggan';
}

function orderItems(order) {
  return Array.isArray(order.items) ? order.items : [];
}

function itemSummary(order) {
  const items = orderItems(order);

  if (items.length) {
    return items.map(item =>
      `${item.name || item.nama || 'Produk'} ×${Number(
        item.quantity || item.qty || 1
      )}`
    ).join(', ');
  }

  return order.product || '-';
}

function orderTotal(order) {
  if (order.total !== undefined) {
    return Number(order.total || 0);
  }

  return orderItems(order).reduce((sum, item) =>
    sum +
    Number(item.price || 0) *
    Number(item.quantity || item.qty || 1), 0
  ) + Number(order.shippingPrice || 0);
}

function orderDate(order) {
  return order.date || order.tanggal || '';
}

function orderStatus(order) {
  return order.status || 'Menunggu Pembayaran';
}

/* ================= DASHBOARD ================= */

function renderStats() {
  const total = orders.length;

  const pendapatan = orders.reduce(
    (sum, order) => sum + orderTotal(order),
    0
  );

  const selesai = orders.filter(
    order => orderStatus(order) === 'Selesai'
  ).length;

  const proses = orders.filter(order =>
    [
      'Menunggu Pembayaran',
      'Menunggu Verifikasi',
      'Diproses'
    ].includes(orderStatus(order))
  ).length;

  if ($('#statTotal')) {
    $('#statTotal').textContent = total;
  }

  if ($('#statPendapatan')) {
    $('#statPendapatan').textContent = rupiah(pendapatan);
  }

  if ($('#statSelesai')) {
    $('#statSelesai').textContent = selesai;
  }

  if ($('#statProses')) {
    $('#statProses').textContent = proses;
  }
}

function renderChart() {
  const chart = $('#chart');

  if (!chart) return;

  const days = [];
  const today = new Date();

  today.setHours(0, 0, 0, 0);

  for (let i = 6; i >= 0; i--) {
    const day = new Date(today);

    day.setDate(today.getDate() - i);

    const total = orders
      .filter(order => {
        const date = parseOrderDate(orderDate(order));

        date.setHours(0, 0, 0, 0);

        return date.getTime() === day.getTime();
      })
      .reduce(
        (sum, order) => sum + orderTotal(order),
        0
      );

    days.push({
      label: day.toLocaleDateString('id-ID', {
        weekday: 'short'
      }),
      total
    });
  }

  const max = Math.max(
    ...days.map(day => day.total),
    1
  );

  chart.innerHTML = days.map(day => `
    <div class="bar-col">
      <span class="bar-value">
        ${day.total ? rupiah(day.total) : ''}
      </span>

      <div class="bar-track">
        <div
          class="bar"
          style="height:${Math.round(day.total / max * 100)}%"
          title="${rupiah(day.total)}">
        </div>
      </div>

      <span class="bar-label">
        ${esc(day.label)}
      </span>
    </div>
  `).join('');
}

function renderRecent() {
  const body = $('#recentBody');

  if (!body) return;

  const latest = [...orders]
    .sort((a, b) =>
      parseOrderDate(orderDate(b)) -
      parseOrderDate(orderDate(a))
    )
    .slice(0, 5);

  body.innerHTML = latest.length
    ? latest.map(order => `
      <tr>
        <td>${esc(orderId(order))}</td>
        <td>${esc(customerName(order))}</td>
        <td>${esc(itemSummary(order))}</td>
        <td>${formatTanggal(orderDate(order))}</td>
        <td>${rupiah(orderTotal(order))}</td>
        <td>
          <span class="badge s-${slug(orderStatus(order))}">
            ${esc(orderStatus(order))}
          </span>
        </td>
      </tr>
    `).join('')
    : `
      <tr>
        <td colspan="6" class="empty">
          Belum ada pesanan pelanggan.
        </td>
      </tr>
    `;
}

/* ================= KELOLA PESANAN ================= */

let sortMode = 'date-desc';

function getFilteredOrders() {
  const q = $('#searchInput')?.value.trim().toLowerCase() || '';
  const status = $('#statusFilter')?.value || 'all';

  const list = orders.filter(order => {
    const searchable = [
      orderId(order),
      customerName(order),
      itemSummary(order),
      order.phone,
      order.address,
      order.city,
      order.province
    ].join(' ').toLowerCase();

    return (!q || searchable.includes(q)) &&
      (status === 'all' || orderStatus(order) === status);
  });

  list.sort((a, b) => {
    if (sortMode === 'date-asc') {
      return parseOrderDate(orderDate(a)) -
        parseOrderDate(orderDate(b));
    }

    if (sortMode === 'total-desc') {
      return orderTotal(b) - orderTotal(a);
    }

    if (sortMode === 'total-asc') {
      return orderTotal(a) - orderTotal(b);
    }

    return parseOrderDate(orderDate(b)) -
      parseOrderDate(orderDate(a));
  });

  return list;
}

function renderOrders() {
  const body = $('#ordersBody');
  if (!body) return;

  const list = getFilteredOrders();

  body.innerHTML = list.length
    ? list.map(order => {
      const id = orderId(order);

      return `
        <tr>
          <td>${esc(id)}</td>
          <td>${esc(customerName(order))}</td>
          <td>${esc(itemSummary(order))}</td>
          <td>${formatTanggal(orderDate(order))}</td>
          <td>${rupiah(orderTotal(order))}</td>

          <td>
            <select
              class="status-select s-${slug(orderStatus(order))}"
              data-order="${esc(id)}">

              ${STATUS_LIST.map(status => `
                <option
                  value="${esc(status)}"
                  ${status === orderStatus(order) ? 'selected' : ''}>
                  ${esc(status)}
                </option>
              `).join('')}

            </select>

            <button
              class="btn-small"
              type="button"
              data-detail="${esc(id)}">
              Detail
            </button>
          </td>
        </tr>
      `;
    }).join('')
    : `
      <tr>
        <td colspan="6" class="empty">
          Belum ada pesanan yang cocok.
        </td>
      </tr>
    `;

  if ($('#orderCount')) {
    $('#orderCount').textContent =
      `Menampilkan ${list.length} dari ${orders.length} pesanan`;
  }

  if ($('#sortIcon')) {
    $('#sortIcon').textContent =
      sortMode === 'date-asc' ? '↑' : '↓';
  }

  if ($('#sortSelect')) {
    $('#sortSelect').value = sortMode;
  }
}

function changeOrderStatus(id, status) {
  const order = orders.find(
    item => orderId(item) === id
  );

  if (!order || !STATUS_LIST.includes(status)) return;

  const oldStatus = orderStatus(order);

  if (oldStatus === status) return;

  const payment = String(order.payment || '').toLowerCase();

  const isNonCOD = payment !== 'cod';

  const isPaidOrVerified = [
    'Terverifikasi',
    'Lunas'
  ].includes(order.paymentStatus);

  // Pesanan transfer/QRIS harus diverifikasi sebelum diproses.
  if (
    isNonCOD &&
    ['Diproses', 'Dikirim', 'Selesai'].includes(status) &&
    !isPaidOrVerified &&
    oldStatus !== 'Menunggu Verifikasi'
  ) {
    showToast(
      'Periksa dan verifikasi pembayaran terlebih dahulu.'
    );

    renderOrders();
    return;
  }

  order.status = status;

  if (
    isNonCOD &&
    oldStatus === 'Menunggu Verifikasi' &&
    ['Diproses', 'Dikirim', 'Selesai'].includes(status)
  ) {
    order.paymentStatus = 'Terverifikasi';
  }

  saveOrders();

  addCustomerNotification(
    order,
    status,
    `Status pesanan ${orderId(order)} diperbarui menjadi ${status}.`
  );

  renderAll();

  showToast(`Status ${id} diubah menjadi ${status}`);
}

/* ================= DETAIL PESANAN ================= */

function showOrderDetail(id) {
  const order = orders.find(
    item => orderId(item) === id
  );

  if (!order) return;

  const itemsHtml = orderItems(order).length
    ? orderItems(order).map(item => `
        <li>
          ${esc(item.name || item.nama || 'Produk')}
          × ${Number(item.quantity || item.qty || 1)}
          — ${rupiah(
            Number(item.price || 0) *
            Number(item.quantity || item.qty || 1)
          )}
        </li>
      `).join('')
    : `<li>${esc(order.product || 'Detail produk tidak tersedia')}</li>`;

  const proofHtml =
    order.proofImage &&
    String(order.proofImage).startsWith('data:image/')
      ? `
        <p><strong>Bukti pembayaran:</strong></p>
        <img
          src="${order.proofImage}"
          alt="Bukti pembayaran"
          style="max-width:100%;max-height:260px;border-radius:12px">
      `
      : `
        <p>
          <strong>Bukti pembayaran:</strong>
          Belum diunggah
        </p>
      `;

  let modal = $('#orderDetailModal');

  if (!modal) {
    modal = document.createElement('div');

    modal.id = 'orderDetailModal';
    modal.className = 'modal-overlay';

    modal.innerHTML = `
      <div
        class="modal"
        style="
          max-width:650px;
          width:92%;
          max-height:85vh;
          overflow:auto;
          padding:24px
        ">

        <button
          type="button"
          id="closeOrderDetail"
          class="btn-small"
          style="float:right">
          Tutup
        </button>

        <h2>Detail Pesanan</h2>

        <div id="orderDetailContent"></div>
      </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', event => {
      if (event.target === modal) {
        modal.hidden = true;
      }
    });

    modal.querySelector('#closeOrderDetail')
      .addEventListener('click', () => {
        modal.hidden = true;
      });
  }

  $('#orderDetailContent').innerHTML = `
    <p>
      <strong>Nomor pesanan:</strong>
      ${esc(orderId(order))}
    </p>

    <p>
      <strong>Tanggal:</strong>
      ${formatTanggal(orderDate(order))}
    </p>

    <p>
      <strong>Status:</strong>
      ${esc(orderStatus(order))}
    </p>

    <hr>

    <h3>Produk</h3>
    <ul>${itemsHtml}</ul>

    <hr>

    <h3>Data penerima</h3>

    <p><strong>Nama:</strong> ${esc(order.recipient || '-')}</p>
    <p><strong>Telepon:</strong> ${esc(order.phone || '-')}</p>
    <p><strong>Alamat:</strong> ${esc(order.address || '-')}</p>
    <p><strong>Kelurahan/Desa:</strong> ${esc(order.village || '-')}</p>
    <p><strong>Kecamatan:</strong> ${esc(order.district || '-')}</p>
    <p><strong>Kota:</strong> ${esc(order.city || '-')}</p>
    <p><strong>Provinsi:</strong> ${esc(order.province || '-')}</p>
    <p><strong>Catatan:</strong> ${esc(order.note || '-')}</p>

    <hr>

    <h3>Pengiriman dan pembayaran</h3>

    <p><strong>Kurir:</strong> ${esc(order.shippingName || '-')}</p>
    <p><strong>Metode pembayaran:</strong> ${esc(order.payment || '-')}</p>
    <p><strong>Status pembayaran:</strong> ${esc(order.paymentStatus || '-')}</p>
    <p><strong>Nama bank/QRIS:</strong> ${esc(order.bankName || '-')}</p>
    <p><strong>Subtotal:</strong> ${rupiah(order.subtotal || 0)}</p>
    <p><strong>Ongkir:</strong> ${rupiah(order.shippingPrice || 0)}</p>

    <p>
      <strong>Total:</strong>
      <strong>${rupiah(orderTotal(order))}</strong>
    </p>

    ${proofHtml}
  `;

  modal.hidden = false;
}

/* ================= PRODUK ================= */

let productEditId = null;
let productPendingFoto = null;

function stockLabel(stok) {
  if (Number(stok) === 0) {
    return '<span class="stock-note stock-habis">Habis</span>';
  }

  if (Number(stok) <= 5) {
    return '<span class="stock-note stock-menipis">Menipis</span>';
  }

  return '';
}

function productThumb(product) {
  return product.foto
    ? `<div class="thumb"><img src="${esc(product.foto)}" alt=""></div>`
    : `<div class="thumb">${esc(initialOf(product.nama))}</div>`;
}

function renderProducts() {
  const body = $('#productsBody');

  if (!body) return;

  const q = $('#productSearch')?.value.trim().toLowerCase() || '';
  const cat = $('#categoryFilter')?.value || 'all';
  const st = $('#productStatusFilter')?.value || 'all';

  const list = products.filter(product =>
    (cat === 'all' || product.kategori === cat) &&
    (st === 'all' || (
      st === 'aktif'
        ? product.aktif
        : !product.aktif
    )) &&
    (!q || String(product.nama).toLowerCase().includes(q))
  );

  body.innerHTML = list.length
    ? list.map(product => `
      <tr>
        <td>
          <div class="product-cell">
            ${productThumb(product)}

            <div>
              <strong>${esc(product.nama)}</strong>
              <small>${esc(product.id)}</small>
            </div>
          </div>
        </td>

        <td>${esc(product.kategori)}</td>
        <td>${rupiah(product.harga)}</td>

        <td>
          ${Number(product.stok || 0)}
          ${stockLabel(product.stok)}
        </td>

        <td>
          <label class="switch">
            <input
              type="checkbox"
              data-toggle="${esc(product.id)}"
              ${product.aktif ? 'checked' : ''}>

            <span class="slider"></span>
          </label>
        </td>

        <td>
          <div class="actions">
            <button
              class="btn-small"
              data-action="edit"
              data-id="${esc(product.id)}">
              Ubah
            </button>

            <button
              class="btn-small danger"
              data-action="hapus"
              data-id="${esc(product.id)}">
              Hapus
            </button>
          </div>
        </td>
      </tr>
    `).join('')
    : `
      <tr>
        <td colspan="6" class="empty">
          Belum ada produk yang cocok.
        </td>
      </tr>
    `;

  const active = products.filter(
    product => product.aktif
  ).length;

  if ($('#productCount')) {
    $('#productCount').textContent =
      `${products.length} produk · ${active} aktif`;
  }
}

function getCurrentProductFoto() {
  if (productPendingFoto !== null) {
    return productPendingFoto;
  }

  if (!productEditId) return '';

  return products.find(
    product => String(product.id) === String(productEditId)
  )?.foto || '';
}

function updateProductPreview() {
  const preview = $('#prPreview');

  if (!preview) return;

  const foto = getCurrentProductFoto();

  preview.innerHTML = foto
    ? `<img src="${esc(foto)}" alt="">`
    : esc(initialOf($('#prNama')?.value));
}

function openProductModal(id = null) {
  productEditId = id;
  productPendingFoto = null;

  const product = id
    ? products.find(item => String(item.id) === String(id))
    : null;

  $('#prTitle').textContent = product
    ? 'Ubah Produk'
    : 'Tambah Produk';

  $('#prNama').value = product?.nama || '';
  $('#prKategori').value = product?.kategori || KATEGORI[0];
  $('#prHarga').value = product?.harga ?? '';
  $('#prStok').value = product?.stok ?? 0;
  $('#prDeskripsi').value = product?.deskripsi || '';
  $('#prAktif').checked = product ? !!product.aktif : true;
  $('#prFoto').value = '';

  updateProductPreview();

  $('#productModal').hidden = false;
  $('#prNama').focus();
}

function closeProductModal() {
  if ($('#productModal')) {
    $('#productModal').hidden = true;
  }

  productEditId = null;
  productPendingFoto = null;
}

function saveProductForm(event) {
  event.preventDefault();

  const nama = $('#prNama').value.trim();
  const harga = Number($('#prHarga').value);
  const stok = Number($('#prStok').value);

  if (!nama) {
    return showToast('Nama produk wajib diisi');
  }

  if (
    !Number.isFinite(harga) ||
    harga < 0 ||
    !Number.isFinite(stok) ||
    stok < 0
  ) {
    return showToast('Harga dan stok tidak boleh negatif');
  }

  const data = {
    nama,
    kategori: $('#prKategori').value,
    harga,
    stok: Math.floor(stok),
    deskripsi: $('#prDeskripsi').value.trim(),
    foto: getCurrentProductFoto(),
    aktif: $('#prAktif').checked
  };

  if (productEditId !== null) {
    const product = products.find(
      item => String(item.id) === String(productEditId)
    );

    if (product) {
      Object.assign(product, data);
    }

    showToast('Produk berhasil diperbarui');
  } else {
    products.push({
      id: 'PRD-' + Date.now(),
      ...data
    });

    showToast('Produk berhasil ditambahkan');
  }

  saveProducts();
  closeProductModal();
  renderProducts();
}

function deleteProduct(id) {
  const product = products.find(
    item => String(item.id) === String(id)
  );

  if (!product) return;

  if (!confirm(`Hapus produk "${product.nama}"?`)) {
    return;
  }

  products = products.filter(
    item => String(item.id) !== String(id)
  );

  saveProducts();
  renderProducts();

  showToast('Produk dihapus');
}

function toggleProduct(id, active) {
  const product = products.find(
    item => String(item.id) === String(id)
  );

  if (!product) return;

  product.aktif = active;

  saveProducts();

  renderProducts();

  showToast(
    active
      ? 'Produk diaktifkan'
      : 'Produk dinonaktifkan'
  );
}

/* ================= PROFIL ADMIN ================= */

let pendingFoto = null;

function renderProfile() {
  setAvatar(
    $('#headerAvatar'),
    profile.foto,
    profile.nama
  );

  setAvatar(
    $('#sideAvatar'),
    profile.foto,
    profile.nama
  );

  if ($('#sideName')) {
    $('#sideName').textContent = profile.nama;
  }

  if ($('#sideRole')) {
    $('#sideRole').textContent = profile.jabatan;
  }
}

function openProfileModal() {
  pendingFoto = null;

  $('#pNama').value = profile.nama;
  $('#pEmail').value = profile.email;
  $('#pTelepon').value = profile.telepon;
  $('#pJabatan').value = profile.jabatan;
  $('#fotoInput').value = '';

  updateAvatarPreview();

  $('#profileModal').hidden = false;
  $('#pNama').focus();
}

function closeProfileModal() {
  if ($('#profileModal')) {
    $('#profileModal').hidden = true;
  }

  pendingFoto = null;
}

function updateAvatarPreview() {
  const foto = pendingFoto !== null
    ? pendingFoto
    : profile.foto;

  setAvatar(
    $('#avatarPreview'),
    foto,
    $('#pNama')?.value || profile.nama
  );
}

function saveProfileForm(event) {
  event.preventDefault();

  profile = {
    ...profile,
    nama: $('#pNama').value.trim() || profile.nama,
    email: $('#pEmail').value.trim(),
    telepon: $('#pTelepon').value.trim(),
    jabatan: $('#pJabatan').value.trim(),
    foto: pendingFoto !== null
      ? pendingFoto
      : profile.foto
  };

  saveProfile();
  renderProfile();
  closeProfileModal();

  showToast('Profil berhasil diperbarui');
}

/* ================= NAVIGASI & RENDER ================= */

let activeSection = 'dashboard';

function showSection(name) {
  if (!PAGE_TITLES[name]) {
    name = 'dashboard';
  }

  activeSection = name;

  document.querySelectorAll('.section').forEach(section => {
    section.classList.toggle(
      'active',
      section.id === name
    );
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle(
      'active',
      link.dataset.section === name
    );
  });

  if ($('#pageTitle')) {
    $('#pageTitle').textContent = PAGE_TITLES[name][0];
  }

  if ($('#pageSubtitle')) {
    $('#pageSubtitle').textContent = PAGE_TITLES[name][1];
  }
}

function renderAll() {
  renderStats();
  renderChart();
  renderRecent();
  renderOrders();
  renderProducts();
  renderProfile();
}

/* ================= POPUP KONFIRMASI LOGOUT ================= */

function showLogoutConfirmation() {
  if ($('#logoutConfirm')) return;

  const overlay = document.createElement('div');
  overlay.id = 'logoutConfirm';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-labelledby', 'logoutTitle');

  overlay.style.cssText = `
    position: fixed;
    inset: 0;
    z-index: 99999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(30, 21, 15, 0.58);
    backdrop-filter: blur(4px);
  `;

  overlay.innerHTML = `
    <div style="
      width: 100%;
      max-width: 390px;
      padding: 30px 26px 24px;
      border-radius: 20px;
      background: #f7f2eb;
      color: #39271d;
      text-align: center;
      box-shadow: 0 20px 60px rgba(0,0,0,.22);
      font-family: Inter, Arial, sans-serif;
    ">
      <div style="
        width: 58px;
        height: 58px;
        margin: 0 auto 17px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #e9d9c7;
        color: #795b43;
        font-size: 27px;
      ">↪</div>

      <span style="
        display: block;
        margin-bottom: 8px;
        color: #a88970;
        font-size: 10px;
        font-weight: 700;
        letter-spacing: 2px;
      ">DENARA COSMETICS</span>

      <h2 id="logoutTitle" style="
        margin: 0 0 10px;
        font-size: 27px;
        color: #39271d;
      ">Keluar dari Dashboard?</h2>

      <p style="
        margin: 0 auto 25px;
        max-width: 290px;
        color: #806d5d;
        font-size: 13px;
        line-height: 1.7;
      ">
        Apakah kamu yakin ingin mengakhiri sesi admin saat ini?
      </p>

      <div style="display:flex;gap:10px;justify-content:center;">
        <button id="cancelAdminLogout" type="button" style="
          flex:1;min-height:43px;border:1px solid #cdbba8;
          border-radius:10px;background:transparent;color:#795b43;
          font-size:13px;font-weight:600;cursor:pointer;
        ">Batal</button>

        <button id="confirmAdminLogout" type="button" style="
          flex:1;min-height:43px;border:0;border-radius:10px;
          background:#795b43;color:#fffaf5;font-size:13px;
          font-weight:600;cursor:pointer;
        ">Ya, Keluar</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);

  const previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';

  function closePopup() {
    overlay.remove();
    document.body.style.overflow = previousOverflow;
    document.removeEventListener('keydown', handleEscape);
  }

  function handleEscape(event) {
    if (event.key === 'Escape') {
      closePopup();
    }
  }

  $('#cancelAdminLogout')?.addEventListener('click', closePopup);

  overlay.addEventListener('click', event => {
    if (event.target === overlay) {
      closePopup();
    }
  });

  $('#confirmAdminLogout')?.addEventListener('click', () => {
    window.location.href = 'loginadmin1.html';
  });

  document.addEventListener('keydown', handleEscape);
  $('#cancelAdminLogout')?.focus();
}

/* ================= EVENT LISTENER ================= */

function bindEvents() {

  // Konfirmasi sebelum admin keluar.
  $('#logoutBtn')?.addEventListener('click', showLogoutConfirmation);

  // Navigasi sidebar.
  document.querySelectorAll('.nav-link[data-section]').forEach(link => {
    link.addEventListener('click', event => {
      event.preventDefault();
      showSection(link.dataset.section);
    });
  });

  document.querySelectorAll('[data-goto]').forEach(button => {
    button.addEventListener('click', () => {
      showSection(button.dataset.goto);
    });
  });

  // Pencarian, filter, dan sortir pesanan.
  $('#searchInput')?.addEventListener('input', renderOrders);

  $('#statusFilter')?.addEventListener('change', renderOrders);

  $('#sortSelect')?.addEventListener('change', event => {
    sortMode = event.target.value;
    renderOrders();
  });

  $('#thTanggal')?.addEventListener('click', () => {
    sortMode = sortMode === 'date-desc'
      ? 'date-asc'
      : 'date-desc';

    renderOrders();
  });

  // Mengubah status pesanan.
  $('#ordersBody')?.addEventListener('change', event => {
    if (event.target.matches('select[data-order]')) {
      changeOrderStatus(
        event.target.dataset.order,
        event.target.value
      );
    }
  });

  // Membuka detail pesanan.
  $('#ordersBody')?.addEventListener('click', event => {
    const button = event.target.closest('[data-detail]');

    if (button) {
      showOrderDetail(button.dataset.detail);
    }
  });

  // Produk.
  $('#addProductBtn')?.addEventListener('click', () => {
    openProductModal();
  });

  $('#productSearch')?.addEventListener('input', renderProducts);
  $('#categoryFilter')?.addEventListener('change', renderProducts);
  $('#productStatusFilter')?.addEventListener('change', renderProducts);

  $('#productsBody')?.addEventListener('click', event => {
    const button = event.target.closest('[data-action]');

    if (!button) return;

    if (button.dataset.action === 'edit') {
      openProductModal(button.dataset.id);
    }

    if (button.dataset.action === 'hapus') {
      deleteProduct(button.dataset.id);
    }
  });

  $('#productsBody')?.addEventListener('change', event => {
    if (event.target.matches('input[data-toggle]')) {
      toggleProduct(
        event.target.dataset.toggle,
        event.target.checked
      );
    }
  });

  $('#productForm')?.addEventListener(
    'submit',
    saveProductForm
  );

  $('#closeProductModal')?.addEventListener(
    'click',
    closeProductModal
  );

  $('#batalProduk')?.addEventListener(
    'click',
    closeProductModal
  );

  $('#prNama')?.addEventListener(
    'input',
    updateProductPreview
  );

  $('#prFoto')?.addEventListener('change', event => {
    const file = event.target.files[0];

    if (!file) return;

    readImageFile(file, data => {
      productPendingFoto = data;
      updateProductPreview();
    });
  });

  $('#prFotoHapus')?.addEventListener('click', () => {
    productPendingFoto = '';
    $('#prFoto').value = '';
    updateProductPreview();
  });

  // Profil admin.
  $('#profileBtn')?.addEventListener(
    'click',
    openProfileModal
  );

  $('#closeModal')?.addEventListener(
    'click',
    closeProfileModal
  );

  $('#batalProfil')?.addEventListener(
    'click',
    closeProfileModal
  );

  $('#profileForm')?.addEventListener(
    'submit',
    saveProfileForm
  );

  $('#pNama')?.addEventListener(
    'input',
    updateAvatarPreview
  );

  $('#fotoInput')?.addEventListener('change', event => {
    const file = event.target.files[0];

    if (!file) return;

    readImageFile(file, data => {
      pendingFoto = data;
      updateAvatarPreview();
    });
  });

  $('#hapusFoto')?.addEventListener('click', () => {
    pendingFoto = '';
    $('#fotoInput').value = '';
    updateAvatarPreview();
  });

  // Menutup modal.
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', event => {
      if (event.target === overlay) {
        overlay.hidden = true;
      }
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      closeProfileModal();
      closeProductModal();

      const detail = $('#orderDetailModal');

      if (detail) {
        detail.hidden = true;
      }
    }
  });

  // Sinkronisasi jika data berubah dari tab lain.
  window.addEventListener('storage', event => {
    if (
      [
        'denaraOrders',
        'denaraLastOrder',
        'denaraNotifications'
      ].includes(event.key)
    ) {
      refreshOrders();
    }

    if (event.key === 'denara_products') {
      products = loadProducts();
      renderProducts();
    }
  });
}

/* ================= INISIALISASI ================= */

document.addEventListener('DOMContentLoaded', () => {
  bindEvents();

  showSection(
    location.hash.replace('#', '') || 'dashboard'
  );

  renderAll();

  // Memperbarui data secara berkala.
  setInterval(() => {
    const fresh = loadOrders();

    if (JSON.stringify(fresh) !== JSON.stringify(orders)) {
      orders = fresh;
      renderAll();
    }
  }, 1200);
});
