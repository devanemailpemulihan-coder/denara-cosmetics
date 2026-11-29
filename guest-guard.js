
(function () {
    const loginData = localStorage.getItem("denaraLogin");

    let isLoggedIn = false;

    try {
        const user = JSON.parse(loginData);
        isLoggedIn = !!(
            user &&
            (user.role === "user" || user.role === "admin")
        );
    } catch (error) {
        isLoggedIn = false;
    }

    if (!isLoggedIn) {
        alert("Silakan login terlebih dahulu untuk mengakses halaman ini.");
        window.location.replace("login1.html");
    }
})();
