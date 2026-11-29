
document.addEventListener("DOMContentLoaded", () => {

    const registerForm = document.getElementById("registerForm");
    const message = document.getElementById("registerMessage");

    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("registerName")
            .value.trim();

        const email = document.getElementById("registerEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("registerPassword")
            .value;

        const confirmPassword = document.getElementById("confirmPassword")
            .value;

        // VALIDASI
        if (!name || !email || !password || !confirmPassword) {
            showMessage("Semua kolom wajib diisi.", "red");
            return;
        }

        if (password.length < 6) {
            showMessage("Password minimal 6 karakter.", "red");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("Konfirmasi password tidak cocok.", "red");
            return;
        }

        // AMBIL DATA AKUN
        let users = [];

        try {
            users = JSON.parse(
                localStorage.getItem("denaraUsers")
            ) || [];

            if (!Array.isArray(users)) {
                users = [];
            }
        } catch (error) {
            users = [];
        }

        // CEK EMAIL SUDAH TERDAFTAR
        const existingUser = users.find(user =>
            user.email.toLowerCase() === email
        );

        if (existingUser) {
            showMessage("Email sudah terdaftar. Silakan login.", "red");
            return;
        }

        // SIMPAN AKUN BARU
        const newUser = {
            id: Date.now(),
            name: name,
            email: email,
            password: password,
            role: "user",
            createdAt: new Date().toISOString()
        };

        users.push(newUser);

        try {
            localStorage.setItem(
                "denaraUsers",
                JSON.stringify(users)
            );

            showMessage(
                "Akun berhasil dibuat! Mengarahkan ke halaman login...",
                "green"
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login1.html";
            }, 1500);

        } catch (error) {
            showMessage(
                "Gagal menyimpan akun. Penyimpanan browser mungkin penuh.",
                "red"
            );
        }
    });

    function showMessage(text, color) {
        message.textContent = text;
        message.style.color = color;
        message.style.fontSize = "12px";
        message.style.marginTop = "12px";
        message.style.textAlign = "center";
    }

});
