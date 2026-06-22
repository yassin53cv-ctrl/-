(() => {
  // app.js
  (() => {
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = String((/* @__PURE__ */ new Date()).getFullYear());
    const burger = $(".burger");
    const mobileNav = $(".mobile-nav");
    if (burger && mobileNav) {
      burger.addEventListener("click", () => {
        const isOpen = mobileNav.classList.toggle("is-open");
        burger.setAttribute("aria-expanded", String(isOpen));
        mobileNav.setAttribute("aria-hidden", String(!isOpen));
      });
      $$(".mobile-nav a").forEach((a) => {
        a.addEventListener("click", () => {
          mobileNav.classList.remove("is-open");
          burger.setAttribute("aria-expanded", "false");
          mobileNav.setAttribute("aria-hidden", "true");
        });
      });
    }
    const topbar = document.querySelector(".topbar");
    if (topbar) {
      const onScroll = () => {
        const elevated = window.scrollY > 10;
        topbar.style.boxShadow = elevated ? "0 18px 60px rgba(36,23,15,.12)" : "none";
        topbar.style.borderBottomColor = elevated ? "rgba(36,23,15,.14)" : "rgba(36,23,15,.08)";
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
    const revealEls = $$(".reveal");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      }, { root: null, threshold: 0.14 });
      revealEls.forEach((el) => io.observe(el));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
    const toast = document.querySelector(".toast");
    let toastT = null;
    function showToast(msg) {
      if (!toast) return;
      const msgEl = $(".toast__msg", toast);
      if (msgEl) msgEl.textContent = msg;
      toast.hidden = false;
      clearTimeout(toastT);
      toastT = setTimeout(() => {
        toast.hidden = true;
      }, 1800);
    }
    const CART_KEY = "aurum_cart_v1";
    const cartItemsEl = $("[data-cart-items]");
    const cartCountEl = $("[data-cart-count]");
    const cartSubtotalEl = $("[data-cart-subtotal]");
    const cartTotalEl = $("[data-cart-total]");
    const products = /* @__PURE__ */ new Map([
      ["golden", { id: "golden", name: "Golden Hour", price: 36 }],
      ["quiet", { id: "quiet", name: "Quiet Linen", price: 34 }],
      ["cedar", { id: "cedar", name: "Cedar Fig", price: 38 }],
      ["amber", { id: "amber", name: "Amber Veil", price: 39 }],
      ["rosewood", { id: "rosewood", name: "Rosewood Bloom", price: 37 }],
      ["spiced", { id: "spiced", name: "Spiced Fig", price: 35 }],
      ["milk", { id: "milk", name: "Milk & Honey", price: 40 }]
    ]);
    function inferProductId(btn) {
      const card = btn.closest("[data-product]");
      if (!card) return null;
      const cards = $$("[data-product]");
      const idx = cards.indexOf(card);
      const order = ["golden", "quiet", "cedar", "amber", "rosewood", "spiced", "milk"];
      return order[idx] || null;
    }
    function readCart() {
      try {
        const raw = localStorage.getItem(CART_KEY);
        if (!raw) return {};
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === "object" ? parsed : {};
      } catch {
        return {};
      }
    }
    function writeCart(cart) {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }
    function renderCart() {
      const cart = readCart();
      const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
      if (!cartItemsEl) return;
      if (entries.length === 0) {
        cartItemsEl.innerHTML = '<div class="cart-empty">Your cart is empty \u2014 add a candle to begin.</div>';
      } else {
        cartItemsEl.innerHTML = entries.map(([id, qty]) => {
          const p = products.get(id);
          if (!p) return "";
          return `
          <div class="cart-item">
            <div class="cart-item__left">
              <div class="cart-thumb" aria-hidden="true"></div>
              <div>
                <div class="cart-item__name">${p.name}</div>
                <div class="cart-item__sub">Handcrafted \u2022 45\u201355 hours</div>
              </div>
            </div>
            <div class="cart-item__right">
              <div class="cart-item__price">$${p.price}</div>
              <div class="cart-item__qty">Qty: ${qty}</div>
            </div>
          </div>
        `;
        }).join("");
      }
      const subtotal = entries.reduce((sum, [id, qty]) => {
        const p = products.get(id);
        return sum + (p ? p.price * qty : 0);
      }, 0);
      const itemsCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
      if (cartCountEl) cartCountEl.textContent = `${itemsCount} item${itemsCount === 1 ? "" : "s"}`;
      if (cartSubtotalEl) cartSubtotalEl.textContent = `$${subtotal}`;
      if (cartTotalEl) cartTotalEl.textContent = `$${subtotal}`;
    }
    $$("[data-add-to-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = inferProductId(btn);
        if (!id) return;
        const cart = readCart();
        cart[id] = (cart[id] || 0) + 1;
        writeCart(cart);
        renderCart();
        showToast("Added to cart");
        const checkout = document.getElementById("checkout");
        if (checkout) {
          const top = checkout.getBoundingClientRect().top + window.scrollY;
          const current = window.scrollY;
          if (current < top - 200) {
            window.scrollTo({ top, behavior: "smooth" });
          }
        }
      });
    });
    renderCart();
    const form = $("#checkoutForm");
    if (form) {
      const payMethodEl = $("#payMethod", form);
      const getPayMethod = () => {
        const v = payMethodEl ? payMethodEl.value : window.payMethod || "instagram";
        return String(v || "instagram").toLowerCase();
      };
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const method = getPayMethod();
        if (method === "vodafone") {
          showToast("Redirecting to Vodafone Cash payment (demo)");
          try {
            localStorage.removeItem(CART_KEY);
          } catch {
          }
          renderCart();
          if (!form.reportValidity()) return;
          const fd = new FormData(form);
          const name = fd.get("name") || "";
          const email = fd.get("email") || "";
          const address = fd.get("address") || "";
          const delivery = fd.get("delivery") || "";
          const cart = readCart();
          const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
          let subtotal = 0;
          for (const [id, qty] of entries) {
            const p = products.get(id);
            if (p) subtotal += p.price * qty;
          }
          const total = subtotal;
          showToast("Redirecting to Vodafone Cash payment...");
          fetch("/api/orders/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name,
              email,
              address,
              delivery,
              total
            })
          }).then(async (r) => {
            const data = await r.json();
            if (!r.ok) throw new Error(data.detail || "Failed to create order");
            const orderId = data.order_id;
            if (!orderId) throw new Error("Missing order_id");
            window.location.href = `/payment/${orderId}`;
          }).catch((err) => {
            showToast(String(err.message || err));
          });
          return;
          return;
        }
        showToast("Order placed (demo)");
        try {
          localStorage.removeItem(CART_KEY);
        } catch {
        }
        renderCart();
      });
    }
    const newsletter = $("#newsletterForm");
    if (newsletter) {
      newsletter.addEventListener("submit", (e) => {
        e.preventDefault();
        showToast("Welcome to Aurum (demo)");
        newsletter.reset();
      });
    }
    const tiltEls = $$("[data-tilt]");
    const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function clamp(v, min, max) {
      return Math.max(min, Math.min(max, v));
    }
    function setupTilt(el) {
      const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      if (prefersReduced || coarse) return;
      let raf = null;
      let targetX = 0, targetY = 0;
      let currentX = 0, currentY = 0;
      const set = () => {
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        el.style.transform = `perspective(900px) rotateX(${(-currentY).toFixed(2)}deg) rotateY(${currentX.toFixed(2)}deg)`;
        raf = requestAnimationFrame(set);
      };
      el.addEventListener("pointerenter", () => {
        if (!raf) raf = requestAnimationFrame(set);
      });
      el.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        if (raf) cancelAnimationFrame(raf);
        raf = null;
        el.style.transform = "";
      });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        targetX = clamp((px - 0.5) * 18, -12, 12);
        targetY = clamp((py - 0.5) * 16, -10, 10);
      });
    }
    tiltEls.forEach(setupTilt);
    const g1 = document.querySelector(".ambient__glow--1");
    const g2 = document.querySelector(".ambient__glow--2");
    const g3 = document.querySelector(".ambient__glow--3");
    if (!prefersReduced && (g1 || g2 || g3)) {
      let t = 0;
      const onMove = (e) => {
        const x = e.clientX / window.innerWidth - 0.5;
        const y = e.clientY / window.innerHeight - 0.5;
        t++;
        const tick = t;
        requestAnimationFrame(() => {
          if (tick !== t) return;
          if (g1) g1.style.transform = `translate3d(${x * 18}px, ${y * 12}px, 0)`;
          if (g2) g2.style.transform = `translate3d(${x * -14}px, ${y * 16}px, 0)`;
          if (g3) g3.style.transform = `translate3d(${x * 10}px, ${y * -14}px, 0)`;
        });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
    }
  })();
})();
