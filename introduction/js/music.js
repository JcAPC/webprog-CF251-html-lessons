// Mini music player: plays a YouTube video's audio with custom controls.
// To change the song, paste the YouTube video ID (the part after "v=") below.
const YT_VIDEO_ID = "PASTE_VIDEO_ID_HERE";

let ytPlayer = null;
let ytReady = false;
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
        ytPlayer.setVolume(Number(volume.value));
      },
      onStateChange: function (e) {
        setPlayingUI(e.data === YT.PlayerState.PLAYING);
      }
    }
  });
}

playBtn.addEventListener("click", function () {
  if (!ytReady) return;
  if (ytPlayer.getPlayerState() === YT.PlayerState.PLAYING) {
    ytPlayer.pauseVideo();
  } else {
    ytPlayer.playVideo();
  }
});

volume.addEventListener("input", function () {
  const v = Number(volume.value);
  updateVolIcon(v);
  if (ytReady) ytPlayer.setVolume(v);
});

volIcon.addEventListener("click", function () {
  volume.value = volume.value > 0 ? 0 : 60;
  volume.dispatchEvent(new Event("input"));
});

updateVolIcon(Number(volume.value));

const tag = document.createElement("script");
tag.src = "https://www.youtube.com/iframe_api";
document.head.appendChild(tag);
