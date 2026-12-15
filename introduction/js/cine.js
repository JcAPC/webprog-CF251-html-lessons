// Cinematography showreel: plays the shots one after another like a reel
(function () {
  const reel = document.getElementById("reel");
  if (!reel) return;
  const video = document.getElementById("reel-video");
  const bg = reel.querySelector(".reel-bg");
  const tc = document.getElementById("reel-tc");
  const no = document.getElementById("reel-no");
  const nameEl = document.getElementById("reel-name");
  const bar = document.getElementById("reel-bar");
  const items = Array.from(document.querySelectorAll(".rs-item"));
  const panel = reel.closest(".hobby-panel");
  let index = 0;

  function load(i, autoplay) {
    index = (i + items.length) % items.length;
    const it = items[index];
    items.forEach(function (x) { x.classList.toggle("active", x === it); });
    reel.classList.remove("cut");
    void reel.offsetWidth;
    reel.classList.add("cut");
    video.src = it.dataset.src;
    video.poster = it.querySelector("img").src;
    bg.style.backgroundImage = "url('" + it.querySelector("img").src + "')";
    no.textContent = "SHOT " + String(index + 1).padStart(2, "0");
    nameEl.textContent = it.dataset.name;
    nameEl.classList.remove("in");
    void nameEl.offsetWidth;
    nameEl.classList.add("in");
    if (autoplay) video.play().catch(function () {});
    const strip = it.parentElement;
    if (strip.scrollWidth > strip.clientWidth) {
      strip.scrollTo({ left: it.offsetLeft - (strip.clientWidth - it.offsetWidth) / 2, behavior: "smooth" });
    }
  }

  function pad(n) { return String(Math.floor(n)).padStart(2, "0"); }

  video.addEventListener("timeupdate", function () {
    const t = video.currentTime;
    tc.textContent = "00:" + pad(t / 60) + ":" + pad(t % 60) + ":" + pad((t % 1) * 30);
    if (video.duration) bar.style.width = (t / video.duration * 100) + "%";
  });

  video.addEventListener("ended", function () { load(index + 1, true); });

  items.forEach(function (it, i) {
    it.addEventListener("click", function () { load(i, true); });
  });

  // only play while the Cinematography tab is open and the reel is on screen
  function visible() {
    const r = reel.getBoundingClientRect();
    return panel.classList.contains("active") && r.bottom > 0 && r.top < window.innerHeight;
  }
  function sync() { visible() ? video.play().catch(function () {}) : video.pause(); }
  window.addEventListener("scroll", sync, { passive: true });
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ["class"] });

  load(0, false);
})();
