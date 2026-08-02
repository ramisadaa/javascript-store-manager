const addButton = document.querySelector(".box1");
const removeButton = document.querySelector(".box2");
const listButton = document.querySelector(".box3");
const cartButton = document.querySelector(".box4");
const searchButton = document.querySelector(".box5");

const themeButton = document.querySelector("#themeButton");
const themeIcon = document.querySelector("#themeIcon");

const productsArea = document.querySelector("#productsArea");
const emptyMessage = document.querySelector("#emptyMessage");

const formOverlay = document.querySelector("#formOverlay");
const productForm = document.querySelector("#productForm");
const cancelFormButton = document.querySelector("#cancelForm");
const generatorButton = document.querySelector(".generator");

const productNameInput = document.querySelector("#name");
const productPriceInput = document.querySelector("#price");
const productDescriptionInput = document.querySelector("#description");

const listOverlay = document.querySelector("#listOverlay");
const invoiceTableBody = document.querySelector("#invoiceTableBody");
const invoiceTotal = document.querySelector("#invoiceTotal");
const closeListButton = document.querySelector("#closeList");

const cartCount = document.querySelector(".cart-count");

const searchbar = document.querySelector("#searchbar");
const searchForm = document.querySelector("#searchForm");
const searchInput = document.querySelector("#site-search");
const clearSearchButton = document.querySelector("#clearSearch");
const searchResultCount = document.querySelector("#searchResultCount");

let products = {};
let cart_products = {};
let productNumber = 0;



/* =========================
   Light / Dark mode
========================= */

themeButton.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    themeButton.classList.toggle("active");

    const isDarkMode =
        document.body.classList.contains("dark-mode");

    if (isDarkMode) {
        themeIcon.textContent = "☾";
        themeButton.setAttribute(
            "aria-label",
            "Activate light mode"
        );
    } else {
        themeIcon.textContent = "☀";
        themeButton.setAttribute(
            "aria-label",
            "Activate dark mode"
        );
    }
});


/* =========================
   Open add form
========================= */

addButton.addEventListener("click", () => {
    addButton.classList.add("active");
    formOverlay.classList.add("show");
    productNameInput.focus();
});


/* =========================
   Generate values in inputs only
========================= */

generatorButton.addEventListener("click", () => {
    productNameInput.value = "Product " + productNumber;
    productPriceInput.value = (Math.random() * 100).toFixed(2);
    productDescriptionInput.value =
        "Description for Product " + productNumber;
});


/* =========================
   Close add form
========================= */

cancelFormButton.addEventListener("click", closeForm);

formOverlay.addEventListener("click", (event) => {
    if (event.target === formOverlay) {
        closeForm();
    }
});


/* =========================
   Add product to products
   and display it on the page
========================= */

productForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = productNameInput.value.trim();
    const price = Number(productPriceInput.value);
    const description = productDescriptionInput.value.trim();

    if (
        name === "" ||
        description === "" ||
        Number.isNaN(price) ||
        price < 0
    ) {
        return;
    }

    const newProduct = {
        pro_id: productNumber,
        pro_name: name,
        pro_price: price,
        pro_description: description
    };

    products["prod" + productNumber] = newProduct;

    addProductToPage(newProduct);

    if (searchbar.classList.contains("show")) {
        searchProducts();
    }

    productNumber++;

    console.log("Products:", products);

    closeForm();
});


/* =========================
   Remove selected products
========================= */

removeButton.addEventListener("click", () => {
    const selectedProducts = document.querySelectorAll(
        ".product-checkbox:checked"
    );

    if (selectedProducts.length === 0) {
        alert("Select at least one product");
        return;
    }

    selectedProducts.forEach((checkbox) => {
        const productId = checkbox.dataset.productId;
        const productKey = "prod" + productId;

        const productCard = document.querySelector(
            `.card[data-product-id="${productId}"]`
        );

        if (productCard) {
            productCard.remove();
        }

        delete products[productKey];

        if (cart_products[productKey]) {
            delete cart_products[productKey];
        }
    });

    updateCartCount();
    updateEmptyMessage();

    if (searchbar.classList.contains("show")) {
        searchProducts();
    }

    console.log("Products:", products);
    console.log("Cart products:", cart_products);
});


/* =========================
   Add selected products to cart
========================= */

cartButton.addEventListener("click", () => {
    const selectedProducts = document.querySelectorAll(
        ".product-checkbox:checked"
    );

    if (selectedProducts.length === 0) {
        alert("Select at least one product");
        return;
    }

    selectedProducts.forEach((checkbox) => {
        const productId = checkbox.dataset.productId;
        const productKey = "prod" + productId;

        if (!products[productKey]) {
            return;
        }

        if (cart_products[productKey]) {
            cart_products[productKey].quantity++;
        } else {
            cart_products[productKey] = {
                pro_id: products[productKey].pro_id,
                pro_name: products[productKey].pro_name,
                pro_price: products[productKey].pro_price,
                quantity: 1
            };
        }

        checkbox.checked = false;
    });

    updateCartCount();

    console.log("Cart products:", cart_products);
});


/* =========================
   List button displays cart invoice
========================= */

listButton.addEventListener("click", () => {
    renderCartInvoice();

    listOverlay.classList.add("show");
    listButton.classList.add("active");
});


closeListButton.addEventListener("click", closeList);

listOverlay.addEventListener("click", (event) => {
    if (event.target === listOverlay) {
        closeList();
    }
});


/* =========================
   Search button and live filter
========================= */

searchButton.addEventListener("click", () => {
    const searchIsOpen = searchbar.classList.toggle("show");

    searchButton.classList.toggle("active", searchIsOpen);

    if (searchIsOpen) {
        searchInput.focus();
        searchProducts();
    } else {
        clearSearch();
    }
});

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
});

searchInput.addEventListener("input", searchProducts);

clearSearchButton.addEventListener("click", () => {
    clearSearch();
    searchInput.focus();
});


/* =========================
   Escape key closes windows
========================= */

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        closeForm();
        closeList();
        closeSearch();
    }
});


/* =========================
   Functions
========================= */

function addProductToPage(product) {
    emptyMessage.style.display = "none";

    productsArea.insertAdjacentHTML(
        "beforeend",
        `
        <div class="card" data-product-id="${product.pro_id}">

            <div class="lineone">
                <p class="product-id">
                    Product ID: ${product.pro_id}
                </p>

                <input
                    type="checkbox"
                    id="checkbox-${product.pro_id}"
                    class="product-checkbox"
                    data-product-id="${product.pro_id}"
                >
            </div>

            <div class="product-image">🛍️</div>

            <h3>${product.pro_name}</h3>

            <p class="product-price">
                $${product.pro_price.toFixed(2)}
            </p>

            <p class="product-description">
                ${product.pro_description}
            </p>

        </div>
        `
    );
}


function renderCartInvoice() {
    invoiceTableBody.innerHTML = "";

    const cartKeys = Object.keys(cart_products);

    let total = 0;

    if (cartKeys.length === 0) {
        invoiceTableBody.innerHTML = `
            <tr class="empty-table-row">
                <td colspan="4">
                    The cart is empty.
                </td>
            </tr>
        `;

        invoiceTotal.textContent = "$0.00";
        return;
    }

    cartKeys.forEach((productKey) => {
        const product = cart_products[productKey];

        const productTotal =
            product.pro_price * product.quantity;

        total += productTotal;

        invoiceTableBody.innerHTML += `
            <tr>
                <td>${product.pro_id}</td>
                <td>${product.pro_name}</td>
                <td>$${product.pro_price.toFixed(2)}</td>
                <td>${product.quantity}</td>
            </tr>
        `;
    });

    invoiceTotal.textContent =
        "$" + total.toFixed(2);
}


function searchProducts() {
    const searchTerm = searchInput.value
        .trim()
        .toLowerCase();

    const productCards = document.querySelectorAll(".card");
    let resultsCount = 0;

    productCards.forEach((card) => {
        const productId = card.dataset.productId;
        const productKey = "prod" + productId;
        const product = products[productKey];

        if (!product) {
            card.style.display = "none";
            return;
        }

        const searchableText = [
            productKey,
            product.pro_id,
            product.pro_name,
            product.pro_price,
            product.pro_price.toFixed(2),
            "$" + product.pro_price.toFixed(2),
            product.pro_description
        ]
            .join(" ")
            .toLowerCase();

        const productFound = searchableText.includes(searchTerm);

        card.style.display = productFound ? "flex" : "none";

        if (productFound) {
            resultsCount++;
        }
    });

    if (Object.keys(products).length === 0) {
        searchResultCount.textContent = "No products available";
    } else if (searchTerm === "") {
        searchResultCount.textContent =
            "All products: " + resultsCount;
    } else if (resultsCount === 0) {
        searchResultCount.textContent =
            "No matching products found";
    } else {
        searchResultCount.textContent =
            "Matching products: " + resultsCount;
    }
}


function clearSearch() {
    searchInput.value = "";
    searchResultCount.textContent = "";

    const productCards = document.querySelectorAll(".card");

    productCards.forEach((card) => {
        card.style.display = "flex";
    });
}


function closeSearch() {
    searchbar.classList.remove("show");
    searchButton.classList.remove("active");
    clearSearch();
}


function updateCartCount() {
    let totalQuantity = 0;

    for (let productKey in cart_products) {
        totalQuantity += cart_products[productKey].quantity;
    }

    cartCount.textContent = totalQuantity;
}


function updateEmptyMessage() {
    emptyMessage.style.display =
        Object.keys(products).length === 0 ? "block" : "none";
}


function closeForm() {
    formOverlay.classList.remove("show");
    addButton.classList.remove("active");
    productForm.reset();
}


function closeList() {
    listOverlay.classList.remove("show");
    listButton.classList.remove("active");
}
