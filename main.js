// SLwaY — order builder, open/closed status, reveal on scroll.
const PHONE = "94775545930";
const lkr = (n) => "LKR " + n.toLocaleString("en-US");

/* ---------- Order builder ---------- */
const cart = {};
const products = document.querySelectorAll(".product");
const linesEl = document.getElementById("orderLines");
const totalEl = document.getElementById("orderTotal");
const orderBtn = document.getElementById("orderBtn");
const quickCount = document.getElementById("quickCount");
const quickOrder = document.getElementById("quickOrder");

products.forEach((card) => {
  const { id, name, price } = card.dataset;
  const out = card.querySelector("output");
  cart[id] = { name, price: Number(price), qty: 0 };

  card.querySelectorAll("button[data-step]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = cart[id];
      item.qty = Math.max(0, Math.min(99, item.qty + Number(btn.dataset.step)));
      out.textContent = item.qty;
      card.classList.toggle("is-picked", item.qty > 0);
      render();
    });
  });
});

function render() {
  const items = Object.values(cart).filter((i) => i.qty > 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  linesEl.innerHTML = items.length
    ? items.map((i) => `<li><span>${i.qty} × ${i.name}</span><span>${lkr(i.qty * i.price)}</span></li>`).join("")
    : '<li class="order__empty">Add a bottle to start.</li>';
  totalEl.textContent = lkr(total);

  const msg = [
    "Hi SLwaY! I'd like to order:",
    ...items.map((i) => `• ${i.qty} × ${i.name} (${lkr(i.qty * i.price)})`),
    `Total: ${lkr(total)} + delivery`,
    "",
    "Name: ",
    "Delivery address: ",
  ].join("\n");
  const href = `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;

  orderBtn.href = href;
  orderBtn.classList.toggle("is-disabled", !items.length);
  orderBtn.setAttribute("aria-disabled", String(!items.length));

  quickCount.textContent = count ? count : "";
  if (count) {
    quickOrder.href = href;
    quickOrder.target = "_blank";
    quickOrder.rel = "noopener";
  } else {
    quickOrder.href = "#shop";
    quickOrder.removeAttribute("target");
  }
}

/* ---------- Open / closed (Asia/Colombo, 6:30–21:00 daily) ---------- */
(function openStatus() {
  const el = document.getElementById("openStatus");
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Colombo", hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour").value);
  const m = Number(parts.find((p) => p.type === "minute").value);
  const mins = h * 60 + m;
  const open = mins >= 6 * 60 + 30 && mins < 21 * 60;
  el.textContent = open ? "Open now" : "Closed now";
  el.classList.add(open ? "is-open" : "is-closed");
})();

document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Reveal on scroll ---------- */
if ("IntersectionObserver" in window) {
  const targets = document.querySelectorAll(".section__head, .product, .step, .timeline li, .gallery__grid img, .visit__map");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px" });
  targets.forEach((t, i) => {
    t.classList.add("reveal");
    t.style.transitionDelay = `${(i % 4) * 70}ms`;
    io.observe(t);
  });
}
