
const ADMIN_PASSWORD = "denara123";
const SESSION_KEY = "denara_admin_session";

function isLoggedIn() {
    return sessionStorage.getItem(SESSION_KEY) === "1";
}

function login(password) {
    if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem(SESSION_KEY, "1");
        return true;
    }

    return false;
}

function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    location.replace("loginadmin1.html");
}

document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const passwordInput = document.getElementById("loginPassword");
    const errorMessage = document.getElementById("loginError");

    // Jika sedang berada di halaman login
    if (loginForm) {
        if (isLoggedIn()) {
            location.replace("admin1.html");
            return;
        }

        loginForm.addEventListener("submit", (event) => {
            event.preventDefault();

            const password = passwordInput.value;

            if (login(password)) {
                location.replace("admin1.html");
            } else {
                errorMessage.textContent = "Kata sandi admin salah!";
                passwordInput.value = "";
                passwordInput.focus();
            }
        });

        return;
    }

    // Lindungi dashboard admin
    if (!isLoggedIn()) {
        location.replace("loginadmin1.html");
    }
});
