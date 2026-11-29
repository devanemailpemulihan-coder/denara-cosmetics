
document.addEventListener("DOMContentLoaded", () => {
    const orderContent = document.getElementById("orderContent");

    const shippingStatuses = ["Diproses", "Dikirim", "Selesai"];
    const allStatuses = [
        "Menunggu Pembayaran",
        "Menunggu Verifikasi",
        "Diproses",
        "Dikirim",
        "Selesai"
    ];

    let activeFilter = "Semua";

    function getOrders() {
        try {
            let orders = JSON.parse(
                localStorage.getItem("denaraOrders")
            ) || [];

            if (!Array.isArray(orders)) orders = [];

            // Ambil pesanan lama jika belum masuk ke riwayat
            const oldOrder = JSON.parse(
                localStorage.getItem("denaraLastOrder")
            );

            if (
                oldOrder &&
                oldOrder.orderNumber &&
                !orders.some(order =>
                    order.orderNumber === oldOrder.orderNumber
                )
            ) {
                orders.unshift(oldOrder);

                localStorage.setItem(
                    "denaraOrders",
                    JSON.stringify(orders)
                );
            }

            return orders;
        } catch (error) {
            return [];
        }
    }

    function getNotifications() {
        try {
            const notifications = JSON.parse(
                localStorage.getItem("denaraNotifications")
            ) || [];

            return Array.isArray(notifications) ? notifications : [];
        } catch (error) {
            return [];
        }
    }

    function saveNotifications(notifications) {
        localStorage.setItem(
            "denaraNotifications",
            JSON.stringify(notifications)
        );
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

    function rupiah(value) {
        return "Rp" + Number(value || 0).toLocaleString("id-ID");
    }

    function getDisplayStatus(order) {
        if (
            order.status === "Menunggu Pembayaran" &&
            order.paymentStatus === "Menunggu Verifikasi"
        ) {
            return "Menunggu Verifikasi";
        }

        return order.status || "Menunggu Pembayaran";
    }

    function getStatusMessage(status) {
        const messages = {
            "Menunggu Pembayaran":
                "Pesanan menunggu pembayaran. Silakan selesaikan pembayaran terlebih dahulu.",
            "Menunggu Verifikasi":
                "Bukti pembayaran sudah dikirim dan sedang menunggu verifikasi admin.",
            "Diproses":
                "Pembayaran telah diverifikasi. Pesanan sedang diproses oleh Denara Cosmetics.",
            "Dikirim":
                "Pesanan sedang dalam perjalanan menuju alamatmu.",
            "Selesai":
                "Pesanan telah selesai. Terima kasih sudah berbelanja!"
        };

        return messages[status] || "Status pesanan sedang diperbarui.";
    }

    function renderNotifications() {
        const notifications = getNotifications().filter(item => !item.read);

        if (notifications.length === 0) return "";

        return `
            <div class="order-notifications">
                <h3>Notifikasi Pesanan</h3>

                ${notifications.map(item => `
                    <div class="order-notification">
                        <div>
                            <strong>${safeText(item.status)}</strong>
                            <p>${safeText(item.message)}</p>
                            <small>
                                Pesanan: ${safeText(item.orderNumber)}
                            </small>
                        </div>

                        <button
                            type="button"
                            data-action="dismiss"
                            data-notification="${safeText(item.id)}"
                            aria-label="Tutup notifikasi"
                        >×</button>
                    </div>
                `).join("")}
            </div>
        `;
    }

    function createOrderCard(order) {
        const status = getDisplayStatus(order);

        if (!allStatuses.includes(status)) return "";

        const currentIndex = shippingStatuses.indexOf(order.status);

        const progress = shippingStatuses.map((item, index) => `
            <div class="progress-step ${currentIndex >= index ? "active" : ""}">
                <div class="step-circle">${index + 1}</div>
                <p>${item}</p>
            </div>
        `).join("");

        const items = (order.items || []).map(item => `
            <p>
                ${safeText(item.name)} × ${safeText(item.quantity)}
            </p>
        `).join("");

        const address = [
            order.address,
            order.village,
            order.district,
            order.city,
            order.province
        ].filter(Boolean).join(", ");

        const paymentButton = status === "Menunggu Pembayaran"
            ? `
                <button
                    class="tracking-button"
                    data-action="payment"
                    data-order="${safeText(order.orderNumber)}"
                >
                    LANJUTKAN PEMBAYARAN
                </button>
            `
            : "";

        const proofHTML =
            order.proofImage &&
            order.proofImage.startsWith("data:image/")
                ? `
                    <div class="tracking-info">
                        <h3>Bukti Pembayaran</h3>
                        <img
                            src="${order.proofImage}"
                            alt="Bukti pembayaran"
                            class="proof-image"
                        >
                    </div>
                `
                : "";

        return `
            <div class="tracking-card">
                <div class="order-top">
                    <div>
                        <p>Nomor Pesanan</p>
                        <p class="order-number">
                            ${safeText(order.orderNumber)}
                        </p>
                        <p>${safeText(order.date)}</p>
                    </div>

                    <span class="status-label">
                        ${safeText(status)}
                    </span>
                </div>

                <div class="truck-area">
                    <div class="truck">🚚</div>
                    <div class="road"></div>
                    <p>${safeText(getStatusMessage(status))}</p>
                </div>

                ${
                    shippingStatuses.includes(order.status)
                        ? `<div class="progress-line">${progress}</div>`
                        : ""
                }

                <div class="tracking-info">
                    <h3>Detail Pengiriman</h3>

                    <p><strong>Penerima:</strong> ${safeText(order.recipient)}</p>
                    <p><strong>Nomor HP:</strong> ${safeText(order.phone)}</p>
                    <p><strong>Alamat:</strong> ${safeText(address || "-")}</p>
                    <p><strong>Kurir:</strong> ${safeText(order.shippingName)}</p>
                    <p><strong>Metode Pembayaran:</strong> ${safeText(order.payment)}</p>
                    <p><strong>Status Pembayaran:</strong> ${safeText(order.paymentStatus || "-")}</p>
                </div>

                <div class="tracking-info">
                    <h3>Produk Pesanan</h3>

                    ${items || "<p>Data produk tidak tersedia.</p>"}

                    <p><strong>Subtotal:</strong> ${rupiah(order.subtotal)}</p>
                    <p><strong>Pengiriman:</strong> ${rupiah(order.shippingPrice)}</p>
                    <p><strong>Total:</strong> ${rupiah(order.total)}</p>
                </div>

                ${proofHTML}
                ${paymentButton}
            </div>
        `;
    }

    function renderOrder() {
        const orders = getOrders();

        let content = renderNotifications();

        if (orders.length === 0) {
            content += `
                <div class="empty-order">
                    <h2>Belum Ada Pesanan</h2>
                    <p>Pesanan yang kamu buat akan muncul di halaman ini.</p>
                    <a href="kategori1.html">Lihat Produk</a>
                </div>
            `;

            orderContent.innerHTML = content;
            return;
        }

        const filteredOrders = orders.filter(order => {
            const status = getDisplayStatus(order);

            return activeFilter === "Semua" ||
                status === activeFilter;
        });

        if (filteredOrders.length === 0) {
            content += `
                <div class="empty-order">
                    <h2>Belum Ada Pesanan</h2>
                    <p>
                        Belum ada pesanan dengan status
                        ${safeText(activeFilter)}.
                    </p>
                    <a href="kategori1.html">Lihat Produk</a>
                </div>
            `;
        } else {
            content += filteredOrders
                .map(order => createOrderCard(order))
                .join("");
        }

        orderContent.innerHTML = content;
    }

    // Tombol pelanggan: hanya pembayaran dan menutup notifikasi
    orderContent.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");

        if (!button) return;

        const action = button.dataset.action;

        if (action === "payment") {
            const orderNumber = button.dataset.order;

            const order = getOrders().find(item =>
                item.orderNumber === orderNumber
            );

            if (!order) {
                alert("Pesanan tidak ditemukan.");
                return;
            }

            localStorage.setItem(
                "denaraActiveOrderId",
                order.orderNumber
            );

            localStorage.setItem(
                "denaraLastOrder",
                JSON.stringify(order)
            );

            window.location.href = "pembayaran1.html";
            return;
        }

        if (action === "dismiss") {
            const notificationId = button.dataset.notification;

            const notifications = getNotifications().map(item => {
                if (String(item.id) === String(notificationId)) {
                    return { ...item, read: true };
                }

                return item;
            });

            saveNotifications(notifications);
            renderOrder();
        }
    });

    // Filter status
    document.querySelectorAll(".order-tab").forEach(tab => {
        tab.addEventListener("click", function() {
            document.querySelectorAll(".order-tab").forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");
            activeFilter = this.dataset.filter;

            renderOrder();
        });
    });

    // Jumlah keranjang
    function updateCartCount() {
        const cartCount = document.getElementById("cartCount");

        if (!cartCount) return;

        try {
            const cart = JSON.parse(
                localStorage.getItem("denaraCart")
            ) || [];

            cartCount.textContent = cart.reduce(
                (sum, item) => sum + Number(item.quantity || 0),
                0
            );
        } catch (error) {
            cartCount.textContent = "0";
        }
    }

    // Periksa perubahan data dari tab admin
    let lastSnapshot = "";

    function checkForUpdates() {
        const snapshot = JSON.stringify({
            orders: getOrders(),
            notifications: getNotifications()
        });

        if (snapshot !== lastSnapshot) {
            lastSnapshot = snapshot;
            renderOrder();
        }
    }

    window.addEventListener("storage", event => {
        if (
            event.key === "denaraOrders" ||
            event.key === "denaraNotifications"
        ) {
            checkForUpdates();
        }
    });

    // Cadangan untuk tab yang sedang terbuka
    setInterval(checkForUpdates, 1000);

    window.addEventListener("focus", checkForUpdates);

    updateCartCount();
    renderOrder();
    checkForUpdates();
});
