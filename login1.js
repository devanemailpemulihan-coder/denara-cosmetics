
document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");
    const message = document.getElementById("loginMessage");

    const passwordInput = document.getElementById("loginPassword");
    const showPassword = document.getElementById("showPassword");

    // FITUR LIHAT SANDI
    showPassword.addEventListener("change", function () {
        passwordInput.type = this.checked ? "text" : "password";
    });

    // PROSES LOGIN
    loginForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = passwordInput.value;

        if (!email || !password) {
            showMessage("Email dan password wajib diisi.", "red");
            return;
        }

        let users = [];

        try {
            users = JSON.parse(
                localStorage.getItem("denaraUsers")
            ) || [];
        } catch (error) {
            users = [];
        }

        const user = users.find(item =>
            String(item.email).toLowerCase() === email &&
            item.password === password
        );

        if (!user) {
            showMessage("Email atau password salah.", "red");
            return;
        }

        const loginData = {
            email: user.email,
            name: user.name,
            role: "user",
            loginAt: new Date().toISOString()
        };

        localStorage.setItem(
            "denaraLogin",
            JSON.stringify(loginData)
        );

        localStorage.setItem(
            "denaraProfile",
            JSON.stringify({
                name: user.name,
                email: user.email
            })
        );

        window.location.href = "beranda1.html";
    });

    function showMessage(text, color) {
        message.textContent = text;
        message.style.color = color;
        message.style.fontSize = "12px";
        message.style.marginTop = "10px";
    }

});
