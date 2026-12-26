
let cart = [];
let activeCategory = "Все";
let uploadedImage = "";

const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

function formatPrice(price) {
    return price.toLocaleString("ru-RU") + " ₸";
}

function renderProducts() {
    const search = searchInput.value.toLowerCase();

    const filtered = PRODUCTS.filter(product => {
        const matchesCategory =
            activeCategory === "Все" ||
            product.category === activeCategory;

        const matchesSearch =
            product.name.toLowerCase().includes(search);

        return matchesCategory && matchesSearch;
    });

    productsGrid.innerHTML = "";

    if (filtered.length === 0) {
        productsGrid.innerHTML = "<p>Товары не найдены.</p>";
        return;
    }

    filtered.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const image = document.createElement("img");
        image.className = "product-image";
        image.src = product.image;
        image.alt = product.name;
        image.loading = "lazy";
        image.onerror = () => {
            image.src = "https://placehold.co/600x400/101d3b/ffffff?text=ANIME+SHOP";
        };

        const info = document.createElement("div");
        info.className = "product-info";

        const category = document.createElement("p");
        category.className = "product-category";
        category.textContent = product.category;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "product-price";
        price.textContent = formatPrice(product.price);

        const button = document.createElement("button");
        button.className = "add-button";
        button.textContent = "Добавить в корзину";
        button.addEventListener("click", () => addToCart(product));

        info.append(category, name, price, button);
        card.append(image, info);
        productsGrid.appendChild(card);
    });
}

function addToCart(product) {
    cart.push({
        id: product.id,
        name: product.name,
        price: product.price
    });

    renderCart();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    renderCart();
}

function renderCart() {
    cartItems.innerHTML = "";

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Корзина пока пустая.</p>';
    }

    cart.forEach((item, index) => {
        const row = document.createElement("div");
        row.className = "cart-item";

        const details = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = item.name;

        const price = document.createElement("p");
        price.textContent = formatPrice(item.price);

        details.append(name, price);

        const removeButton = document.createElement("button");
        removeButton.className = "remove-button";
        removeButton.textContent = "Удалить";
        removeButton.addEventListener("click", () => removeFromCart(index));

        row.append(details, removeButton);
        cartItems.appendChild(row);
    });

    const total = cart.reduce((sum, item) => sum + item.price, 0);

    cartCount.textContent = cart.length;
    cartTotal.textContent = formatPrice(total);
}

document.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".filter").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");
        activeCategory = button.dataset.category;
        renderProducts();
    });
});

searchInput.addEventListener("input", renderProducts);

const customType = document.getElementById("customType");
const customSize = document.getElementById("customSize");
const customPrice = document.getElementById("customPrice");
const customImage = document.getElementById("customImage");
const customPreview = document.getElementById("customPreview");

function calculateCustomPrice() {
    const price =
        Number(customType.value) * Number(customSize.value);

    customPrice.textContent = formatPrice(price);

    return price;
}

customType.addEventListener("change", calculateCustomPrice);
customSize.addEventListener("change", calculateCustomPrice);

customImage.addEventListener("change", () => {
    const file = customImage.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        alert("Выбери файл изображения.");
        customImage.value = "";
        return;
    }

    if (uploadedImage) {
        URL.revokeObjectURL(uploadedImage);
    }

    uploadedImage = URL.createObjectURL(file);
    customPreview.src = uploadedImage;
});

document.getElementById("customOrderButton")
    .addEventListener("click", () => {
        const price = calculateCustomPrice();

        cart.push({
            id: "custom-" + Date.now(),
            name: "Индивидуальный дизайн",
            price: price
        });

        renderCart();
        alert("Индивидуальный товар добавлен в корзину!");
    });

document.getElementById("checkoutButton")
    .addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Сначала добавь товары в корзину.");
            return;
        }

        const total = cart.reduce((sum, item) => sum + item.price, 0);

        const orderText = cart.map(item =>
            item.name + " — " + formatPrice(item.price)
        ).join("\n");

        alert(
            "Ваш заказ:\n\n" +
            orderText +
            "\n\nИтого: " + formatPrice(total) +
            "\n\nЭто демонстрационный заказ. Для реального оформления нужно подключить оплату или связь с продавцом."
        );
    });

renderProducts();
renderCart();
calculateCustomPrice();
