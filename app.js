// AuraCart - Application State & Logic

document.addEventListener("DOMContentLoaded", () => {
  
  // --- STATE ---
  const state = {
    productsList: [...products], // copy from global products.js
    cart: [],
    wishlist: [],
    promoApplied: null,
    discountAmount: 0,
    activeView: "home",
    selectedColor: null,
    selectedSize: null,
    activeCheckoutStep: 1,
    orders: [],
    currentUser: {
      name: "Elena Rostova",
      email: "elena.rostova@gmail.com",
      address: "542 Grand Penthouse Loop, Floor 77",
      city: "San Francisco",
      zip: "94107"
    },
    activeFilters: {
      search: "",
      categories: [],
      maxPrice: 500,
      minRating: 0,
      excludeOutOfStock: false
    },
    currentSort: "default",
    currentLayout: "grid"
  };

  // --- CONFIG CONSTANTS ---
  const PROMO_CODES = {
    "AURA20": 0.20,  // 20% Off
    "WELCOME10": 0.10 // 10% Off
  };

  // --- INITIAL SEED DATA ---
  const seedOrders = [
    {
      id: "AC-88493",
      customerName: "John Doe",
      email: "john.doe@gmail.com",
      date: "2026-05-28",
      items: [
        { name: "CyberBoard V2 Mechanical Keyboard", qty: 1, price: 189, image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80" }
      ],
      subtotal: 189,
      tax: 15.12,
      discount: 0,
      total: 204.12,
      status: "delivered"
    },
    {
      id: "AC-73910",
      customerName: "Elena Rostova",
      email: "elena.rostova@gmail.com",
      date: "2026-05-29",
      items: [
        { name: "AeroTune Max Headphones", qty: 1, price: 299, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80" }
      ],
      subtotal: 299,
      tax: 23.92,
      discount: 29.9,
      total: 293.02,
      status: "processing"
    }
  ];

  // --- CACHE DOM ELEMENTS ---
  const views = {
    home: document.getElementById("home-view"),
    shop: document.getElementById("shop-view"),
    product: document.getElementById("product-view"),
    checkout: document.getElementById("checkout-view"),
    confirmation: document.getElementById("confirmation-view"),
    profile: document.getElementById("profile-view"),
    admin: document.getElementById("admin-view")
  };

  const navLinks = document.querySelectorAll(".nav-link");
  const cartDrawer = document.getElementById("cart-drawer");
  const cartOverlay = document.getElementById("cart-overlay");
  const toastContainer = document.getElementById("toast-container");
  
  // Badge elements
  const cartBadge = document.getElementById("cart-badge");
  const cartDrawerCount = document.getElementById("cart-drawer-count");
  const wishlistBadge = document.getElementById("wishlist-badge");

  // --- INITIALIZATION ---
  function init() {
    loadLocalState();
    setupEventListeners();
    handleRouting();
    
    // Render static lists
    renderHomeSlides();
    renderHomeCategories();
    renderFeaturedProducts();
    renderShopCategoryFilters();
    renderShopProducts();
    updateCartUI();
    renderProfileOrders();
    renderAdminOrdersTable();
    updateAdminStats();
    
    // Auto slider
    startHeroSliderAutoPlay();
  }

  // --- STATE PERSISTENCE ---
  function loadLocalState() {
    const savedCart = localStorage.getItem("auracart_cart");
    if (savedCart) {
      try { state.cart = JSON.parse(savedCart); } catch (e) { state.cart = []; }
    }
    const savedWish = localStorage.getItem("auracart_wishlist");
    if (savedWish) {
      try { state.wishlist = JSON.parse(savedWish); } catch (e) { state.wishlist = []; }
    }
    const savedOrders = localStorage.getItem("auracart_orders");
    if (savedOrders) {
      try { state.orders = JSON.parse(savedOrders); } catch (e) { state.orders = [...seedOrders]; }
    } else {
      state.orders = [...seedOrders];
      localStorage.setItem("auracart_orders", JSON.stringify(state.orders));
    }
    const savedTheme = localStorage.getItem("auracart_theme");
    if (savedTheme) {
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else {
      document.documentElement.setAttribute("data-theme", "dark");
    }
    const savedUser = localStorage.getItem("auracart_user");
    if (savedUser) {
      try { state.currentUser = JSON.parse(savedUser); } catch (e) {}
    }
    updateProfileForms();
  }

  function saveCartState() {
    localStorage.setItem("auracart_cart", JSON.stringify(state.cart));
    updateCartUI();
  }

  function saveWishlistState() {
    localStorage.setItem("auracart_wishlist", JSON.stringify(state.wishlist));
    updateWishlistUI();
  }

  function updateProfileForms() {
    document.getElementById("user-display-name").textContent = state.currentUser.name;
    document.getElementById("user-display-email").textContent = state.currentUser.email;
    document.getElementById("profile-name-input").value = state.currentUser.name;
    document.getElementById("profile-email-input").value = state.currentUser.email;
    document.getElementById("profile-address-input").value = state.currentUser.address;
    document.getElementById("profile-city-input").value = state.currentUser.city;
    document.getElementById("profile-zip-input").value = state.currentUser.zip;
  }

  // --- ROUTING ENGINE ---
  function handleRouting() {
    const hash = window.location.hash || "#home";
    const route = hash.split("?")[0];
    
    // Extract ID param if any
    let paramId = null;
    if (hash.includes("?id=")) {
      paramId = hash.split("?id=")[1];
    }

    // Toggle View Sections
    Object.keys(views).forEach(key => {
      if (views[key]) {
        views[key].classList.remove("active");
      }
    });

    // Update Navigation Active Links
    navLinks.forEach(link => link.classList.remove("active"));

    // Route Matching
    if (route === "#home") {
      views.home.classList.add("active");
      state.activeView = "home";
      setActiveNavLink("home");
    } else if (route === "#shop") {
      views.shop.classList.add("active");
      state.activeView = "shop";
      setActiveNavLink("shop");
      renderShopProducts(); // Fresh render with current filters
    } else if (route === "#product" && paramId) {
      views.product.classList.add("active");
      state.activeView = "product";
      renderProductDetails(paramId);
    } else if (route === "#checkout") {
      if (state.cart.length === 0) {
        showToast("Your cart is empty. Add products to checkout.", "error");
        window.location.hash = "#shop";
        return;
      }
      views.checkout.classList.add("active");
      state.activeView = "checkout";
      initCheckoutWizard();
    } else if (route === "#confirmation") {
      views.confirmation.classList.add("active");
      state.activeView = "confirmation";
      renderConfirmationView();
    } else if (route === "#profile") {
      views.profile.classList.add("active");
      state.activeView = "profile";
      setActiveNavLink("profile");
      renderProfileOrders();
    } else if (route === "#admin") {
      views.admin.classList.add("active");
      state.activeView = "admin";
      setActiveNavLink("admin");
      updateAdminStats();
      renderAdminOrdersTable();
    } else {
      // Fallback
      views.home.classList.add("active");
      state.activeView = "home";
      setActiveNavLink("home");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setActiveNavLink(viewName) {
    navLinks.forEach(link => {
      if (link.getAttribute("data-view") === viewName) {
        link.classList.add("active");
      }
    });
  }

  // --- EVENT LISTENERS setup ---
  function setupEventListeners() {
    window.addEventListener("hashchange", handleRouting);

    // Theme Switcher
    const themeBtn = document.getElementById("theme-toggle-btn");
    if (themeBtn) {
      themeBtn.addEventListener("click", toggleTheme);
    }

    // Header Logo redirection
    document.getElementById("header-logo").addEventListener("click", () => {
      window.location.hash = "#home";
    });

    // Cart Toggle
    const cartToggle = document.getElementById("cart-toggle-btn");
    const cartClose = document.getElementById("cart-close-btn");
    if (cartToggle) {
      cartToggle.addEventListener("click", openCartDrawer);
    }
    if (cartClose) {
      cartClose.addEventListener("click", closeCartDrawer);
    }
    if (cartOverlay) {
      cartOverlay.addEventListener("click", closeCartDrawer);
    }

    // Global Search Header input
    const globalSearch = document.getElementById("global-search");
    if (globalSearch) {
      globalSearch.addEventListener("input", (e) => {
        state.activeFilters.search = e.target.value;
        const sidebarSearch = document.getElementById("sidebar-search");
        if (sidebarSearch) sidebarSearch.value = e.target.value;
        if (state.activeView !== "shop") {
          window.location.hash = "#shop";
        } else {
          renderShopProducts();
        }
      });
    }

    // Sidebar Search input (syncs with global search)
    const sidebarSearch = document.getElementById("sidebar-search");
    if (sidebarSearch) {
      sidebarSearch.addEventListener("input", (e) => {
        state.activeFilters.search = e.target.value;
        globalSearch.value = e.target.value;
        renderShopProducts();
      });
    }

    // Shop Sort Select
    const sortSelect = document.getElementById("sort-select-box");
    if (sortSelect) {
      sortSelect.addEventListener("change", (e) => {
        state.currentSort = e.target.value;
        renderShopProducts();
      });
    }

    // Layout buttons
    document.getElementById("layout-grid-btn").addEventListener("click", () => {
      state.currentLayout = "grid";
      document.getElementById("layout-grid-btn").classList.add("active");
      document.getElementById("layout-list-btn").classList.remove("active");
      renderShopProducts();
    });
    document.getElementById("layout-list-btn").addEventListener("click", () => {
      state.currentLayout = "list";
      document.getElementById("layout-grid-btn").classList.remove("active");
      document.getElementById("layout-list-btn").classList.add("active");
      renderShopProducts();
    });

    // Filters inputs
    const priceSlider = document.getElementById("price-slider");
    if (priceSlider) {
      priceSlider.addEventListener("input", (e) => {
        state.activeFilters.maxPrice = parseFloat(e.target.value);
        document.getElementById("price-slider-val").textContent = `Max: $${e.target.value}`;
        renderShopProducts();
      });
    }

    // Ratings radio buttons
    const ratingRadios = document.querySelectorAll('input[name="rating-filter"]');
    ratingRadios.forEach(radio => {
      radio.addEventListener("change", (e) => {
        state.activeFilters.minRating = parseFloat(e.target.value);
        renderShopProducts();
      });
    });

    // Stock availability checkbox
    const stockCheck = document.getElementById("stock-checkbox");
    if (stockCheck) {
      stockCheck.addEventListener("change", (e) => {
        state.activeFilters.excludeOutOfStock = e.target.checked;
        renderShopProducts();
      });
    }

    // Reset Filters button
    document.getElementById("reset-filters-btn").addEventListener("click", resetAllFilters);

    // Apply Promo Code
    document.getElementById("apply-promo-btn").addEventListener("click", applyPromoCode);

    // Checkout button inside cart drawer
    document.getElementById("checkout-cta-btn").addEventListener("click", () => {
      closeCartDrawer();
      window.location.hash = "#checkout";
    });

    // Checkout wizard actions
    document.getElementById("shipping-next-btn").addEventListener("click", validateAndNextShipping);
    document.getElementById("payment-next-btn").addEventListener("click", validateAndNextPayment);
    document.getElementById("payment-back-btn").addEventListener("click", () => navigateCheckoutStep(1));
    document.getElementById("review-back-btn").addEventListener("click", () => navigateCheckoutStep(2));
    document.getElementById("place-order-btn").addEventListener("click", handlePlaceOrder);

    // Profile menu tab changes
    const profileBtns = document.querySelectorAll(".profile-menu-btn");
    profileBtns.forEach(btn => {
      btn.addEventListener("click", (e) => {
        profileBtns.forEach(b => b.classList.remove("active"));
        const targetBtn = e.currentTarget;
        targetBtn.classList.add("active");
        
        const paneId = targetBtn.getAttribute("data-pane");
        const panes = document.querySelectorAll(".profile-pane");
        panes.forEach(pane => {
          pane.classList.remove("active");
          if (pane.id === paneId) {
            pane.classList.add("active");
          }
        });
      });
    });

    // Profile Settings Form Save
    document.getElementById("profile-edit-form").addEventListener("submit", (e) => {
      e.preventDefault();
      state.currentUser.name = document.getElementById("profile-name-input").value;
      state.currentUser.email = document.getElementById("profile-email-input").value;
      state.currentUser.address = document.getElementById("profile-address-input").value;
      state.currentUser.city = document.getElementById("profile-city-input").value;
      state.currentUser.zip = document.getElementById("profile-zip-input").value;
      
      localStorage.setItem("auracart_user", JSON.stringify(state.currentUser));
      updateProfileForms();
      showToast("Profile credentials updated successfully.");
    });

    // Admin Modal Create Product Trigger
    const addProductBtn = document.getElementById("admin-add-product-btn");
    const adminModalOverlay = document.getElementById("admin-modal-overlay");
    const adminModal = document.getElementById("admin-product-modal");
    const adminCloseBtn = document.getElementById("admin-modal-close-btn");

    if (addProductBtn) {
      addProductBtn.addEventListener("click", () => {
        adminModalOverlay.classList.add("active");
        adminModal.classList.add("active");
      });
    }
    if (adminCloseBtn) {
      adminCloseBtn.addEventListener("click", closeAdminModal);
    }
    if (adminModalOverlay) {
      adminModalOverlay.addEventListener("click", closeAdminModal);
    }

    // Admin product submission
    document.getElementById("admin-product-form").addEventListener("submit", handleAdminCreateProduct);

    // Wishlist indicator toggler (shows simple alert)
    document.getElementById("wishlist-toggle-btn").addEventListener("click", () => {
      if (state.wishlist.length === 0) {
        showToast("Your wishlist is currently empty.", "error");
      } else {
        showToast(`You have saved ${state.wishlist.length} item(s) in wishlist. Redirection simulated!`);
      }
    });
  }

  function closeAdminModal() {
    document.getElementById("admin-modal-overlay").classList.remove("active");
    document.getElementById("admin-product-modal").classList.remove("active");
  }

  // --- THEME ENGINE ---
  function toggleTheme() {
    const current = document.documentElement.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("auracart_theme", next);
    showToast(`Switched to ${next === "dark" ? "Dark Mode" : "Light Mode"}`);
  }

  // --- TOAST NOTIFICATIONS ENGINE ---
  function showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    
    let icon = "";
    if (type === "success") {
      icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
    } else {
      icon = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>`;
    }

    toast.innerHTML = `${icon} <span>${message}</span>`;
    toastContainer.appendChild(toast);

    // Auto fadeout after 3.2s
    setTimeout(() => {
      toast.classList.add("fade-out");
      toast.addEventListener("animationend", () => {
        toast.remove();
      });
    }, 2800);
  }

  // --- HERO SLIDER ---
  let sliderTimer = null;
  function renderHomeSlides() {
    const container = document.getElementById("hero-slider-container");
    const dotsContainer = document.getElementById("hero-dots-container");
    if (!container) return;

    container.innerHTML = "";
    dotsContainer.innerHTML = "";
    
    // Choose 3 products as featured
    const featured = state.productsList.filter(p => p.featured).slice(0, 3);
    
    featured.forEach((product, idx) => {
      // Create Slide
      const slide = document.createElement("div");
      slide.className = `hero-slide ${idx === 0 ? "active" : ""}`;
      slide.innerHTML = `
        <div class="hero-bg-img" style="background-image: url('${product.image}');"></div>
        <div class="hero-content">
          <span class="hero-tag">Featured Drop</span>
          <h2 class="hero-title">${product.name}</h2>
          <p class="hero-desc">${product.description}</p>
          <a href="#product?id=${product.id}" class="btn btn-primary">
            <span>Discover Product</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
          </a>
        </div>
      `;
      container.appendChild(slide);

      // Create Dot
      const dot = document.createElement("div");
      dot.className = `hero-dot ${idx === 0 ? "active" : ""}`;
      dot.addEventListener("click", () => {
        goToSlide(idx);
        resetHeroSliderTimer();
      });
      dotsContainer.appendChild(dot);
    });
  }

  function goToSlide(slideIdx) {
    const slides = document.querySelectorAll(".hero-slide");
    const dots = document.querySelectorAll(".hero-dot");
    
    if (slides.length === 0) return;
    
    slides.forEach(slide => slide.classList.remove("active"));
    dots.forEach(dot => dot.classList.remove("active"));
    
    slides[slideIdx].classList.add("active");
    dots[slideIdx].classList.add("active");
  }

  function nextSlide() {
    const slides = document.querySelectorAll(".hero-slide");
    if (slides.length === 0) return;
    
    let activeIdx = 0;
    slides.forEach((slide, idx) => {
      if (slide.classList.contains("active")) activeIdx = idx;
    });

    const nextIdx = (activeIdx + 1) % slides.length;
    goToSlide(nextIdx);
  }

  function startHeroSliderAutoPlay() {
    sliderTimer = setInterval(nextSlide, 5000);
  }

  function resetHeroSliderTimer() {
    clearInterval(sliderTimer);
    startHeroSliderAutoPlay();
  }

  // --- HOME CATEGORIES & PRODUCTS ---
  function renderHomeCategories() {
    const container = document.getElementById("category-grid-container");
    if (!container) return;

    container.innerHTML = "";
    
    // Get unique categories and calculate product counts
    const counts = {};
    state.productsList.forEach(p => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    const categoryImages = {
      "Audio": "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400&auto=format&fit=crop&q=80",
      "Keyboards": "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=400&auto=format&fit=crop&q=80",
      "Smart Home": "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&auto=format&fit=crop&q=80",
      "Furniture": "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=400&auto=format&fit=crop&q=80",
      "Accessories": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&auto=format&fit=crop&q=80"
    };

    Object.keys(counts).forEach(catName => {
      const card = document.createElement("a");
      card.href = "#shop";
      card.className = "category-card";
      card.addEventListener("click", () => {
        // Pre-select this category in filters
        state.activeFilters.categories = [catName];
        // Render shop
      });

      card.innerHTML = `
        <div class="category-card-bg" style="background-image: url('${categoryImages[catName] || 'https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=400'}');"></div>
        <span class="category-name">${catName}</span>
        <span class="category-count">${counts[catName]} items</span>
      `;
      container.appendChild(card);
    });
  }

  function renderFeaturedProducts() {
    const container = document.getElementById("featured-grid-container");
    if (!container) return;

    container.innerHTML = "";
    
    const featured = state.productsList.filter(p => p.featured);
    featured.forEach(product => {
      const card = buildProductCardHTML(product);
      container.appendChild(card);
    });
  }

  function buildProductCardHTML(product) {
    const card = document.createElement("div");
    card.className = "product-card";
    
    const discount = product.oldPrice ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100) : 0;
    const badgeHTML = !product.inStock 
      ? `<span class="product-badge out">Sold Out</span>` 
      : (discount > 0 ? `<span class="product-badge">${discount}% OFF</span>` : "");

    const isWished = state.wishlist.includes(product.id);
    const wishlistClass = isWished ? "product-wishlist active" : "product-wishlist";
    const fillValue = isWished ? "var(--secondary)" : "none";

    // Generate Stars
    const fullStars = Math.floor(product.rating);
    let starsHTML = "";
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        starsHTML += `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      } else {
        starsHTML += `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      }
    }

    card.innerHTML = `
      ${badgeHTML}
      <button class="${wishlistClass}" data-id="${product.id}" aria-label="Add to wishlist">
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="${fillValue}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>
      </button>
      <div class="product-img-wrapper" onclick="window.location.hash='#product?id=${product.id}'" style="cursor: pointer;">
        <img class="product-img" src="${product.image}" alt="${product.name}" loading="lazy">
      </div>
      <div class="product-card-body">
        <span class="product-card-category">${product.category}</span>
        <h3 class="product-card-title" onclick="window.location.hash='#product?id=${product.id}'" style="cursor: pointer;">${product.name}</h3>
        <div class="product-rating">
          <span class="product-stars">${starsHTML}</span>
          <span>(${product.reviewsCount})</span>
        </div>
        <div class="product-card-footer">
          <div class="product-price-box">
            <span class="product-price">$${product.price}</span>
            ${product.oldPrice ? `<span class="product-old-price">$${product.oldPrice}</span>` : ""}
          </div>
          <button class="btn-add-cart-icon" data-id="${product.id}" aria-label="Add to Cart">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14"/><path d="M12 5v14"/>
            </svg>
          </button>
        </div>
      </div>
    `;

    // Click handler for Add to Cart Button
    card.querySelector(".btn-add-cart-icon").addEventListener("click", (e) => {
      e.stopPropagation();
      if (!product.inStock) {
        showToast("Sorry, this item is sold out.", "error");
        return;
      }
      addToCart(product.id);
    });

    // Wishlist click handler
    card.querySelector(".product-wishlist").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleWishlist(product.id);
    });

    return card;
  }

  // --- SHOP FILTER & RENDER ENGINE ---
  function renderShopCategoryFilters() {
    const list = document.getElementById("category-filter-list");
    if (!list) return;

    list.innerHTML = "";
    
    // Get unique categories
    const categories = [...new Set(state.productsList.map(p => p.category))];
    
    categories.forEach(cat => {
      const label = document.createElement("label");
      label.className = "filter-checkbox-label";
      
      const isChecked = state.activeFilters.categories.includes(cat);
      
      label.innerHTML = `
        <input type="checkbox" value="${cat}" class="filter-checkbox category-checkbox" ${isChecked ? "checked" : ""}>
        <span>${cat}</span>
      `;
      
      label.querySelector("input").addEventListener("change", (e) => {
        if (e.target.checked) {
          state.activeFilters.categories.push(cat);
        } else {
          state.activeFilters.categories = state.activeFilters.categories.filter(c => c !== cat);
        }
        renderShopProducts();
      });

      list.appendChild(label);
    });
  }

  function renderShopProducts() {
    const container = document.getElementById("shop-grid-container");
    if (!container) return;

    container.innerHTML = "";

    // Sync input checkboxes on catalog reload
    const categoryCheckboxes = document.querySelectorAll(".category-checkbox");
    categoryCheckboxes.forEach(cb => {
      cb.checked = state.activeFilters.categories.includes(cb.value);
    });

    // 1. FILTERING
    let filtered = state.productsList.filter(product => {
      // Search Match
      const query = state.activeFilters.search.toLowerCase();
      const matchSearch = product.name.toLowerCase().includes(query) || product.category.toLowerCase().includes(query);
      
      // Category Match
      const matchCategory = state.activeFilters.categories.length === 0 || state.activeFilters.categories.includes(product.category);
      
      // Price Match
      const matchPrice = product.price <= state.activeFilters.maxPrice;
      
      // Rating Match
      const matchRating = product.rating >= state.activeFilters.minRating;
      
      // Stock Match
      const matchStock = !state.activeFilters.excludeOutOfStock || product.inStock;

      return matchSearch && matchCategory && matchPrice && matchRating && matchStock;
    });

    // 2. SORTING
    if (state.currentSort === "price-asc") {
      filtered.sort((a,b) => a.price - b.price);
    } else if (state.currentSort === "price-desc") {
      filtered.sort((a,b) => b.price - a.price);
    } else if (state.currentSort === "rating-desc") {
      filtered.sort((a,b) => b.rating - a.rating);
    }

    // Set layout class
    container.className = `product-grid ${state.currentLayout}`;

    // 3. RENDERING
    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="shop-empty" style="grid-column: 1 / -1;">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/><line x1="8" x2="16" y1="12" y2="12"/>
          </svg>
          <h3>No Match Found</h3>
          <p style="margin-top: 10px;">Try lowering your price criteria or clearing search parameters.</p>
        </div>
      `;
    } else {
      filtered.forEach(product => {
        const card = buildProductCardHTML(product);
        container.appendChild(card);
      });
    }

    // Update Toolbar Counts
    document.getElementById("results-count-text").textContent = `Showing ${filtered.length} of ${state.productsList.length} products`;
    renderActiveFilterBadges();
  }

  function renderActiveFilterBadges() {
    const container = document.getElementById("active-filters-badges");
    if (!container) return;

    container.innerHTML = "";

    // Categories badges
    state.activeFilters.categories.forEach(cat => {
      const badge = createBadge(cat, () => {
        state.activeFilters.categories = state.activeFilters.categories.filter(c => c !== cat);
        renderShopProducts();
      });
      container.appendChild(badge);
    });

    // Max Price Badge if shifted from default 500
    if (state.activeFilters.maxPrice < 500) {
      const badge = createBadge(`Under $${state.activeFilters.maxPrice}`, () => {
        state.activeFilters.maxPrice = 500;
        const priceSlider = document.getElementById("price-slider");
        if (priceSlider) priceSlider.value = 500;
        document.getElementById("price-slider-val").textContent = `Max: $500`;
        renderShopProducts();
      });
      container.appendChild(badge);
    }

    // Min Rating Badge
    if (state.activeFilters.minRating > 0) {
      const badge = createBadge(`${state.activeFilters.minRating}+ Stars`, () => {
        state.activeFilters.minRating = 0;
        const defaultRadio = document.querySelector('input[name="rating-filter"][value="0"]');
        if (defaultRadio) defaultRadio.checked = true;
        renderShopProducts();
      });
      container.appendChild(badge);
    }

    // Search Badge
    if (state.activeFilters.search) {
      const badge = createBadge(`Search: "${state.activeFilters.search}"`, () => {
        state.activeFilters.search = "";
        document.getElementById("global-search").value = "";
        document.getElementById("sidebar-search").value = "";
        renderShopProducts();
      });
      container.appendChild(badge);
    }
  }

  function createBadge(text, onRemove) {
    const badge = document.createElement("div");
    badge.className = "filter-badge";
    badge.innerHTML = `
      <span>${text}</span>
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/>
      </svg>
    `;
    badge.querySelector("svg").addEventListener("click", onRemove);
    return badge;
  }

  function resetAllFilters() {
    state.activeFilters = {
      search: "",
      categories: [],
      maxPrice: 500,
      minRating: 0,
      excludeOutOfStock: false
    };

    // Reset controls
    document.getElementById("global-search").value = "";
    document.getElementById("sidebar-search").value = "";
    
    const priceSlider = document.getElementById("price-slider");
    if (priceSlider) priceSlider.value = 500;
    document.getElementById("price-slider-val").textContent = `Max: $500`;
    
    const defaultRadio = document.querySelector('input[name="rating-filter"][value="0"]');
    if (defaultRadio) defaultRadio.checked = true;

    const stockCheck = document.getElementById("stock-checkbox");
    if (stockCheck) stockCheck.checked = false;

    renderShopCategoryFilters();
    renderShopProducts();
    showToast("All filters cleared successfully.");
  }

  // --- PRODUCT DETAIL VIEW ENGINE ---
  function renderProductDetails(productId) {
    const container = document.getElementById("product-detail-container");
    if (!container) return;

    const product = state.productsList.find(p => p.id === productId);
    if (!product) {
      container.innerHTML = `<h2>Product not found.</h2>`;
      return;
    }

    // Default select option states
    state.selectedColor = product.colors && product.colors.length > 0 ? product.colors[0].name : null;
    state.selectedSize = product.sizes && product.sizes.length > 0 ? product.sizes[0].name : null;

    // Build star rating
    const fullStars = Math.floor(product.rating);
    let starsHTML = "";
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        starsHTML += `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      } else {
        starsHTML += `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`;
      }
    }

    // Build Colors Swatches HTML
    let colorsHTML = "";
    if (product.colors && product.colors.length > 0) {
      colorsHTML = `
        <div class="product-option-group">
          <div class="option-label">Color: <span id="selected-color-label" style="font-weight: 700; color: var(--primary);">${state.selectedColor}</span></div>
          <div class="color-swatches">
            ${product.colors.map((c, i) => `
              <button class="color-swatch-btn ${i === 0 ? 'active' : ''}" style="background-color: ${c.code};" data-color="${c.name}" aria-label="${c.name}"></button>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Build Sizes Swatches HTML
    let sizesHTML = "";
    if (product.sizes && product.sizes.length > 0) {
      sizesHTML = `
        <div class="product-option-group">
          <div class="option-label">Option: <span id="selected-size-label" style="font-weight: 700; color: var(--primary);">${state.selectedSize}</span></div>
          <div class="size-selectors">
            ${product.sizes.map((s, i) => `
              <button class="size-selector-btn ${i === 0 ? 'active' : ''}" data-size="${s.name}">${s.name}</button>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Build Features checklist
    let featuresHTML = "";
    if (product.features && product.features.length > 0) {
      featuresHTML = `
        <div class="detail-features-list">
          <h4 class="features-list-title">Key Specifications</h4>
          <div class="features-list-items">
            ${product.features.map(f => `
              <div class="features-list-item">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
                <span>${f}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    // Main layout output
    container.innerHTML = `
      <!-- Gallery Column -->
      <div class="product-gallery">
        <div class="product-gallery-main">
          <img src="${product.image}" id="main-product-detail-img" alt="${product.name}">
        </div>
        <div class="product-gallery-thumbs">
          <button class="thumb-btn active" data-url="${product.image}">
            <img src="${product.image}" alt="Thumb 1">
          </button>
          <button class="thumb-btn" data-url="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&q=80">
            <img src="https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&q=80" alt="Alternate view">
          </button>
          <button class="thumb-btn" data-url="https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&q=80">
            <img src="https://images.unsplash.com/photo-1484704849700-f032a568e944?w=400&q=80" alt="Detail view">
          </button>
        </div>
      </div>

      <!-- Info Column -->
      <div class="product-info-panel">
        <span class="product-detail-category">${product.category}</span>
        <h1 class="product-detail-title">${product.name}</h1>
        
        <div class="product-detail-rating">
          <span class="product-stars">${starsHTML}</span>
          <span>Verified Rating: ${product.rating} / 5.0 (${product.reviewsCount} customer reviews)</span>
        </div>

        <div class="product-detail-price-box">
          <span class="product-detail-price">$${product.price}</span>
          ${product.oldPrice ? `<span class="product-detail-old-price">$${product.oldPrice}</span>` : ""}
        </div>

        <p class="product-detail-desc">${product.description}</p>

        <!-- Variants -->
        ${colorsHTML}
        ${sizesHTML}

        <!-- Stepper & Add Cart actions -->
        <div class="product-detail-actions">
          <div class="quantity-picker">
            <button class="qty-btn" id="detail-qty-minus">-</button>
            <span class="qty-val" id="detail-qty-value">1</span>
            <button class="qty-btn" id="detail-qty-plus">+</button>
          </div>
          
          <button class="btn btn-primary btn-detail-cart" id="detail-add-cart-btn" ${!product.inStock ? "disabled" : ""}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            <span>${product.inStock ? "Add to Cart Collection" : "Sold Out"}</span>
          </button>
        </div>

        <!-- Spec checklist -->
        ${featuresHTML}
      </div>
    `;

    // Interactivity: Gallery Thumbnails Toggle
    const thumbs = container.querySelectorAll(".thumb-btn");
    thumbs.forEach(t => {
      t.addEventListener("click", (e) => {
        thumbs.forEach(btn => btn.classList.remove("active"));
        const currentBtn = e.currentTarget;
        currentBtn.classList.add("active");
        
        const newImgUrl = currentBtn.getAttribute("data-url");
        container.querySelector("#main-product-detail-img").src = newImgUrl;
      });
    });

    // Interactivity: Color swatch selector
    const colorSwatches = container.querySelectorAll(".color-swatch-btn");
    colorSwatches.forEach(swatch => {
      swatch.addEventListener("click", (e) => {
        colorSwatches.forEach(s => s.classList.remove("active"));
        const btn = e.currentTarget;
        btn.classList.add("active");
        
        state.selectedColor = btn.getAttribute("data-color");
        container.querySelector("#selected-color-label").textContent = state.selectedColor;
      });
    });

    // Interactivity: Size button selector
    const sizeBtns = container.querySelectorAll(".size-selector-btn");
    sizeBtns.forEach(szBtn => {
      szBtn.addEventListener("click", (e) => {
        sizeBtns.forEach(s => s.classList.remove("active"));
        const btn = e.currentTarget;
        btn.classList.add("active");
        
        state.selectedSize = btn.getAttribute("data-size");
        container.querySelector("#selected-size-label").textContent = state.selectedSize;
      });
    });

    // Interactivity: Quantity Pickers
    let currentQty = 1;
    const qtyVal = container.querySelector("#detail-qty-value");
    container.querySelector("#detail-qty-plus").addEventListener("click", () => {
      currentQty++;
      qtyVal.textContent = currentQty;
    });
    container.querySelector("#detail-qty-minus").addEventListener("click", () => {
      if (currentQty > 1) {
        currentQty--;
        qtyVal.textContent = currentQty;
      }
    });

    // Add to cart click
    container.querySelector("#detail-add-cart-btn").addEventListener("click", () => {
      addToCart(product.id, currentQty, state.selectedColor, state.selectedSize);
    });
  }

  // --- CART ENGINE ---
  function openCartDrawer() {
    cartOverlay.classList.add("active");
    cartDrawer.classList.add("active");
  }

  function closeCartDrawer() {
    cartOverlay.classList.remove("active");
    cartDrawer.classList.remove("active");
  }

  function addToCart(productId, qty = 1, color = null, size = null) {
    const product = state.productsList.find(p => p.id === productId);
    if (!product) return;

    // Check if matching item variant already in cart
    const existing = state.cart.find(item => 
      item.product.id === productId && 
      item.color === color && 
      item.size === size
    );

    if (existing) {
      existing.quantity += qty;
    } else {
      state.cart.push({
        product,
        quantity: qty,
        color,
        size
      });
    }

    saveCartState();
    
    // Animate cart badge
    cartBadge.classList.add("bump");
    setTimeout(() => cartBadge.classList.remove("bump"), 500);

    showToast(`Added ${qty}x ${product.name} to cart.`);
  }

  function updateCartUI() {
    const container = document.getElementById("cart-items-container");
    if (!container) return;

    container.innerHTML = "";

    let totalQty = 0;
    let subtotal = 0;

    if (state.cart.length === 0) {
      container.innerHTML = `
        <div class="empty-cart-state">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/>
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>
          </svg>
          <p>Your bag is empty.</p>
          <a href="#shop" class="btn btn-secondary" onclick="closeCartDrawer();">Explore shop</a>
        </div>
      `;
      document.getElementById("checkout-cta-btn").disabled = true;
    } else {
      document.getElementById("checkout-cta-btn").disabled = false;
      
      state.cart.forEach((item, index) => {
        totalQty += item.quantity;
        const itemCost = item.product.price * item.quantity;
        subtotal += itemCost;

        const variantText = [item.color, item.size].filter(v => v).join(" / ");

        const cartItemHTML = document.createElement("div");
        cartItemHTML.className = "cart-item";
        cartItemHTML.innerHTML = `
          <div class="cart-item-img">
            <img src="${item.product.image}" alt="${item.product.name}">
          </div>
          <div class="cart-item-info">
            <span class="cart-item-name">${item.product.name}</span>
            ${variantText ? `<span class="cart-item-meta">${variantText}</span>` : ""}
            <div class="cart-item-price-box">
              <span class="cart-item-price">$${itemCost}</span>
              <div class="cart-item-qty">
                <button class="cart-item-qty-btn minus" data-idx="${index}">&minus;</button>
                <span class="cart-item-qty-val">${item.quantity}</span>
                <button class="cart-item-qty-btn plus" data-idx="${index}">+</button>
              </div>
            </div>
          </div>
          <button class="remove-cart-item" data-idx="${index}" aria-label="Remove item">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
            </svg>
          </button>
        `;

        // Wire events
        cartItemHTML.querySelector(".cart-item-qty-btn.plus").addEventListener("click", () => {
          item.quantity++;
          saveCartState();
        });

        cartItemHTML.querySelector(".cart-item-qty-btn.minus").addEventListener("click", () => {
          if (item.quantity > 1) {
            item.quantity--;
          } else {
            state.cart.splice(index, 1);
          }
          saveCartState();
        });

        cartItemHTML.querySelector(".remove-cart-item").addEventListener("click", () => {
          state.cart.splice(index, 1);
          saveCartState();
          showToast("Item removed from cart.", "error");
        });

        container.appendChild(cartItemHTML);
      });
    }

    // Bill Calculations
    let discount = 0;
    if (state.promoApplied && PROMO_CODES[state.promoApplied]) {
      discount = subtotal * PROMO_CODES[state.promoApplied];
      document.getElementById("cart-discount-row").style.display = "flex";
      document.getElementById("cart-discount").textContent = `-$${discount.toFixed(2)}`;
    } else {
      document.getElementById("cart-discount-row").style.display = "none";
    }

    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.08;
    const grandTotal = taxableAmount + tax;

    // State cache
    state.discountAmount = discount;

    // Sync header badges
    cartBadge.textContent = totalQty;
    cartDrawerCount.textContent = totalQty;

    // Sync bill labels
    document.getElementById("cart-subtotal").textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById("cart-tax").textContent = `$${tax.toFixed(2)}`;
    document.getElementById("cart-total-bill").textContent = `$${grandTotal.toFixed(2)}`;
  }

  function applyPromoCode() {
    const code = document.getElementById("promo-code-input").value.trim().toUpperCase();
    if (!code) return;

    if (PROMO_CODES[code]) {
      state.promoApplied = code;
      updateCartUI();
      showToast(`Promo code "${code}" applied! Discount calculated.`);
    } else {
      showToast("Invalid promotion code", "error");
    }
  }

  // --- WISHLIST ENGINE ---
  function toggleWishlist(productId) {
    const idx = state.wishlist.indexOf(productId);
    if (idx > -1) {
      state.wishlist.splice(idx, 1);
      showToast("Removed from wishlist.", "error");
    } else {
      state.wishlist.push(productId);
      showToast("Item saved to wishlist!");
    }
    saveWishlistState();
    
    // Refresh current view cards to update hearts
    if (state.activeView === "home") {
      renderFeaturedProducts();
    } else if (state.activeView === "shop") {
      renderShopProducts();
    }
  }

  function updateWishlistUI() {
    const count = state.wishlist.length;
    wishlistBadge.textContent = count;
    wishlistBadge.style.display = count > 0 ? "flex" : "none";
  }

  // --- CHECKOUT WIZARD FLOW ---
  function initCheckoutWizard() {
    navigateCheckoutStep(1);

    // Populate order summary on right side
    const summaryList = document.getElementById("checkout-summary-items");
    summaryList.innerHTML = "";

    let subtotal = 0;
    state.cart.forEach(item => {
      const cost = item.product.price * item.quantity;
      subtotal += cost;

      const row = document.createElement("div");
      row.className = "summary-item";
      row.innerHTML = `
        <div class="summary-item-img">
          <img src="${item.product.image}" alt="${item.product.name}">
        </div>
        <div class="summary-item-info">
          <span class="summary-item-name">${item.product.name}</span>
          <span class="summary-item-qty">Qty: ${item.quantity}</span>
        </div>
        <span class="summary-item-price">$${cost}</span>
      `;
      summaryList.appendChild(row);
    });

    // Calculations
    const discount = state.discountAmount;
    if (discount > 0) {
      document.getElementById("checkout-discount-row").style.display = "flex";
      document.getElementById("checkout-discount").textContent = `-$${discount.toFixed(2)}`;
    } else {
      document.getElementById("checkout-discount-row").style.display = "none";
    }

    const tax = (subtotal - discount) * 0.08;
    const grandTotal = subtotal - discount + tax;

    document.getElementById("checkout-subtotal").textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById("checkout-tax").textContent = `$${tax.toFixed(2)}`;
    document.getElementById("checkout-grand-total").textContent = `$${grandTotal.toFixed(2)}`;
  }

  function navigateCheckoutStep(stepNum) {
    state.activeCheckoutStep = stepNum;

    // Forms switching
    const stepShipping = document.getElementById("form-step-shipping");
    const stepPayment = document.getElementById("form-step-payment");
    const stepReview = document.getElementById("form-step-review");

    stepShipping.classList.remove("active");
    stepPayment.classList.remove("active");
    stepReview.classList.remove("active");

    const line = document.getElementById("checkout-progress-line");
    
    // Header Nodes switching
    const nodes = {
      shipping: document.getElementById("step-node-shipping"),
      payment: document.getElementById("step-node-payment"),
      review: document.getElementById("step-node-review")
    };

    Object.keys(nodes).forEach(n => {
      nodes[n].classList.remove("active", "completed");
    });

    if (stepNum === 1) {
      stepShipping.classList.add("active");
      nodes.shipping.classList.add("active");
      line.style.width = "0%";
    } else if (stepNum === 2) {
      stepPayment.classList.add("active");
      nodes.shipping.classList.add("completed");
      nodes.payment.classList.add("active");
      line.style.width = "50%";
    } else if (stepNum === 3) {
      stepReview.classList.add("active");
      nodes.shipping.classList.add("completed");
      nodes.payment.classList.add("completed");
      nodes.review.classList.add("active");
      line.style.width = "100%";

      // Compile Review Page values
      const first = document.getElementById("shipping-first-name").value;
      const last = document.getElementById("shipping-last-name").value;
      const address = document.getElementById("shipping-address").value;
      const city = document.getElementById("shipping-city").value;
      const stateVal = document.getElementById("shipping-state").value;
      const zip = document.getElementById("shipping-zip").value;
      const cardNum = document.getElementById("card-number").value;

      document.getElementById("review-shipping-name").textContent = `${first} ${last}`;
      document.getElementById("review-shipping-address").textContent = address;
      document.getElementById("review-shipping-city").textContent = `${city}, ${stateVal} ${zip}`;
      document.getElementById("review-card-number").textContent = `Card ending in •••• ${cardNum.slice(-4)}`;
    }
  }

  function validateAndNextShipping() {
    let isValid = true;
    const inputs = [
      document.getElementById("shipping-first-name"),
      document.getElementById("shipping-last-name"),
      document.getElementById("shipping-address"),
      document.getElementById("shipping-city"),
      document.getElementById("shipping-state"),
      document.getElementById("shipping-zip")
    ];

    inputs.forEach(input => {
      input.classList.remove("error");
      if (!input.value.trim()) {
        input.classList.add("error");
        isValid = false;
      }
    });

    const email = document.getElementById("shipping-email");
    email.classList.remove("error");
    if (!email.value.trim() || !validateEmail(email.value)) {
      email.classList.add("error");
      isValid = false;
    }

    if (isValid) {
      navigateCheckoutStep(2);
    } else {
      showToast("Please fill out all required shipping fields properly.", "error");
    }
  }

  function validateAndNextPayment() {
    let isValid = true;
    const name = document.getElementById("card-name");
    const num = document.getElementById("card-number");
    const expiry = document.getElementById("card-expiry");
    const cvv = document.getElementById("card-cvv");

    [name, num, expiry, cvv].forEach(input => input.classList.remove("error"));

    if (!name.value.trim()) {
      name.classList.add("error");
      isValid = false;
    }
    if (num.value.replace(/\s+/g, '').length !== 16) {
      num.classList.add("error");
      isValid = false;
    }
    if (!expiry.value.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/)) {
      expiry.classList.add("error");
      isValid = false;
    }
    if (cvv.value.trim().length !== 3) {
      cvv.classList.add("error");
      isValid = false;
    }

    if (isValid) {
      navigateCheckoutStep(3);
    } else {
      showToast("Please review card details.", "error");
    }
  }

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  function handlePlaceOrder() {
    // Show spinner loader state on place order button
    const placeBtn = document.getElementById("place-order-btn");
    const originalText = placeBtn.innerHTML;
    placeBtn.disabled = true;
    placeBtn.innerHTML = `
      <svg class="spinner" style="animation: spin 1s linear infinite; margin-right: 8px;" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
      <span>Processing...</span>
    `;

    // Inline Spin keyframes injection if not present
    if (!document.getElementById("spin-style-keyframes")) {
      const style = document.createElement("style");
      style.id = "spin-style-keyframes";
      style.innerHTML = "@keyframes spin { to { transform: rotate(360deg); } }";
      document.head.appendChild(style);
    }

    setTimeout(() => {
      // Order metadata calculations
      const subtotal = state.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
      const discount = state.discountAmount;
      const tax = (subtotal - discount) * 0.08;
      const grandTotal = subtotal - discount + tax;
      const orderId = `AC-${Math.floor(10000 + Math.random() * 90000)}`;

      const newOrderObj = {
        id: orderId,
        customerName: `${document.getElementById("shipping-first-name").value} ${document.getElementById("shipping-last-name").value}`,
        email: document.getElementById("shipping-email").value,
        date: new Date().toISOString().split("T")[0],
        items: state.cart.map(item => ({
          name: item.product.name,
          qty: item.quantity,
          price: item.product.price,
          image: item.product.image
        })),
        subtotal,
        tax,
        discount,
        total: grandTotal,
        status: "processing"
      };

      // Add to state & local storage
      state.orders.unshift(newOrderObj);
      localStorage.setItem("auracart_orders", JSON.stringify(state.orders));

      // Cache order details for confirmation route view
      localStorage.setItem("auracart_last_order", JSON.stringify(newOrderObj));

      // Reset cart
      state.cart = [];
      state.promoApplied = null;
      state.discountAmount = 0;
      saveCartState();

      // Reset button
      placeBtn.innerHTML = originalText;
      placeBtn.disabled = false;

      // Navigate
      window.location.hash = "#confirmation";
      showToast("Order placed successfully!");
    }, 2000);
  }

  // --- ORDER CONFIRMATION VIEW RENDERING ---
  function renderConfirmationView() {
    const rawOrder = localStorage.getItem("auracart_last_order");
    if (!rawOrder) {
      window.location.hash = "#home";
      return;
    }

    const order = JSON.parse(rawOrder);
    
    document.getElementById("confirm-order-id").textContent = `#${order.id}`;
    document.getElementById("confirm-total-amount").textContent = `$${order.total.toFixed(2)}`;
    
    // Est delivery date
    const delivery = new Date();
    delivery.setDate(delivery.getDate() + 5);
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    document.getElementById("confirm-delivery-date").textContent = delivery.toLocaleDateString('en-US', options);
  }

  // --- USER PROFILE RENDER ---
  function renderProfileOrders() {
    const container = document.getElementById("order-history-list-container");
    if (!container) return;

    container.innerHTML = "";
    
    const userOrders = state.orders.filter(ord => ord.email === state.currentUser.email);
    
    if (userOrders.length === 0) {
      container.innerHTML = `<p style="color: var(--text-secondary); text-align: center; padding: 40px 0;">You have not placed any orders yet.</p>`;
      return;
    }

    userOrders.forEach(ord => {
      const card = document.createElement("div");
      card.className = "order-history-card";
      
      const itemsCount = ord.items.reduce((sum, i) => sum + i.qty, 0);

      card.innerHTML = `
        <div class="order-history-card-header">
          <div class="order-meta-info">
            <div>
              <span class="order-meta-label">ORDER ID</span>
              <span class="order-meta-val">#${ord.id}</span>
            </div>
            <div>
              <span class="order-meta-label">DATE PLACED</span>
              <span class="order-meta-val">${ord.date}</span>
            </div>
            <div>
              <span class="order-meta-label">TOTAL PAID</span>
              <span class="order-meta-val">$${ord.total.toFixed(2)}</span>
            </div>
          </div>
          <span class="order-status-badge ${ord.status}">${ord.status}</span>
        </div>
        <div class="order-history-card-body">
          ${ord.items.map(item => `
            <div class="order-history-product" style="margin-bottom: 12px; border-bottom: 1px solid var(--border-color); padding-bottom: 12px;">
              <img src="${item.image}" alt="${item.name}" class="order-product-img">
              <div class="order-product-details">
                <span class="order-product-name">${item.name}</span>
                <span class="order-product-meta">Qty: ${item.qty}</span>
              </div>
              <span class="order-product-price">$${item.price * item.qty}</span>
            </div>
          `).join('')}
        </div>
      `;
      container.appendChild(card);
    });
  }

  // --- ADMIN MODULE ENGINE ---
  function updateAdminStats() {
    // calculate total revenue
    const revenue = state.orders.reduce((sum, ord) => sum + ord.total, 0);
    document.getElementById("admin-revenue-val").textContent = `$${revenue.toFixed(2)}`;

    // sales count
    document.getElementById("admin-sales-val").textContent = `${state.orders.length} Orders`;

    // Catalog count
    document.getElementById("admin-catalog-count").textContent = `${state.productsList.length} Items`;
  }

  function renderAdminOrdersTable() {
    const tbody = document.getElementById("admin-orders-table-body");
    if (!tbody) return;

    tbody.innerHTML = "";

    state.orders.forEach(ord => {
      const row = document.createElement("tr");
      
      const badgeHTML = `<span class="order-status-badge ${ord.status}">${ord.status}</span>`;
      
      let actionBtnHTML = "";
      if (ord.status === "processing") {
        actionBtnHTML = `<button class="btn btn-secondary admin-ship-btn" style="padding: 6px 12px; font-size: 12px;" data-id="${ord.id}">Ship Order</button>`;
      } else {
        actionBtnHTML = `<span style="font-size: 12px; color: var(--text-muted); font-weight: 500;">No Action Required</span>`;
      }

      row.innerHTML = `
        <td style="font-weight: 700; color: var(--primary);">#${ord.id}</td>
        <td>
          <div class="admin-user-cell">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&auto=format&fit=crop&q=80" alt="Avatar" class="admin-user-avatar">
            <span>${ord.customerName}</span>
          </div>
        </td>
        <td>${ord.date}</td>
        <td>${badgeHTML}</td>
        <td style="font-weight: 700;">$${ord.total.toFixed(2)}</td>
        <td>${actionBtnHTML}</td>
      `;

      // bind button ship action
      const btn = row.querySelector(".admin-ship-btn");
      if (btn) {
        btn.addEventListener("click", () => {
          ord.status = "delivered";
          localStorage.setItem("auracart_orders", JSON.stringify(state.orders));
          showToast(`Order #${ord.id} marked as delivered.`);
          
          renderAdminOrdersTable();
          updateAdminStats();
        });
      }

      tbody.appendChild(row);
    });
  }

  function handleAdminCreateProduct(e) {
    const name = document.getElementById("new-product-name").value.trim();
    const category = document.getElementById("new-product-category").value;
    const price = parseFloat(document.getElementById("new-product-price").value);
    const oldPriceRaw = document.getElementById("new-product-oldprice").value;
    const oldPrice = oldPriceRaw ? parseFloat(oldPriceRaw) : null;
    const desc = document.getElementById("new-product-desc").value.trim();
    const imgInput = document.getElementById("new-product-image").value.trim();
    const image = imgInput || "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=800&auto=format&fit=crop&q=80";

    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    const newProd = {
      id,
      name,
      category,
      price,
      oldPrice,
      rating: 5.0, // default new rating
      reviewsCount: 0,
      description: desc,
      features: [
        "Premium crafted construction",
        "Includes standard manufacturer warranty",
        "Supports standard desktop accessories"
      ],
      image,
      colors: [{ name: "Standard Finish", code: "#888888" }],
      sizes: [],
      inStock: true,
      featured: false
    };

    // add to list
    state.productsList.push(newProd);
    
    // reset form
    document.getElementById("admin-product-form").reset();
    
    // close
    closeAdminModal();
    
    // refresh
    renderShopCategoryFilters();
    renderShopProducts();
    updateAdminStats();
    showToast(`Published "${name}" to store catalog.`);
  }

  // --- RUN APP ---
  init();

});
