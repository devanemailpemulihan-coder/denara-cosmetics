
document.addEventListener("DOMContentLoaded", () => {

    const profileForm = document.getElementById("profileForm");
    const profileView = document.getElementById("profileView");
    const profileEdit = document.getElementById("profileEdit");

    const photoInput = document.getElementById("photoInput");
    const editPhotoPreview = document.getElementById("editPhotoPreview");

    const editButton = document.getElementById("editButton");
    const cancelButton = document.getElementById("cancelButton");

    const defaultPhoto = "https://placehold.co/120x120?text=Foto";

    let profile = {};

    try {
        profile = JSON.parse(localStorage.getItem("denaraProfile")) || {};
    } catch (error) {
        profile = {};
    }

    profile = {
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        gender: profile.gender || "",
        birth: profile.birth || "",
        photo: profile.photo || ""
    };

    // TAMPILKAN DATA PROFIL
    function showValue(value) {
        return value && String(value).trim() !== ""
            ? value
            : "Belum diisi";
    }

    function displayProfile() {
        document.getElementById("displayName").textContent =
            showValue(profile.name);

        document.getElementById("displayFullName").textContent =
            showValue(profile.name);

        document.getElementById("displayEmail").textContent =
            showValue(profile.email);

        document.getElementById("displayEmailFull").textContent =
            showValue(profile.email);

        document.getElementById("displayPhone").textContent =
            showValue(profile.phone);

        document.getElementById("displayGender").textContent =
            showValue(profile.gender);

        document.getElementById("displayBirth").textContent =
            showValue(profile.birth);

        document.getElementById("profilePreview").src =
            profile.photo || defaultPhoto;
    }

    // ISI FORM EDIT
    function fillEditForm() {
        document.getElementById("name").value = profile.name;
        document.getElementById("email").value = profile.email;
        document.getElementById("phone").value = profile.phone;
        document.getElementById("gender").value = profile.gender;
        document.getElementById("birth").value = profile.birth;

        editPhotoPreview.src = profile.photo || defaultPhoto;
    }

    // BUKA EDIT PROFIL
    editButton.addEventListener("click", () => {
        fillEditForm();

        profileView.classList.add("hidden");
        profileEdit.classList.remove("hidden");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });

    // BATAL EDIT
    cancelButton.addEventListener("click", () => {
        profileEdit.classList.add("hidden");
        profileView.classList.remove("hidden");

        fillEditForm();
    });

    // GANTI FOTO
    photoInput.addEventListener("change", function() {
        const file = this.files[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            alert("Pilih file gambar!");
            this.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            alert("Ukuran foto maksimal 2 MB.");
            this.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function(event) {
            editPhotoPreview.src = event.target.result;
        };

        reader.readAsDataURL(file);
    });

    // SIMPAN PROFIL
    profileForm.addEventListener("submit", function(event) {
        event.preventDefault();

        profile.name = document.getElementById("name").value.trim();
        profile.email = document.getElementById("email").value.trim();
        profile.phone = document.getElementById("phone").value.trim();
        profile.gender = document.getElementById("gender").value;
        profile.birth = document.getElementById("birth").value;

        profile.photo = editPhotoPreview.src.startsWith("data:image/")
            ? editPhotoPreview.src
            : profile.photo;

        try {
            localStorage.setItem(
                "denaraProfile",
                JSON.stringify(profile)
            );
        } catch (error) {
            alert("Penyimpanan gagal. Coba gunakan foto yang lebih kecil.");
            return;
        }

        displayProfile();

        profileEdit.classList.add("hidden");
        profileView.classList.remove("hidden");

        alert("Profil berhasil diperbarui!");
    });

    // LOGOUT TOMBOL DI HALAMAN PROFIL
    // Logout di menu titik tiga sudah ditangani app1.js
    function logout() {
        if (confirm("Apakah kamu yakin ingin keluar dari akun?")) {
            localStorage.removeItem("denaraLogin");
            window.location.href = "login1.html";
        }
    }

    const logoutButton2 = document.getElementById("logoutButton2");

    if (logoutButton2) {
        logoutButton2.addEventListener("click", logout);
    }

    // JUMLAH KERANJANG
    function updateCartCount() {
        const cartCount = document.getElementById("cartCount");

        if (!cartCount) return;

        try {
            const cart = JSON.parse(
                localStorage.getItem("denaraCart")
            ) || [];

            const total = Array.isArray(cart)
                ? cart.reduce((sum, item) => {
                    return sum + Number(item.quantity || 0);
                }, 0)
                : 0;

            cartCount.textContent = total;
        } catch (error) {
            cartCount.textContent = "0";
        }
    }

    displayProfile();
    fillEditForm();
    updateCartCount();

});
