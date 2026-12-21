// arosearc: the only script on the site. It runs the Share button and the play button on song pages.
// Pages work fully without it: the Share button stays hidden and the plain audio bar stays visible.
(function () {
  var MESSAGE =
    "Hey, this is a pretty cool new way of listening to personalized music I thought you might like:";

  var buttons = document.querySelectorAll("[data-share]");
  for (var i = 0; i < buttons.length; i++) {
    (function (button) {
      button.hidden = false;
      button.addEventListener("click", function () {
        // Share the plain public address of this page. location.pathname never
        // includes anything after a # sign, so a holder token is never shared.
        var url = location.origin + location.pathname;
        var full = MESSAGE + " " + url;

        if (navigator.share) {
          navigator.share({ text: MESSAGE, url: url }).catch(function () {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(full).then(
            function () {
              var original = button.textContent;
              button.textContent = "Message copied";
              setTimeout(function () { button.textContent = original; }, 2500);
            },
            function () { window.prompt("Copy this message:", full); }
          );
        } else {
          window.prompt("Copy this message:", full);
        }
      });
    })(buttons[i]);
  }
})();


// The play button laid over the album cover. Without this script the page shows the browser's own audio bar.
(function () {
  var box = document.querySelector("[data-player]");
  var audio = document.querySelector("audio[data-audio]");
  if (!box || !audio) return;
  var btn = box.querySelector("[data-play]"), seek = box.querySelector("[data-seek]");
  var now = box.querySelector("[data-now]"), total = box.querySelector("[data-total]");
  var dragging = false;

  function fmt(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }
  function paint() {
    var d = audio.duration, frac = d > 0 ? audio.currentTime / d : 0;
    now.textContent = fmt(audio.currentTime);
    if (!dragging) seek.value = Math.round(frac * 1000);
    seek.style.setProperty("--p", (frac * 100) + "%");
  }
  function state() {
    var playing = !audio.paused && !audio.ended;
    box.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-label", playing ? "Pause" : "Play");
  }

  box.hidden = false;
  audio.removeAttribute("controls");
  audio.hidden = true;

  btn.addEventListener("click", function () {
    if (audio.paused) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } else { audio.pause(); }
  });
  audio.addEventListener("play", state);
  audio.addEventListener("pause", state);
  audio.addEventListener("ended", function () { state(); paint(); });
  audio.addEventListener("timeupdate", paint);
  audio.addEventListener("loadedmetadata", function () { if (isFinite(audio.duration)) total.textContent = fmt(audio.duration); paint(); });
  seek.addEventListener("pointerdown", function () { dragging = true; });
  seek.addEventListener("pointerup", function () { dragging = false; });
  seek.addEventListener("input", function () {
    if (audio.duration > 0) { audio.currentTime = (seek.value / 1000) * audio.duration; }
    seek.style.setProperty("--p", (seek.value / 10) + "%");
  });
  seek.addEventListener("change", function () { dragging = false; });

  // Lock-screen and headphone controls, with the album art.
  if ("mediaSession" in navigator && window.MediaMetadata) {
    var h1 = document.querySelector("h1"), cover = document.querySelector(".cover");
    navigator.mediaSession.metadata = new MediaMetadata({
      title: h1 ? h1.textContent : "arosearc",
      artist: "arosearc",
      album: "arosearc",
      artwork: cover ? [{ src: cover.src, sizes: "1200x1200", type: "image/jpeg" }] : []
    });
    navigator.mediaSession.setActionHandler("play", function () { audio.play(); });
    navigator.mediaSession.setActionHandler("pause", function () { audio.pause(); });
  }
  state(); paint();
})();
