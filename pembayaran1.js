
document.addEventListener("DOMContentLoaded", () => {
    // AMBIL PESANAN YANG SEDANG DIPILIH
    let orders = [];

    try {
        orders = JSON.parse(localStorage.getItem("denaraOrders")) || [];
        if (!Array.isArray(orders)) orders = [];
    } catch (error) {
        orders = [];
    }

    let activeOrderId = localStorage.getItem("denaraActiveOrderId");
    let order = orders.find(item => String(item.orderNumber) === String(activeOrderId));

    if (!order) {
        try {
            order = JSON.parse(localStorage.getItem("denaraLastOrder"));
        } catch (error) {
            order = null;
        }
    }

    if (!order || !["Transfer Bank", "QRIS"].includes(order.payment)) {
        alert("Data pembayaran tidak ditemukan!");
        window.location.href = "pesanan1.html";
        return;
    }

    activeOrderId = String(order.orderNumber);
    localStorage.setItem("denaraActiveOrderId", activeOrderId);

    const proofForm = document.getElementById("proofForm");
    const proofFile = document.getElementById("proofFile");
    const proofPreview = document.getElementById("proofPreview");
    const orderNumber = document.getElementById("orderNumber");
    const paymentTotal = document.getElementById("paymentTotal");
    const bankSection = document.getElementById("bankSection");
    const qrisSection = document.getElementById("qrisSection");

    if (
        !proofForm || !proofFile || !proofPreview ||
        !orderNumber || !paymentTotal ||
        !bankSection || !qrisSection
    ) {
        console.error("Elemen halaman pembayaran tidak lengkap!");
        return;
    }

    orderNumber.textContent = "Nomor Pesanan: " + order.orderNumber;
    paymentTotal.textContent = formatRupiah(order.total);

    if (order.payment === "QRIS") {
        bankSection.style.display = "none";
        qrisSection.style.display = "block";
    } else {
        bankSection.style.display = "block";
        qrisSection.style.display = "none";
    }

    let selectedProof = "";

    // POPUP PEMBAYARAN BERHASIL
    function showSuccessPopup() {
        const overlay = document.createElement("div");
        overlay.className = "success-overlay";

        overlay.innerHTML = `
            <div class="success-popup">
                <div class="success-icon">
                    <svg viewBox="0 0 24 24" fill="none">
                        <path
                            d="M5 12.5L10 17L19 7"
                            stroke="currentColor"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                </div>

                <span class="success-eyebrow">DENARA COSMETICS</span>

                <h2>Pembayaran Berhasil!</h2>

                <p class="success-description">
                    Bukti pembayaran kamu berhasil dikirim.
                    Silakan tunggu proses verifikasi pesanan.
                </p>

                <div class="success-order">
                    <span>Nomor Pesanan</span>
                    <b>${escapePopupText(order.orderNumber)}</b>
                    <div class="success-status">
                        <span></span>
                        Menunggu Verifikasi
                    </div>
                </div>

                <button class="success-button" id="successOrderButton">
                    LIHAT PESANAN SAYA ↗
                </button>

                <small class="success-footer">
                    TERIMA KASIH TELAH MEMILIH DENARA
                </small>
            </div>
        `;

        document.body.appendChild(overlay);
        document.body.style.overflow = "hidden";

        document.getElementById("successOrderButton")
            .addEventListener("click", () => {
                window.location.href = "pesanan1.html";
            });
    }

    function escapePopupText(value) {
        const element = document.createElement("span");
        element.textContent = String(value ?? "-");
        return element.innerHTML;
    }

    // PREVIEW DAN KOMPRES BUKTI PEMBAYARAN
    proofFile.addEventListener("change", function () {
        const file = this.files[0];

        selectedProof = "";
        proofPreview.src = "";
        proofPreview.style.display = "none";

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            alert("File harus berupa JPG, PNG, atau WEBP.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function (event) {
            const image = new Image();

            image.onload = function () {
                const maxSide = 1200;
                const scale = Math.min(
                    1,
                    maxSide / Math.max(image.width, image.height)
                );

                const canvas = document.createElement("canvas");
                canvas.width = Math.max(1, Math.round(image.width * scale));
                canvas.height = Math.max(1, Math.round(image.height * scale));

                const context = canvas.getContext("2d");
                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);

                context.drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                let quality = 0.75;
                let compressed = canvas.toDataURL("image/jpeg", quality);

                while (compressed.length > 650000 && quality > 0.35) {
                    quality -= 0.1;
                    compressed = canvas.toDataURL("image/jpeg", quality);
                }

                if (compressed.length > 850000) {
                    const smallerCanvas = document.createElement("canvas");

                    smallerCanvas.width = Math.round(canvas.width * 0.7);
                    smallerCanvas.height = Math.round(canvas.height * 0.7);

                    const smallerContext = smallerCanvas.getContext("2d");

                    smallerContext.drawImage(
                        canvas,
                        0,
                        0,
                        smallerCanvas.width,
                        smallerCanvas.height
                    );

                    compressed = smallerCanvas.toDataURL("image/jpeg", 0.55);
                }

                selectedProof = compressed;
                proofPreview.src = selectedProof;
                proofPreview.style.display = "block";
            };

            image.onerror = function () {
                alert("Foto gagal dibaca. Silakan pilih ulang.");
                proofFile.value = "";
            };

            image.src = event.target.result;
        };

        reader.onerror = function () {
            alert("Foto gagal dibaca. Silakan pilih ulang.");
            proofFile.value = "";
        };

        reader.readAsDataURL(file);
    });

    // KIRIM BUKTI PEMBAYARAN
    proofForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!selectedProof) {
            alert("Silakan pilih bukti pembayaran terlebih dahulu.");
            return;
        }

        let bankName = "QRIS";

        if (order.payment === "Transfer Bank") {
            const selectedBank = document.querySelector(
                'input[name="bank"]:checked'
            );

            if (!selectedBank) {
                alert("Silakan pilih rekening bank terlebih dahulu.");
                return;
            }

            bankName = selectedBank.value;
        }

        const updatedOrder = {
            ...order,
            proofImage: selectedProof,
            bankName: bankName,
            paymentStatus: "Menunggu Verifikasi",
            status: "Menunggu Pembayaran"
        };

        try {
            let savedOrders = [];

            try {
                savedOrders = JSON.parse(
                    localStorage.getItem("denaraOrders")
                ) || [];

                if (!Array.isArray(savedOrders)) savedOrders = [];
            } catch (error) {
                savedOrders = [];
            }

            const orderIndex = savedOrders.findIndex(
                item => String(item.orderNumber) === activeOrderId
            );

            if (orderIndex !== -1) {
                savedOrders[orderIndex] = updatedOrder;
            } else {
                savedOrders.unshift(updatedOrder);
            }

            localStorage.setItem(
                "denaraOrders",
                JSON.stringify(savedOrders)
            );

            let lastOrder = null;

            try {
                lastOrder = JSON.parse(
                    localStorage.getItem("denaraLastOrder")
                );
            } catch (error) {
                lastOrder = null;
            }

            if (
                !lastOrder ||
                String(lastOrder.orderNumber) === activeOrderId
            ) {
                localStorage.setItem(
                    "denaraLastOrder",
                    JSON.stringify(updatedOrder)
                );
            }

        } catch (error) {
            console.error("Gagal menyimpan bukti pembayaran:", error);
            alert("Penyimpanan browser penuh. Hapus data demo lama atau coba lagi.");
            return;
        }

        order = updatedOrder;

        localStorage.removeItem("denaraCart");

        const submitButton = proofForm.querySelector(
            ".submit-payment-btn"
        );

        if (submitButton) {
            submitButton.disabled = true;
        }

        showSuccessPopup();
    });
});

// FORMAT RUPIAH
function formatRupiah(angka) {
    return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

// STYLE POPUP DENARA
const successStyle = document.createElement("style");

successStyle.textContent = `
.success-overlay {
    position: fixed;
    inset: 0;
    z-index: 99999;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(35, 25, 19, 0.58);
    backdrop-filter: blur(5px);
    animation: successFade .3s ease;
}

.success-popup {
    width: 100%;
    max-width: 410px;
    padding: 38px 30px 28px;
    box-sizing: border-box;
    background: #fffdf9;
    border: 1px solid #eee5da;
    border-radius: 16px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0,0,0,.18);
    animation: successAppear .35s ease;
}

.success-icon {
    width: 68px;
    height: 68px;
    margin: 0 auto 22px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #edf2e8;
    border-radius: 50%;
    color: #69845b;
}

.success-icon svg {
    width: 34px;
    height: 34px;
}

.success-eyebrow {
    color: #a18468;
    font-family: Arial, sans-serif;
    font-size: 9px;
    letter-spacing: 3px;
}

.success-popup h2 {
    margin: 12px 0;
    color: #49372c;
    font-family: Georgia, serif;
    font-size: 27px;
    font-weight: normal;
}

.success-description {
    max-width: 300px;
    margin: 0 auto 22px;
    color: #89796d;
    font-family: Arial, sans-serif;
    font-size: 12px;
    line-height: 1.8;
}

.success-order {
    padding: 17px;
    margin-bottom: 22px;
    background: #f7f2eb;
    border: 1px solid #eee5da;
    border-radius: 9px;
}

.success-order > span {
    display: block;
    margin-bottom: 7px;
    color: #89796d;
    font-family: Arial, sans-serif;
    font-size: 10px;
}

.success-order > b {
    color: #49372c;
    font-family: Arial, sans-serif;
    font-size: 13px;
}

.success-status {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin-top: 13px;
    color: #98713e;
    font-family: Arial, sans-serif;
    font-size: 11px;
}

.success-status span {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #c99b52;
}

.success-button {
    width: 100%;
    padding: 15px;
    border: none;
    border-radius: 6px;
    background: #795b43;
    color: white;
    font-family: Arial, sans-serif;
    font-size: 11px;
    font-weight: bold;
    letter-spacing: 1px;
    cursor: pointer;
    transition: .25s;
}

.success-button:hover {
    background: #49372c;
    transform: translateY(-2px);
}

.success-footer {
    display: block;
    margin-top: 23px;
    color: #a18468;
    font-family: Arial, sans-serif;
    font-size: 8px;
    letter-spacing: 2px;
}

@keyframes successFade {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes successAppear {
    from {
        opacity: 0;
        transform: translateY(15px) scale(.97);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

@media (max-width: 480px) {
    .success-popup {
        padding: 32px 22px 24px;
    }

    .success-popup h2 {
        font-size: 24px;
    }
}
`;

document.head.appendChild(successStyle);
