// Hobbies tabs: show only the panel of the clicked hobby
(function () {
  const tabs = document.querySelectorAll(".hobby-chip[data-hobby]");
  const panels = document.querySelectorAll(".hobby-panel");

  function open(name) {
    tabs.forEach(function (t) {
      const on = t.dataset.hobby === name;
      t.classList.toggle("active", on);
      t.setAttribute("aria-selected", on ? "true" : "false");
    });
    panels.forEach(function (p) {
      const on = p.dataset.panel === name;
      p.classList.toggle("active", on);
      p.querySelectorAll("video:not(#reel-video)").forEach(function (v) { on ? v.play().catch(function () {}) : v.pause(); });
    });
  }

  tabs.forEach(function (t) {
    t.addEventListener("click", function () { open(t.dataset.hobby); });
  });
})();

// Biking photos open in the full-screen viewer
(function () {
  const lightbox = document.getElementById("eg-lightbox");
  if (!lightbox) return;
  const lightImg = lightbox.querySelector("img");
  document.querySelectorAll(".bike-mosaic img").forEach(function (img) {
    img.addEventListener("click", function () {
      lightImg.src = img.src;
      lightImg.alt = img.alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
    });
  });
})();
