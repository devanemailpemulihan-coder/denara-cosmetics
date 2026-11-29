document.addEventListener("DOMContentLoaded", () => {

    const cart = getCart();

    const form = document.getElementById("checkoutForm");
    const paymentDetail = document.getElementById("paymentDetail");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    if (!Array.isArray(cart) || cart.length === 0) {
        alert("Keranjang kamu masih kosong!");
        window.location.href = "keranjang1.html";
        return;
    }

    if (!form || !paymentDetail || !placeOrderBtn) {
        console.error("Elemen checkout tidak ditemukan!");
        return;
    }

    const subtotal = cart.reduce(
        (sum, item) =>
            sum + Number(item.price) * Number(item.quantity),
        0
    );

    // HARGA PENGIRIMAN
    function getShippingPrice() {
        const selected = document.querySelector(
            'input[name="shipping"]:checked'
        );

        if (!selected) return 15000;

        return selected.value === "J&T Express" ? 20000 : 15000;
    }

    // METODE PEMBAYARAN
    function getPaymentMethod() {
        const selected = document.querySelector(
            'input[name="payment"]:checked'
        );

        return selected ? selected.value.trim() : "Transfer Bank";
    }

    // UPDATE RINGKASAN PESANAN
    function updateSummary() {
        const shipping = getShippingPrice();

        document.getElementById("checkoutSubtotal").textContent =
            formatRupiah(subtotal);

        document.getElementById("shippingPrice").textContent =
            formatRupiah(shipping);

        document.getElementById("checkoutTotal").textContent =
            formatRupiah(subtotal + shipping);
    }

    // DETAIL PEMBAYARAN
    function updatePaymentDetail() {
        const method = getPaymentMethod();

        paymentDetail.classList.add("show");

        if (method === "Transfer Bank") {

            paymentDetail.innerHTML = `
                <b>Pembayaran Transfer Bank</b>
                <p>
                    Kamu akan diarahkan ke halaman pembayaran
                    untuk memilih rekening tujuan dan mengunggah bukti transfer.
                </p>
                <span class="demo-label">
                
                </span>
            `;

            placeOrderBtn.textContent = "LANJUTKAN PEMBAYARAN ↗";

        } else if (method === "COD") {

            paymentDetail.innerHTML = `
                <b>Bayar di Tempat (COD)</b>
                <p>
                    Pembayaran dilakukan kepada kurir
                    ketika pesanan sampai di alamat tujuan.
                </p>
                <span class="demo-label">
                
                </span>
            `;

            placeOrderBtn.textContent = "BUAT PESANAN COD ↗";

        } else if (method === "QRIS") {

            paymentDetail.innerHTML = `
                <b>Pembayaran menggunakan QRIS</b>
                <p>
                    Kamu akan diarahkan ke halaman pembayaran
                    untuk melihat QRIS dan mengunggah bukti pembayaran.
                </p>
                <span class="demo-label">
                    
                </span>
            `;

            placeOrderBtn.textContent = "LANJUTKAN PEMBAYARAN ↗";

        }
    }

    // TAMPILKAN PRODUK CHECKOUT
    function renderCheckoutItems() {
        const container = document.getElementById("checkoutItems");

        if (!container) return;

        container.innerHTML = cart.map(item => `
            <div class="checkout-product">
                <span>
                    ${item.name} × ${item.quantity}
                </span>
                <b>
                    ${formatRupiah(item.price * item.quantity)}
                </b>
            </div>
        `).join("");
    }

    // GANTI PENGIRIMAN
    document.querySelectorAll(
        'input[name="shipping"]'
    ).forEach(input => {
        input.addEventListener("change", updateSummary);
    });

    // GANTI PEMBAYARAN
    document.querySelectorAll(
        'input[name="payment"]'
    ).forEach(input => {
        input.addEventListener("change", updatePaymentDetail);
    });

    // BUAT PESANAN
    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        const shipping = getShippingPrice();
        const payment = getPaymentMethod();

        const selectedShipping = document.querySelector(
            'input[name="shipping"]:checked'
        );

        const orderNumber =
            "DNR" + Date.now().toString().slice(-8);

        const order = {
            orderNumber: orderNumber,
            items: cart.map(item => ({ ...item })),

            recipient: document.getElementById("recipient").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            address: document.getElementById("address").value.trim(),

            province: document.getElementById("province").value,
            city: document.getElementById("city").value,
            district: document.getElementById("district").value,
            village: document.getElementById("village").value,

            note: document.getElementById("note").value.trim(),

            shippingName: selectedShipping
                ? selectedShipping.value
                : "JNE Reguler",

            shippingPrice: shipping,
            payment: payment,
            subtotal: subtotal,
            total: subtotal + shipping,

            status: payment === "COD"
                ? "Diproses"
                : "Menunggu Pembayaran",

            paymentStatus: payment === "COD"
                ? "COD"
                : "Menunggu Pembayaran",

            date: new Date().toLocaleString("id-ID")
        };

        try {

            // AMBIL SEMUA RIWAYAT PESANAN
            let orders = [];

            try {
                orders = JSON.parse(
                    localStorage.getItem("denaraOrders")
                ) || [];
            } catch (error) {
                orders = [];
            }

            if (!Array.isArray(orders)) {
                orders = [];
            }

            // TAMBAHKAN PESANAN BARU
            orders.unshift(order);

            // SIMPAN RIWAYAT PESANAN
            localStorage.setItem(
                "denaraOrders",
                JSON.stringify(orders)
            );

            // SIMPAN PESANAN TERBARU
            localStorage.setItem(
                "denaraLastOrder",
                JSON.stringify(order)
            );

            // SIMPAN ID PESANAN TERBARU
            // AGAR HALAMAN PEMBAYARAN MEMBACA PESANAN YANG BENAR
            localStorage.setItem(
                "denaraActiveOrderId",
                order.orderNumber
            );

        } catch (error) {
            console.error("Gagal menyimpan pesanan:", error);
            alert("Pesanan gagal disimpan. Coba lagi.");
            return;
        }

        // JIKA COD
        if (payment === "COD") {

            localStorage.removeItem("denaraCart");
            window.location.href = "pesanan1.html";

        } else {

            // TRANSFER BANK ATAU QRIS
            window.location.href = "pembayaran1.html";
        }
    });

    // JALANKAN SAAT HALAMAN DIBUKA
    renderCheckoutItems();
    updateSummary();
    updatePaymentDetail();
    updateCartCount();

});