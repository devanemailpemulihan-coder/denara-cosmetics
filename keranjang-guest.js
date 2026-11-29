
document.addEventListener("DOMContentLoaded", () => {

    const cartItems = document.getElementById("cartItems");
    const emptyCart = document.getElementById("emptyCart");
    const cartSummary = document.getElementById("cartSummary");

    const tableHeading = document.querySelector(".cart-table-heading");
    const continueShopping = document.querySelector(".continue-shopping");
    const checkoutBtn = document.getElementById("checkoutBtn");

    const loginModal = document.getElementById("loginModal");
    const modalLoginBtn = document.getElementById("modalLoginBtn");
    const modalCancelBtn = document.getElementById("modalCancelBtn");

    // MENGAMANKAN TEKS
    function safeText(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    // MENAMPILKAN KERANJANG
    function renderCart() {

        if (!cartItems) return;

        let cart = getCart();

        if (!Array.isArray(cart)) {
            cart = [];
        }

        cartItems.innerHTML = "";

        // KERANJANG KOSONG
        if (cart.length === 0) {

            if (emptyCart) emptyCart.style.display = "block";
            if (cartSummary) cartSummary.style.display = "none";
            if (tableHeading) tableHeading.style.display = "none";
            if (continueShopping) continueShopping.style.display = "none";

        } else {

            if (emptyCart) emptyCart.style.display = "none";
            if (cartSummary) cartSummary.style.display = "block";
            if (tableHeading) tableHeading.style.display = "grid";
            if (continueShopping) continueShopping.style.display = "inline-block";

            cart.forEach(item => {

                const quantity = Math.max(1, Number(item.quantity) || 1);
                const price = Math.max(0, Number(item.price) || 0);

                const div = document.createElement("div");
                div.className = "cart-item";

                div.innerHTML = `
                    <div class="cart-product-info">

                        <img
                            src="${safeText(item.image)}"
                            alt="${safeText(item.name)}"
                            onerror="this.style.display='none'"
                        >

                        <div>
                            <h3>${safeText(item.name)}</h3>
                            <p>${safeText(item.category)}</p>
                            <p>${formatRupiah(price)}</p>

                            <button
                                class="remove-btn"
                                type="button"
                                data-id="${Number(item.id)}"
                            >
                                Hapus
                            </button>
                        </div>

                    </div>

                    <div class="quantity-control">

                        <button
                            type="button"
                            data-action="minus"
                            data-id="${Number(item.id)}"
                            aria-label="Kurangi jumlah"
                        >−</button>

                        <span>${quantity}</span>

                        <button
                            type="button"
                            data-action="plus"
                            data-id="${Number(item.id)}"
                            aria-label="Tambah jumlah"
                        >+</button>

                    </div>

                    <div class="cart-subtotal">
                        ${formatRupiah(price * quantity)}
                    </div>
                `;

                cartItems.appendChild(div);

            });

            // HITUNG TOTAL PRODUK
            const totalQuantity = cart.reduce(
                (sum, item) => sum + (Number(item.quantity) || 0),
                0
            );

            // HITUNG SUBTOTAL
            const subtotal = cart.reduce(
                (sum, item) => {
                    return sum +
                        (Number(item.price) || 0) *
                        (Number(item.quantity) || 0);
                },
                0
            );

            const itemTotal = document.getElementById("itemTotal");
            const subtotalElement = document.getElementById("subtotal");
            const grandTotal = document.getElementById("grandTotal");

            if (itemTotal) {
                itemTotal.textContent = totalQuantity + " produk";
            }

            if (subtotalElement) {
                subtotalElement.textContent = formatRupiah(subtotal);
            }

            if (grandTotal) {
                grandTotal.textContent = formatRupiah(subtotal);
            }
        }

        updateCartCount();
    }

    // TOMBOL HAPUS, TAMBAH, DAN KURANGI
    if (cartItems) {

        cartItems.addEventListener("click", event => {

            const button = event.target.closest("button");

            if (!button) return;

            const id = Number(button.dataset.id);

            if (!Number.isFinite(id)) return;

            let cart = getCart();

            if (!Array.isArray(cart)) return;

            // HAPUS PRODUK
            if (button.classList.contains("remove-btn")) {

                cart = cart.filter(item => Number(item.id) !== id);

                showToast("Produk berhasil dihapus");

            }

            // TAMBAH JUMLAH
            else if (button.dataset.action === "plus") {

                const item = cart.find(item => Number(item.id) === id);

                if (item) {
                    item.quantity = (Number(item.quantity) || 0) + 1;
                }

            }

            // KURANGI JUMLAH
            else if (button.dataset.action === "minus") {

                const item = cart.find(item => Number(item.id) === id);

                if (item) {

                    item.quantity = (Number(item.quantity) || 0) - 1;

                    if (item.quantity <= 0) {
                        cart = cart.filter(item => Number(item.id) !== id);
                    }

                }
            }

            saveCart(cart);
            renderCart();

        });
    }

    // TOMBOL CHECKOUT
    if (checkoutBtn) {

        checkoutBtn.addEventListener("click", () => {

            const cart = getCart();

            if (!Array.isArray(cart) || cart.length === 0) {
                showToast("Keranjang masih kosong");
                return;
            }

            if (loginModal) {
                loginModal.classList.add("show");
            }

        });
    }

    // TOMBOL MASUK
    if (modalLoginBtn) {

        modalLoginBtn.addEventListener("click", () => {
            window.location.href = "login1.html";
        });

    }

    // TOMBOL BATAL
    if (modalCancelBtn) {

        modalCancelBtn.addEventListener("click", () => {
            loginModal.classList.remove("show");
        });

    }

    // KLIK AREA GELAP UNTUK MENUTUP POPUP
    if (loginModal) {

        loginModal.addEventListener("click", event => {

            if (event.target === loginModal) {
                loginModal.classList.remove("show");
            }

        });

    }

    // TAMPILKAN KERANJANG SAAT HALAMAN DIBUKA
    renderCart();

});
