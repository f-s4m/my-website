document.addEventListener("DOMContentLoaded", function () {
  initMobileNav();
  initFirstVisitModal();
  renderCartBadge();
  initAddToCartButtons();
  initCartPage();
  initEventForm();
  initNewsletterFooter();
  initHeroSlider();
  initShopMap();
  initCatalogueSearch();
  initLightbox();
});

/* ---------------- Mobile navigation ---------------- */
function initMobileNav() {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  var backdrop = document.querySelector(".nav-backdrop");
  if (!toggle || !nav) return;

  function closeNav() {
    nav.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    if (backdrop) backdrop.classList.remove("is-open");
  }

  toggle.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    if (backdrop) backdrop.classList.toggle("is-open", isOpen);
  });

  if (backdrop) backdrop.addEventListener("click", closeNav);
  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNav);
  });
}

/* ---------------- First-visit discount modal ---------------- */
function initFirstVisitModal() {
  var overlay = document.getElementById("welcome-modal");
  if (!overlay) return;

  var STORAGE_KEY = "bbcs_welcome_modal_dismissed";
  var closeBtn = overlay.querySelector(".modal-close");
  var form = overlay.querySelector("#modal-signup-form");
  var status = overlay.querySelector(".modal-status");

  function openModal() {
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
  }

  function closeModal(remember) {
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    if (remember) {
      try { localStorage.setItem(STORAGE_KEY, "1"); } catch (e) {}
    }
  }

  var alreadySeen = false;
  try { alreadySeen = localStorage.getItem(STORAGE_KEY) === "1"; } catch (e) {}

  if (!alreadySeen) {
    window.setTimeout(function () { openModal(); }, 1200);
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function () { closeModal(true); });
  }

  overlay.addEventListener("click", function (e) {
    if (e.target === overlay) closeModal(true);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && overlay.classList.contains("is-open")) closeModal(true);
  });

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = form.querySelector("input[type=email]").value.trim();
      if (!email) return;
      status.textContent = "Thanks! Your 10% code WELCOME10 is on its way to " + email + ".";
      status.classList.add("success");
      window.setTimeout(function () { closeModal(true); }, 1800);
    });
  }
}

/* ---------------- Cart storage helpers ---------------- */
var CART_KEY = "bbcs_cart";

function getCart() {
  try {
    var raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  renderCartBadge();
}

function addToCart(item) {
  var cart = getCart();
  var existing = cart.find(function (i) { return i.id === item.id; });
  if (existing) {
    existing.qty += item.qty || 1;
  } else {
    cart.push({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      qty: item.qty || 1
    });
  }
  saveCart(cart);
}

function removeFromCart(id) {
  var cart = getCart().filter(function (i) { return i.id !== id; });
  saveCart(cart);
}

function updateCartQty(id, qty) {
  var cart = getCart();
  var item = cart.find(function (i) { return i.id === id; });
  if (!item) return;
  item.qty = Math.max(1, qty);
  saveCart(cart);
}

function getCartCount() {
  return getCart().reduce(function (sum, i) { return sum + i.qty; }, 0);
}

function getCartTotal() {
  return getCart().reduce(function (sum, i) { return sum + i.qty * i.price; }, 0);
}

function renderCartBadge() {
  document.querySelectorAll(".cart-count").forEach(function (badge) {
    badge.textContent = getCartCount();
  });
}

/* ---------------- "Add to cart" buttons (Coffee Selection / Brewing Equipment) ---------------- */
function initAddToCartButtons() {
  document.querySelectorAll(".add-to-cart-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var item = {
        id: btn.dataset.id,
        name: btn.dataset.name,
        price: parseFloat(btn.dataset.price),
        image: btn.dataset.image,
        qty: 1
      };
      addToCart(item);

      var original = btn.textContent;
      btn.textContent = "Added ✓";
      btn.disabled = true;
      window.setTimeout(function () {
        btn.textContent = original;
        btn.disabled = false;
      }, 1100);
    });
  });
}

/* ---------------- Shopping cart page ---------------- */
function initCartPage() {
  var tbody = document.getElementById("cart-items-body");
  if (!tbody) return;

  var emptyMsg = document.getElementById("empty-cart");
  var table = document.getElementById("cart-table");
  var summary = document.getElementById("cart-summary");
  var subtotalEl = document.getElementById("cart-subtotal");
  var totalEl = document.getElementById("cart-total");

  function formatPrice(n) {
    return "£" + n.toFixed(2);
  }

  function render() {
    var cart = getCart();
    tbody.innerHTML = "";

    if (cart.length === 0) {
      table.style.display = "none";
      summary.style.display = "none";
      emptyMsg.style.display = "block";
      return;
    }

    table.style.display = "";
    summary.style.display = "";
    emptyMsg.style.display = "none";

    cart.forEach(function (item) {
      var tr = document.createElement("tr");

      var lineTotal = item.qty * item.price;
      tr.innerHTML =
        '<td><div class="cart-item-name"><img src="' + item.image + '" alt="" width="56" height="56">' +
        "<span>" + item.name + "</span></div></td>" +
        "<td>" + formatPrice(item.price) + "</td>" +
        '<td><div class="qty-control">' +
        '<button type="button" class="qty-dec" aria-label="Decrease quantity">&minus;</button>' +
        '<input type="text" class="qty-input" value="' + item.qty + '" inputmode="numeric" aria-label="Quantity for ' + item.name + '">' +
        '<button type="button" class="qty-inc" aria-label="Increase quantity">+</button>' +
        "</div></td>" +
        '<td class="line-total">' + formatPrice(lineTotal) + "</td>" +
        '<td><button type="button" class="remove-item" data-id="' + item.id + '">Remove</button></td>';

      tr.querySelector(".qty-dec").addEventListener("click", function () {
        updateCartQty(item.id, item.qty - 1);
        render();
      });
      tr.querySelector(".qty-inc").addEventListener("click", function () {
        updateCartQty(item.id, item.qty + 1);
        render();
      });
      tr.querySelector(".qty-input").addEventListener("change", function (e) {
        var val = parseInt(e.target.value, 10);
        updateCartQty(item.id, isNaN(val) ? 1 : val);
        render();
      });
      tr.querySelector(".remove-item").addEventListener("click", function () {
        removeFromCart(item.id);
        render();
      });

      tbody.appendChild(tr);
    });

    var subtotal = getCartTotal();
    subtotalEl.textContent = formatPrice(subtotal);
    totalEl.textContent = formatPrice(subtotal);
  }

  render();
}

/* ---------------- Events & Workshops registration form ---------------- */
function initEventForm() {
  var form = document.getElementById("registration-form");
  if (!form) return;

  var confirmBanner = document.getElementById("registration-confirm");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var valid = true;

    ["reg-first-name", "reg-last-name", "reg-email"].forEach(function (id) {
      var field = document.getElementById(id);
      var wrapper = field.closest(".form-field");
      var ok = field.checkValidity() && field.value.trim() !== "";
      wrapper.classList.toggle("invalid", !ok);
      if (!ok) valid = false;
    });

    if (!valid) return;

    var firstName = document.getElementById("reg-first-name").value.trim();
    var event = document.getElementById("reg-event").value;

    confirmBanner.textContent =
      "Thanks, " + firstName + "! You're registered for \"" + event + "\". A confirmation email is on its way.";
    confirmBanner.classList.add("is-visible");
    form.reset();
    confirmBanner.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

/* ---------------- Footer newsletter mini-form (Special Offers page uses full version) ---------------- */
function initNewsletterFooter() {
  var form = document.getElementById("footer-newsletter-form");
  if (!form) return;
  var status = document.getElementById("footer-newsletter-status");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.textContent = "You're on the list! ☕";
    form.reset();
  });
}

/* ---------------- Home page hero slideshow (Swiper.js plugin) ---------------- */
function initHeroSlider() {
  var el = document.querySelector(".hero-slider");
  if (!el || typeof Swiper === "undefined") return;

  new Swiper(".hero-slider", {
    loop: true,
    autoplay: { delay: 4500, disableOnInteraction: false },
    effect: "fade",
    fadeEffect: { crossFade: true },
    pagination: { el: ".swiper-pagination", clickable: true },
    navigation: { nextEl: ".swiper-button-next", prevEl: ".swiper-button-prev" }
  });
}

/* ---------------- Home page "find us" map (Leaflet.js plugin) ---------------- */
function initShopMap() {
  var el = document.getElementById("shop-map");
  if (!el || typeof L === "undefined") return;

  var shopLatLng = [51.5136, -0.1365]; /* Soho, London — sample boutique location */
  var map = L.map("shop-map", { scrollWheelZoom: false }).setView(shopLatLng, 15);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19
  }).addTo(map);

  L.marker(shopLatLng)
    .addTo(map)
    .bindPopup("<strong>Bean Boutique</strong><br>14 Roastery Lane, London")
    .openPopup();
}

/* ---------------- Coffee Selection catalogue search & filter (List.js plugin) ---------------- */
function initCatalogueSearch() {
  var listEl = document.getElementById("coffee-catalogue");
  if (!listEl || typeof List === "undefined") return;

  var options = {
    valueNames: ["coffee-name", "coffee-origin", "coffee-notes", "coffee-roast"],
    searchClass: "catalogue-search-input"
  };

  var coffeeList = new List("coffee-catalogue", options);
  var noResults = document.getElementById("no-results");
  var resultsCount = document.getElementById("results-count");

  /* List.js binds its own "keyup" listener, but that isn't always fired by
     assistive tech, autofill or paste — an explicit "input" listener makes
     the animated search reliable across input methods. */
  var searchInput = listEl.querySelector(".catalogue-search-input");
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      coffeeList.search(searchInput.value);
    });
  }

  function updateCount() {
    var visible = coffeeList.visibleItems ? coffeeList.visibleItems.length : coffeeList.matchingItems.length;
    if (resultsCount) resultsCount.textContent = visible + (visible === 1 ? " blend found" : " blends found");
    if (noResults) noResults.classList.toggle("is-visible", visible === 0);
  }

  coffeeList.on("updated", updateCount);
  updateCount();

  var chips = document.querySelectorAll(".filter-chip");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      var roast = chip.dataset.roast;

      if (roast === "all") {
        coffeeList.filter();
      } else {
        coffeeList.filter(function (item) {
          return item.values()["coffee-roast"] === roast;
        });
      }
      updateCount();
    });
  });
}

/* ---------------- Product image lightbox (GLightbox plugin) ---------------- */
function initLightbox() {
  if (typeof GLightbox === "undefined") return;
  if (!document.querySelector(".glightbox")) return;
  GLightbox({ touchNavigation: true, loop: true, zoomable: true });
}
