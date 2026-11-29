
document.addEventListener("DOMContentLoaded", function () {

    // Periksa apakah pengguna sudah masuk
    const loginData = localStorage.getItem("denaraLogin");

    if (!loginData) return;

    try {
        const user = JSON.parse(loginData);

        // Pengguna yang sudah masuk diarahkan ke beranda pelanggan
        if (user && user.role === "user") {
            window.location.replace("beranda1.html");
        }

    } catch (error) {
        console.log("Data login tidak valid.");
    }

});
