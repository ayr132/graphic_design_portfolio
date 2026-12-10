// Glass pill navigation: scroll state + full-screen mobile overlay menu.
(() => {
  const header = document.querySelector(".topbar");
  const toggle = document.querySelector(".nav-toggle");
  const overlay = document.getElementById("nav-overlay");

  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // One-off shine on the page's main button, like the original demo.
  const shineBtn = document.querySelector(".cta-row .iridescent.primary, .topbar .iridescent");
  if (shineBtn && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    setTimeout(() => shineBtn.classList.add("shine"), 500);
    setTimeout(() => shineBtn.classList.remove("shine"), 3000);
  }

  // Cards, hero image and CTA banner: 3D tilt + glare that follows the pointer (mouse/trackpad only).
  const canTilt =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (canTilt) {
    // [selector, max tilt in degrees]: large surfaces tilt less so they don't feel seasick.
    const TILT_TARGETS = [
      [".project-card, .service, .about-facts li, .project-lore--plain .lore-media", 8],
      // Hero/feature images, CTA banner, project galleries (carousel is built by gallery.js, which runs first)
      [".visual-card, .cta-banner, .bio-card, .about-feature-media, .carousel-viewport, .project-gallery:not(.carousel) > img", 3],
    ];
    TILT_TARGETS.forEach(([selector, MAX_TILT]) => document.querySelectorAll(selector).forEach((card) => {
      const glare = document.createElement("span");
      glare.className = "card-glare";
      glare.setAttribute("aria-hidden", "true");
      card.append(glare);

      card.addEventListener("pointermove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty("--rx", `${((0.5 - y) * MAX_TILT * 2).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${((x - 0.5) * MAX_TILT * 2).toFixed(2)}deg`);
        card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
        card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
        card.classList.add("is-tilting");
      });

      card.addEventListener("pointerleave", () => {
        card.classList.remove("is-tilting");
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    }));
  }

  if (!toggle || !overlay) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    overlay.classList.toggle("is-open", open);
    overlay.inert = !open;
    document.body.classList.toggle("nav-open", open);
  };

  setOpen(false);

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Close when a link is chosen or the empty glass area is tapped.
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay || event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && overlay.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Desktop layout has no overlay; reset if the window is widened while open.
  window.matchMedia("(min-width: 1121px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
})();
