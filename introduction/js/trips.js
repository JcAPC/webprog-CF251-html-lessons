// Road trip cards: auto crossfade slideshow + click to open full screen
(function () {
  const lightbox = document.getElementById("eg-lightbox");
  if (lightbox && lightbox.parentElement !== document.body) document.body.appendChild(lightbox);
  const lightImg = lightbox ? lightbox.querySelector("img") : null;

  document.querySelectorAll(".trip-slides").forEach(function (box) {
    const imgs = Array.from(box.querySelectorAll(".ts-img"));
    const dots = Array.from(box.querySelectorAll(".ts-dot"));
    const wait = Number(box.dataset.interval) || 3200;
    let i = 0;
    let timer = null;

    function show(n) {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) { im.classList.toggle("on", k === i); });
      dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
    }

    function start() { stop(); if (imgs.length < 2) return; timer = setInterval(function () { show(i + 1); }, wait); }
    function stop() { clearInterval(timer); }

    dots.forEach(function (d, k) {
      d.addEventListener("click", function (e) { e.stopPropagation(); show(k); start(); });
    });

    box.addEventListener("click", function () {
      if (!lightbox || imgs[i].tagName === "VIDEO") return;
      lightImg.src = imgs[i].src;
      lightImg.alt = imgs[i].alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    });

    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", start);
    start();
  });
})();
