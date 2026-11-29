
document.addEventListener("DOMContentLoaded", function () {

    const filterButtons = document.querySelectorAll(".filter-btn");
    const productTotal = document.getElementById("productTotal");
    const emptyCategory = document.getElementById("emptyCategory");

    let activeCategory = "Semua";

    function showProducts(category) {

        let filteredProducts;

        if (category === "Semua") {
            filteredProducts = PRODUCTS;
        } else {
            filteredProducts = PRODUCTS.filter(function (product) {
                return product.category === category;
            });
        }

        // Tampilkan produk
        renderProducts("categoryProducts", filteredProducts);

        // Perbarui jumlah produk
        productTotal.textContent = filteredProducts.length + " PRODUK";

        // Tampilkan pesan jika produk kosong
        emptyCategory.style.display =
            filteredProducts.length === 0 ? "block" : "none";
    }

    // Tombol filter kategori
    filterButtons.forEach(function (button) {

        button.addEventListener("click", function () {

            activeCategory = button.dataset.category;

            filterButtons.forEach(function (btn) {
                btn.classList.remove("active");
            });

            button.classList.add("active");

            showProducts(activeCategory);

        });

    });

    // Tampilkan semua produk saat halaman dibuka
    showProducts(activeCategory);

});
