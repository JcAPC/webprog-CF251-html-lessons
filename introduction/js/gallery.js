// E-ksena gallery: 3D coverflow with autoplay, swipe, keyboard and lightbox
(function () {
  // Keep the full-screen viewer directly under <body>. Inside a card it broke:
  // the card's hover lift (transform) made the fixed overlay jump and flicker.
  const lb = document.getElementById("eg-lightbox");
  if (lb && lb.parentElement !== document.body) document.body.appendChild(lb);

  const root = document.getElementById("eksena-gallery");
  if (!root) return;

  const slides = Array.from(root.querySelectorAll(".cf-slide"));
  const thumbs = Array.from(document.querySelectorAll(".cf-thumb"));
  const ambient = root.querySelector(".cf-ambient");
  const cap = document.getElementById("cf-cap");
  const tag = document.getElementById("cf-tag");
  const num = document.getElementById("cf-num");
  const bar = document.getElementById("cf-bar");
  const lightbox = document.getElementById("eg-lightbox");
  const lightImg = lightbox.querySelector("img");
  const total = slides.length;
  const DELAY = 4500;
  let index = 0;
  let timer = null;
  let paused = false;

  function layout() {
    const narrow = window.innerWidth < 768;
    slides.forEach(function (slide, i) {
      let off = i - index;
      if (off > total / 2) off -= total;
      if (off < -total / 2) off += total;
      const abs = Math.abs(off);
      const shift = narrow ? 62 : 48;
      slide.style.transform =
        "translate(-50%, -50%) translateX(" + off * shift + "%) " +
        "translateZ(" + (-abs * 160) + "px) rotateY(" + (-off * 38) + "deg) " +
        "scale(" + (abs === 0 ? 1 : 0.86) + ")";
      slide.style.zIndex = 100 - abs;
      slide.style.opacity = abs > 2 ? 0 : abs === 0 ? 1 : abs === 1 ? 0.55 : 0.2;
      slide.style.filter = abs === 0 ? "none" : "brightness(0.55) blur(" + abs + "px)";
      slide.style.pointerEvents = abs > 1 ? "none" : "auto";
      slide.classList.toggle("active", abs === 0);
    });
  }

  function go(i) {
    index = (i + total) % total;
    const s = slides[index];
    layout();
    ambient.style.backgroundImage = "url('" + s.querySelector("img").src + "')";
    cap.classList.remove("in");
    void cap.offsetWidth;
    cap.textContent = s.dataset.cap;
    cap.classList.add("in");
    tag.textContent = s.dataset.tag;
    tag.dataset.kind = s.dataset.tag;
    num.textContent = String(index + 1).padStart(2, "0");
    thumbs.forEach(function (t, k) { t.classList.toggle("active", k === index); });
    // scroll only the thumbnail strip sideways, never the page
    const at = thumbs[index];
    const strip = at ? at.parentElement : null;
    if (strip && strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: at.offsetLeft - (strip.clientWidth - at.offsetWidth) / 2, behavior: "smooth" });
    }
    restart();
  }

  function restart() {
    clearTimeout(timer);
    bar.style.transition = "none";
    bar.style.width = "0%";
    if (paused) return;
    void bar.offsetWidth;
    bar.style.transition = "width " + DELAY + "ms linear";
    bar.style.width = "100%";
    timer = setTimeout(function () { go(index + 1); }, DELAY);
  }

  function pause(p) {
    paused = p;
    root.classList.toggle("is-paused", p);
    restart();
  }

  slides.forEach(function (slide, i) {
    slide.addEventListener("click", function () {
      if (dragMoved) return;
      if (i !== index) { go(i); return; }
      lightImg.src = slide.querySelector("img").src;
      lightImg.alt = slide.dataset.cap;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      pause(true);
    });
  });

  thumbs.forEach(function (t, i) { t.addEventListener("click", function () { go(i); }); });
  root.querySelector(".cf-nav.prev").addEventListener("click", function () { go(index - 1); });
  root.querySelector(".cf-nav.next").addEventListener("click", function () { go(index + 1); });

  root.addEventListener("mouseenter", function () { pause(true); });
  let onScreen = false;
  root.addEventListener("mouseleave", function () { pause(!onScreen); });

  // swipe / drag
  let startX = null;
  let dragMoved = false;
  root.addEventListener("pointerdown", function (e) { startX = e.clientX; dragMoved = false; });
  root.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) {
      dragMoved = true;
      go(index + (dx < 0 ? 1 : -1));
      setTimeout(function () { dragMoved = false; }, 50);
    }
  });

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    pause(false);
  }
  lightbox.addEventListener("click", function (e) { if (e.target !== lightImg) closeLightbox(); });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && lightbox.classList.contains("open")) { closeLightbox(); return; }
    const r = root.getBoundingClientRect();
    if (lightbox.classList.contains("open") || r.top > window.innerHeight || r.bottom < 0) return;
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  });

  // only autoplay while the gallery is on screen
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        onScreen = en.isIntersecting;
        if (onScreen) root.classList.add("shown");
        if (!root.matches(":hover")) pause(!onScreen);
      });
    }, { threshold: 0.3 }).observe(root);
  } else {
    onScreen = true;
    root.classList.add("shown");
  }

  window.addEventListener("resize", layout);
  go(0);
})();
