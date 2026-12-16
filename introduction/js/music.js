// Mini music player: plays a YouTube video's audio with custom controls.
// To change the song, paste the YouTube video ID (the part after "v=") below.
const YT_VIDEO_ID = "MyO6o0vs3To";

let ytPlayer = null;
let ytReady = false;

// Fades: the song fades in when it starts, fades out when paused,
// and fades out/in around the loop point. FADE = seconds of each fade.
const FADE = 2;
let fadeMul = 1;      // 0..1, animated on play/pause
let fadeAnim = null;
let ticker = null;

function animateFade(to, ms, done) {
  cancelAnimationFrame(fadeAnim);
  const from = fadeMul;
  const start = performance.now();
  function step(now) {
    const k = Math.min(1, (now - start) / ms);
    fadeMul = from + (to - from) * k;
    applyVolume();
    if (k < 1) fadeAnim = requestAnimationFrame(step);
    else if (done) done();
  }
  fadeAnim = requestAnimationFrame(step);
}

function applyVolume() {
  if (!ytReady) return;
  let edge = 1;
  const t = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
  const d = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
  if (d > FADE * 2) edge = Math.max(0, Math.min(1, t / FADE, (d - t) / FADE));
  ytPlayer.setVolume(Math.round(Number(volume.value) * fadeMul * edge));
}
const playerEl = document.getElementById("music-player");
const playBtn = document.getElementById("mp-play");
const volume = document.getElementById("mp-volume");
const volIcon = document.getElementById("mp-vol-icon");

function setPlayingUI(isPlaying) {
  playerEl.classList.toggle("is-playing", isPlaying);
  playBtn.innerHTML = isPlaying ? '<i class="bi bi-pause-fill"></i>' : '<i class="bi bi-play-fill"></i>';
  playBtn.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
}

function updateVolIcon(v) {
  volIcon.className = "bi " + (v == 0 ? "bi-volume-mute-fill" : v < 50 ? "bi-volume-down-fill" : "bi-volume-up-fill");
  volume.style.setProperty("--fill", v + "%");
}

// Called automatically by the YouTube IFrame API
function onYouTubeIframeAPIReady() {
  ytPlayer = new YT.Player("mp-yt", {
    height: "1",
    width: "1",
    videoId: YT_VIDEO_ID,
    playerVars: { controls: 0, loop: 1, playlist: YT_VIDEO_ID, playsinline: 1 },
    events: {
      onReady: function () {
        ytReady = true;
        ytPlayer.setVolume(0);
        tryAutoplay();
      },
      onStateChange: function (e) {
        const playing = e.data === YT.PlayerState.PLAYING;
        setPlayingUI(playing);
        clearInterval(ticker);
        if (playing) ticker = setInterval(applyVolume, 100);
      }
    }
  });
}

// Autoplay. Browsers only allow sound after the visitor has interacted with
// the page, but they do allow a MUTED video to autoplay. So:
//  1. as soon as the player is ready, start the song muted (always allowed)
//  2. on the visitor's first click / tap / key press anywhere, unmute and fade in
// If the browser happens to allow sound right away, it simply plays with sound.
let userPaused = false;
let wantSound = false;   // set by the first interaction, even if it comes before the player is ready
let hasSound = false;

function startMuted() {
  if (!ytReady || userPaused) return;
  ytPlayer.mute();
  ytPlayer.playVideo();
}

function turnSoundOn() {
  if (!ytReady || userPaused || hasSound) return;
  hasSound = true;
  playerEl.classList.remove("needs-tap");
  fadeMul = 0;
  ytPlayer.setVolume(0);
  ytPlayer.unMute();
  if (ytPlayer.getPlayerState() !== YT.PlayerState.PLAYING) ytPlayer.playVideo();
  animateFade(1, 2000);
}

function onFirstInteraction(e) {
  if (e && playBtn.contains(e.target)) return; // the play button handles itself
  removeInteractionListeners();
  wantSound = true;
  turnSoundOn();
}

function removeInteractionListeners() {
  ["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
    document.removeEventListener(ev, onFirstInteraction, true);
  });
}

// listen right away, so a click before the player has loaded still counts
["pointerdown", "keydown", "touchstart"].forEach(function (ev) {
  document.addEventListener(ev, onFirstInteraction, true);
});
playerEl.classList.add("needs-tap");

function tryAutoplay() {
  if (wantSound) { turnSoundOn(); return; }
  // try with sound first; if the browser blocks it, fall back to muted autoplay
  fadeMul = 0;
  ytPlayer.setVolume(0);
  ytPlayer.unMute();
  ytPlayer.playVideo();
  setTimeout(function () {
    if (hasSound) return;
    if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
      hasSound = true;
      removeInteractionListeners();
      playerEl.classList.remove("needs-tap");
      animateFade(1, 2000);
    } else {
      startMuted();
    }
  }, 900);
}

playBtn.addEventListener("click", function () {
  removeInteractionListeners();
  playerEl.classList.remove("needs-tap");
  if (!ytReady) return;
  if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING && !hasSound) {
    turnSoundOn();
    return;
  }
  if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
    // fade out, then pause
    userPaused = true;
    animateFade(0, 1500, function () { ytPlayer.pauseVideo(); });
  } else {
    // start silent, then fade in
    userPaused = false;
    hasSound = true;
    fadeMul = 0;
    ytPlayer.setVolume(0);
    ytPlayer.unMute();
    ytPlayer.playVideo();
    animateFade(1, 2000);
  }
});

volume.addEventListener("input", function () {
  const v = Number(volume.value);
  updateVolIcon(v);
  applyVolume();
});

volIcon.addEventListener("click", function () {
  volume.value = volume.value > 0 ? 0 : 60;
  volume.dispatchEvent(new Event("input"));
});

updateVolIcon(Number(volume.value));

const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(tag);
