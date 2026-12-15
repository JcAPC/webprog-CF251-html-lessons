// E-ksena gallery: tabs, thumbnails, prev/next, lightbox
(function () {
  const gallery = document.getElementById("eksena-gallery");
  if (!gallery) return;

  const mainImg = document.getElementById("eg-main");
  const caption = document.getElementById("eg-cap");
  const tabs = gallery.querySelectorAll(".eg-tab");
  const thumbs = Array.from(gallery.querySelectorAll(".eg-thumb"));
  const lightbox = document.getElementById("eg-lightbox");
  const lightImg = lightbox.querySelector("img");
  let currentSet = "live";
  let index = 0;

  function visibleThumbs() {
    return thumbs.filter(function (t) { return t.dataset.set === currentSet; });
  }

  function show(i) {
    const list = visibleThumbs();
    index = (i + list.length) % list.length;
    const t = list[index];
    mainImg.classList.add("fade");
    setTimeout(function () {
      mainImg.src = t.dataset.src;
      mainImg.alt = t.dataset.cap;
      caption.textContent = t.dataset.cap;
      mainImg.classList.remove("fade");
    }, 150);
    thumbs.forEach(function (x) { x.classList.toggle("active", x === t); });
  }

  function setTab(set) {
    currentSet = set;
    tabs.forEach(function (tab) { tab.classList.toggle("active", tab.dataset.set === set); });
    thumbs.forEach(function (t) { t.hidden = t.dataset.set !== set; });
    show(0);
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { setTab(tab.dataset.set); });
  });

  thumbs.forEach(function (t) {
    t.addEventListener("click", function () { show(visibleThumbs().indexOf(t)); });
  });

  gallery.querySelector(".eg-nav.prev").addEventListener("click", function () { show(index - 1); });
  gallery.querySelector(".eg-nav.next").addEventListener("click", function () { show(index + 1); });

  mainImg.addEventListener("click", function () {
    lightImg.src = mainImg.src;
    lightImg.alt = mainImg.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  });

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  lightbox.addEventListener("click", function (e) {
    if (e.target !== lightImg) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeLightbox();
    if (lightbox.classList.contains("open")) return;
    const rect = gallery.getBoundingClientRect();
    const onScreen = rect.top < window.innerHeight && rect.bottom > 0;
    if (!onScreen) return;
    if (e.key === "ArrowRight") show(index + 1);
    if (e.key === "ArrowLeft") show(index - 1);
  });

  setTab("live");
})();
