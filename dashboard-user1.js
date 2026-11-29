
document.addEventListener("DOMContentLoaded", () => {

    const userName = document.getElementById("userName");
    const totalOrders = document.getElementById("totalOrders");
    const activeOrders = document.getElementById("activeOrders");
    const completedOrders = document.getElementById("completedOrders");
    const recentOrders = document.getElementById("recentOrders");
    const cartCount = document.getElementById("cartCount");

    function readStorage(key, fallback) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return data ?? fallback;
        } catch (error) {
            return fallback;
        }
    }

    function rupiah(number) {
        return "Rp" + Number(number || 0).toLocaleString("id-ID");
    }

    function safeText(value) {
        return String(value ?? "-").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function loadProfile() {
        const profile = readStorage("denaraProfile", {});
        const login = readStorage("denaraLogin", null);

        const name =
            profile.name ||
            profile.nama ||
            profile.fullName ||
            profile.namaLengkap ||
            (login && typeof login === "object"
                ? login.name || login.nama || login.username
                : null) ||
            "Pelanggan";

        userName.textContent = name;
    }

    function loadCart() {
        const cart = readStorage("denaraCart", []);

        const count = Array.isArray(cart)
            ? cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0)
            : 0;

        cartCount.textContent = count;
    }

    function loadOrders() {
        let orders = readStorage("denaraOrders", []);

        if (!Array.isArray(orders)) {
            orders = [];
        }

        const lastOrder = readStorage("denaraLastOrder", null);

        if (
            lastOrder &&
            lastOrder.orderNumber &&
            !orders.some(item => item.orderNumber === lastOrder.orderNumber)
        ) {
            orders.unshift(lastOrder);
        }

        const completed = orders.filter(
            order => order.status === "Selesai"
        ).length;

        const active = orders.filter(
            order => !["Selesai", "Dibatalkan"].includes(order.status)
        ).length;

        totalOrders.textContent = orders.length;
        activeOrders.textContent = active;
        completedOrders.textContent = completed;

        renderRecentOrders(orders);
    }

    function renderRecentOrders(orders) {
        if (orders.length === 0) {
            recentOrders.innerHTML = `
                <div class="empty-state">
                    <h3>Belum Ada Pesanan</h3>
                    <p>Pesanan kamu akan muncul di sini.</p>
                    <a href="kategori1.html">Jelajahi Produk</a>
                </div>
            `;
            return;
        }

        const latestOrders = [...orders]
            .sort((a, b) => {
                return new Date(b.date || 0) - new Date(a.date || 0);
            })
            .slice(0, 3);

        recentOrders.innerHTML = latestOrders.map(order => `
            <div class="order-item">
                <div>
                    <h3>${safeText(order.orderNumber)}</h3>
                    <p>${safeText(order.date || "Tanggal tidak tersedia")}</p>
                    <p>${safeText(order.payment || "-")}</p>
                </div>

                <div class="order-right">
                    <div class="order-total">
                        ${rupiah(order.total)}
                    </div>
                    <span class="order-status">
                        ${safeText(order.status || "Menunggu Pembayaran")}
                    </span>
                </div>
            </div>
        `).join("");
    }

    function refreshDashboard() {
        loadProfile();
        loadCart();
        loadOrders();
    }

    refreshDashboard();

    window.addEventListener("storage", event => {
        if (
            event.key === "denaraOrders" ||
            event.key === "denaraLastOrder" ||
            event.key === "denaraProfile" ||
            event.key === "denaraCart"
        ) {
            refreshDashboard();
        }
    });

});
