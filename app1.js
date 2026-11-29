
// ==========================================
// DENARA COSMETICS - APP JAVASCRIPT
// TERHUBUNG DENGAN ADMIN DASHBOARD
// ==========================================

// ==========================================
// DATA PRODUK DEFAULT
// ==========================================

const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: "Gentle Facial Wash",
        category: "Facial Wash",
        price: 89000,
        image: "facialwash1.png",
        description: "Aloe Vera, Glycerin, Panthenol",
        aktif: true
    },
    {
        id: 2,
        name: "Hydrating Cream",
        category: "Moisturizer",
        price: 119000,
        image: "moisturizer1.png",
        description: "Ceramide, Hyaluronic Acid, Squalane",
        aktif: true
    },
    {
        id: 3,
        name: "Daily Sunscreen",
        category: "Sunscreen",
        price: 99000,
        image: "sunscreen1.png",
        description: "Niacinamide, Vitamin E, UV Filters",
        aktif: true
    },
    {
        id: 4,
        name: "Daily Facial Serum",
        category: "Serum",
        price: 129000,
        image: "serum1.png",
        description: "Niacinamide, Hyaluronic Acid, Panthenol",
        aktif: true
    }
];

// ==========================================
// PRODUK
// ==========================================

let PRODUCTS = loadProducts();

const renderedProductContainers = new Set();

function getDefaultProduct(product) {
    return DEFAULT_PRODUCTS.find(item =>
        String(item.id) === String(product.id)
    ) || DEFAULT_PRODUCTS.find(item =>
        item.name.toLowerCase() ===
        String(product.name || product.nama || "").toLowerCase()
    );
}

// ==========================================
// MEMBACA PRODUK DARI ADMIN
// ==========================================

function loadProducts() {
    try {
        const savedProducts = localStorage.getItem("denara_products");

        if (savedProducts === null) {
            return DEFAULT_PRODUCTS.map(product => ({ ...product }));
        }

        const products = JSON.parse(savedProducts);

        if (!Array.isArray(products)) {
            return DEFAULT_PRODUCTS.map(product => ({ ...product }));
        }

        return products.map(product => {
            const fallback = getDefaultProduct(product);

            const normalizedProduct = {
                id: product.id,
                name: product.name || product.nama || "",
                category: product.category || product.kategori || "",
                price: Number(product.price ?? product.harga ?? 0),

                // GAMBAR CADANGAN OTOMATIS
                image:
                    product.image ||
                    product.foto ||
                    fallback?.image ||
                    "",

                description:
                    product.description ||
                    product.deskripsi ||
                    "",

                stock: Number(product.stock ?? product.stok ?? 0),

                aktif: product.aktif !== undefined
                    ? product.aktif === true ||
                      product.aktif === "true" ||
                      product.aktif === 1
                    : product.active !== undefined
                        ? product.active === true ||
                          product.active === "true" ||
                          product.active === 1
                        : true
            };

            return normalizedProduct;
        }).filter(product =>
            product.id !== undefined && product.name
        );

    } catch (error) {
        console.error("Gagal membaca produk:", error);
        return DEFAULT_PRODUCTS.map(product => ({ ...product }));
    }
}

// ==========================================
// GAMBAR PRODUK
// ==========================================

function getProductImage(product) {
    const fallback = getDefaultProduct(product);

    return product.image || fallback?.image || "";
}

// ==========================================
// MEMPERBARUI PRODUK
// ==========================================

function refreshProducts() {
    PRODUCTS = loadProducts();

    renderedProductContainers.forEach(elementId => {
        renderProducts(elementId);
    });
}

window.addEventListener("storage", function(event) {
    if (event.key === "denara_products") {
        refreshProducts();
    }
});

window.addEventListener("denaraProductsUpdated", function() {
    refreshProducts();
});

// ==========================================
// FORMAT RUPIAH
// ==========================================

function formatRupiah(number) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0
    }).format(Number(number) || 0);
}

// ==========================================
// SISTEM KERANJANG
// ==========================================

function getCart() {
    try {
        return JSON.parse(localStorage.getItem("denaraCart")) || [];
    } catch (error) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem("denaraCart", JSON.stringify(cart));
    updateCartCount();
}

function updateCartCount() {
    const cartCount = document.getElementById("cartCount");

    if (!cartCount) return;

    const cart = getCart();

    const total = cart.reduce((sum, item) => {
        return sum + Number(item.quantity || 0);
    }, 0);

    cartCount.textContent = total;
}

function addToCart(productId) {
    refreshProducts();

    const product = PRODUCTS.find(
        item => String(item.id) === String(productId)
    );

    if (!product) {
        showToast("Produk tidak ditemukan!");
        return;
    }

    if (!product.aktif) {
        showToast("Produk sedang tidak tersedia!");
        return;
    }

    if (product.stock !== undefined && product.stock <= 0) {
        showToast("Stok produk sedang habis!");
        return;
    }

    const cart = getCart();

    const existingItem = cart.find(
        item => String(item.id) === String(product.id)
    );

    if (existingItem) {
        existingItem.quantity =
            Number(existingItem.quantity || 0) + 1;

        existingItem.name = product.name;
        existingItem.category = product.category;
        existingItem.price = product.price;
        existingItem.image = getProductImage(product);
        existingItem.description = product.description;

    } else {
        cart.push({
            ...product,
            image: getProductImage(product),
            quantity: 1
        });
    }

    saveCart(cart);
    showToast("Produk berhasil ditambahkan ke keranjang!");
}

// ==========================================
// NOTIFIKASI
// ==========================================

function showToast(message) {
    const toast = document.getElementById("toast");

    if (!toast) {
        alert(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(window.denaraToastTimer);

    window.denaraToastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// ==========================================
// MENAMPILKAN PRODUK
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function renderProducts(elementId, products = PRODUCTS) {
    const container = document.getElementById(elementId);

    if (!container) return;

    renderedProductContainers.add(elementId);

    const activeProducts = products.filter(
        product => product.aktif !== false
    );

    if (activeProducts.length === 0) {
        container.innerHTML = `
            <div class="empty-products">
                <p>Belum ada produk yang tersedia.</p>
            </div>
        `;
        return;
    }

    container.innerHTML = activeProducts.map(product => {
        const image = getProductImage(product);
        const fallback = getDefaultProduct(product);

        return `
            <div class="product-card">
                <div class="product-image">
                    <img
                        src="${escapeHTML(image)}"
                        alt="${escapeHTML(product.name)}"
                        onerror="
                            if (!this.dataset.fallbackTried) {
                                this.dataset.fallbackTried = 'true';
                                this.src = '${escapeHTML(fallback?.image || "")}';
                            } else {
                                this.style.display = 'none';
                            }
                        "
                    >
                </div>

                <div class="product-info">
                    <span class="product-category">
                        ${escapeHTML(product.category)}
                    </span>

                    <h3>${escapeHTML(product.name)}</h3>

                    <p>${escapeHTML(product.description)}</p>

                    <div class="product-bottom">
                        <strong>${formatRupiah(product.price)}</strong>

                        <button
                            class="add-cart"
                            type="button"
                            onclick="addToCart('${escapeHTML(product.id)}')">
                            Tambah
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// ==========================================
// DATA LOGIN
// ==========================================

function getLoginData() {
    try {
        return JSON.parse(localStorage.getItem("denaraLogin")) || null;
    } catch (error) {
        return null;
    }
}

// ==========================================
// MENU TITIK TIGA
// ==========================================

function setupOverflowMenu() {
    const button = document.getElementById("overflowButton");
    const menu = document.getElementById("overflowMenu");

    if (!button || !menu) return;

    button.addEventListener("click", function(event) {
        event.preventDefault();
        event.stopPropagation();

        const isOpen = menu.classList.toggle("show");

        button.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", function(event) {
        if (!event.target.closest(".overflow-wrapper")) {
            menu.classList.remove("show");
            button.setAttribute("aria-expanded", "false");
        }
    });

    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            menu.classList.remove("show");
            button.setAttribute("aria-expanded", "false");
        }
    });
}

// ==========================================
// LOGOUT DENGAN POPUP CUSTOM DENARA
// ==========================================

function setupLogout() {
    const logoutButtons = document.querySelectorAll(
        "#logoutButton, #logoutButton2"
    );

    if (!logoutButtons.length) return;

    // BUAT POPUP LOGOUT
    const modal = document.createElement("div");
    modal.id = "logoutModal";

    modal.innerHTML = `
        <div class="logout-overlay">
            <div class="logout-box" role="dialog" aria-modal="true"
                 aria-labelledby="logoutTitle">

                <div class="logout-icon">↪</div>

                <h2 id="logoutTitle">Keluar dari Akun?</h2>

                <p>
                    Apakah kamu yakin ingin keluar dari akun
                    Denara Cosmetics?
                </p>

                <div class="logout-actions">
                    <button type="button" class="logout-cancel">
                        Batal
                    </button>

                    <button type="button" class="logout-confirm">
                        Ya, Keluar
                    </button>
                </div>
            </div>
        </div>
    `;

    // DESAIN POPUP
    const style = document.createElement("style");

    style.textContent = `
        #logoutModal .logout-overlay {
            position: fixed;
            inset: 0;
            z-index: 99999;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 20px;
            background: rgba(25, 18, 13, 0.58);
            backdrop-filter: blur(5px);
        }

        #logoutModal .logout-box {
            box-sizing: border-box;
            width: 100%;
            max-width: 390px;
            padding: 34px 28px 28px;
            border: 1px solid #e6d6c5;
            border-radius: 20px;
            background: #f7f2eb;
            text-align: center;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.24);
            animation: denaraLogoutIn 0.25s ease-out;
        }

        #logoutModal .logout-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 62px;
            height: 62px;
            margin: 0 auto 18px;
            border-radius: 50%;
            background: #e9d9c7;
            color: #795b43;
            font-size: 30px;
        }

        #logoutModal .logout-box h2 {
            margin: 0 0 10px;
            color: #39271d;
            font-family: inherit;
            font-size: 22px;
            font-weight: 700;
        }

        #logoutModal .logout-box p {
            margin: 0 0 25px;
            color: #806d5d;
            font-size: 14px;
            line-height: 1.7;
        }

        #logoutModal .logout-actions {
            display: flex;
            gap: 12px;
        }

        #logoutModal .logout-actions button {
            flex: 1;
            min-height: 44px;
            padding: 11px 14px;
            border: 0;
            border-radius: 9px;
            font-family: inherit;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            transition: 0.2s ease;
        }

        #logoutModal .logout-cancel {
            background: #e9d9c7;
            color: #39271d;
        }

        #logoutModal .logout-confirm {
            background: #795b43;
            color: #fff;
        }

        #logoutModal .logout-actions button:hover {
            filter: brightness(0.94);
            transform: translateY(-1px);
        }

        @keyframes denaraLogoutIn {
            from {
                opacity: 0;
                transform: translateY(12px) scale(0.97);
            }

            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @media (max-width: 420px) {
            #logoutModal .logout-box {
                padding: 28px 20px 22px;
            }
        }
    `;

    document.head.appendChild(style);
    document.body.appendChild(modal);

    const overlay = modal.querySelector(".logout-overlay");
    const cancelButton = modal.querySelector(".logout-cancel");
    const confirmButton = modal.querySelector(".logout-confirm");

    // BUKA POPUP
    function openModal(event) {
        event.preventDefault();
        overlay.style.display = "flex";
    }

    // TUTUP POPUP
    function closeModal() {
        overlay.style.display = "none";
    }

    logoutButtons.forEach(button => {
        button.addEventListener("click", openModal);
    });

    cancelButton.addEventListener("click", closeModal);

    // KLIK AREA LUAR POPUP UNTUK MENUTUP
    overlay.addEventListener("click", function(event) {
        if (event.target === overlay) {
            closeModal();
        }
    });

    // TOMBOL ESC UNTUK MENUTUP
    document.addEventListener("keydown", function(event) {
        if (event.key === "Escape") {
            closeModal();
        }
    });

    // KONFIRMASI LOGOUT
    confirmButton.addEventListener("click", function() {
        localStorage.removeItem("denaraLogin");

        const dashboardLink =
            document.getElementById("dashboardUserLink");

        if (dashboardLink) {
            dashboardLink.remove();
        }

        // KEMBALI KE HALAMAN PENGUNJUNG
        window.location.href = "login1.html";
    });
}

// ==========================================
// JALANKAN SAAT HALAMAN DIBUKA
// ==========================================

document.addEventListener("DOMContentLoaded", function() {
    PRODUCTS = loadProducts();

    updateCartCount();
    setupOverflowMenu();
    setupLogout();
});
