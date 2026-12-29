
// Set this to "assets/intro.mp3" after adding the composer's own music.
// Leave it empty for a silent visual preview.
const INTRO_TRACK = "assets/music/Unit-Escaping.mp3";
const hero = document.querySelector(".hero");
const audio = document.querySelector("#intro-audio");
const enter = document.querySelector("#enter");
const skip = document.querySelector("#skip");
const sound = document.querySelector(".sound-toggle");
const replay = document.querySelector(".replay");
const titleLink = document.querySelector(".work-link");

if (INTRO_TRACK) {
  audio.src = INTRO_TRACK;
  sound.hidden = false;
  audio.volume = 0.65;
  audio.addEventListener("play", updateSound);
  audio.addEventListener("pause", updateSound);
  audio.addEventListener("ended", updateSound);
}

function updateSound() {
  sound.textContent = audio.paused ? "Sound off" : "Sound on";
  sound.setAttribute("aria-pressed", String(!audio.paused));
}

// Start the visuals when the audio is actually ready to play.
const INTRO_START = 236; // 3:56 in Unit Escaping
const INTRO_VISUAL_DURATION = 8500;
const skipAnimation = document.querySelector("#skip-animation");
let introRun = 0;
let cinematicTimer;

function start(cinematic) {
  const run = ++introRun;
  clearTimeout(cinematicTimer);
  hero.classList.remove("cinematic", "preparing");
  skipAnimation.hidden = true;
  if (INTRO_TRACK) {
    audio.pause();
    audio.currentTime = INTRO_START;
  }
  let revealed = false;

  function reveal() {
    if (run !== introRun || revealed) return;
    revealed = true;
    hero.classList.remove("preparing");
    hero.classList.add("ready");
    void hero.offsetWidth;
    if (cinematic && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      hero.classList.add("cinematic");
      skipAnimation.hidden = false;
      cinematicTimer = setTimeout(() => {
        if (run === introRun) skipAnimation.hidden = true;
      }, INTRO_VISUAL_DURATION);
    }
    // Focus only after the visual sequence, or immediately if skipped.
    if (!cinematic) titleLink.focus({preventScroll: true});
    else if (document.activeElement === enter || document.activeElement === skip) {
      titleLink.focus({preventScroll: true});
    }
  }

  if (cinematic && INTRO_TRACK) {
    hero.classList.add("preparing");
    const fallback = setTimeout(() => {
      if (run === introRun && !revealed) {
        audio.pause();
        reveal();
      }
    }, 2200);
    audio.play().then(() => {
      clearTimeout(fallback);
      reveal();
    }).catch(() => {
      clearTimeout(fallback);
      reveal();
      updateSound();
    });
  } else {
    reveal();
  }
}

enter.addEventListener("click", () => start(true));
skip.addEventListener("click", () => start(false));
skipAnimation.addEventListener("click", () => start(false));
replay.addEventListener("click", () => start(true));
sound.addEventListener("click", () => {
  if (audio.paused) {
    if (audio.ended || audio.currentTime < INTRO_START) audio.currentTime = INTRO_START;
    audio.play().catch(updateSound);
  } else audio.pause();
});

// Music portfolio — add or change tracks here.
const tracks = [
  { title: "In Between Breaths", file: "In-Between-Breaths.mp3", cover: "In-Between-Breaths.png", duration: 181, description: "This is a test description." },

  { title: "Unit Escaping", file: "Unit-Escaping.mp3", cover: "Unit-escaping.png", duration: 248, description: "" },

  { title: "Beyond The Task", file: "Beyond-The-Task.mp3", cover: "Beyond-the-task.png", duration: 145, description: "" },

  { title: "Lilypads", file: "Lillypads.mp3", cover: "Lilypads.png", duration: 139, description: "" },

  { title: "Our First Walk", file: "Our-First-Walk.mp3", cover: "Our-first-walk.png", duration: 61, description: "" },

  { title: "Above My Ceiling", file: "Above-My-Ceiling.mp3", cover: "Above-my-ceiling.png", duration: 73, description: "" },

  { title: "Nowhere Is Safe", file: "Nowhere-is-safe.mp3", cover: "Nowhere-is-safe.png", duration: 108, description: "" },

  { title: "The Last Blood Moon", file: "The-Last-Blood-Moon.mp3", cover: "The-last-blood-moon.png", duration: 140, description: "" },

  { title: "The Replacement", file: "The-Replacement.mp3", cover: "The-replacement.png", duration: 185, description: "" }
];
const musicAudio = document.querySelector("#music-audio");
const musicList = document.querySelector("#music-list");
const playerPlay = document.querySelector("#player-play");
const playerTitle = document.querySelector("#player-title");
const playerStatus = document.querySelector("#player-status");
const playerCurrent = document.querySelector("#player-current");
const playerDuration = document.querySelector("#player-duration");
const playerSeek = document.querySelector("#player-seek");
const playerError = document.querySelector("#player-error");
let selected = 0;
let loaded = false;

function formatTime(seconds) {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

const trackRows = tracks.map((track, i) => {
  const row = document.createElement("button");
  row.type = "button";
  row.className = "track-row";
  const artwork = document.createElement("span");
  artwork.className = "track-artwork";
  const image = document.createElement("img");
  image.src = "assets/images/" + track.cover;
  image.alt = "";
  image.loading = "lazy";
  const icon = document.createElement("span");
  icon.className = "track-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "▶";
  artwork.append(image, icon);
  const info = document.createElement("span");
  info.className = "track-info";
  const title = document.createElement("span");
  title.className = "track-title";
  title.textContent = track.title;
  const length = document.createElement("span");
  length.className = "track-length";
  length.textContent = formatTime(track.duration);
  info.append(title, length);
  row.append(artwork, info);
  row.addEventListener("click", () => {
    if (loaded && i === selected) toggleMusic();
    else selectTrack(i, true);
  });
const card = document.createElement("article");
card.className = "track-card";

const about = document.createElement("button");
about.type = "button";
about.className = "track-about";
about.textContent = "ⓘ About this track";

about.addEventListener("click", () => {
  document.querySelector("#dialog-title").textContent = track.title;

  document.querySelector("#dialog-cover").src =
    "assets/images/" + track.cover;

  document.querySelector("#dialog-description").textContent =
    track.description || "Description coming soon.";

  document.querySelector("#track-dialog").showModal();
});

card.append(row, about);
musicList.append(card);
  return row;
});

function updatePlayer() {
  const playing = loaded && !musicAudio.paused && !musicAudio.ended;
  playerTitle.textContent = tracks[selected].title;
  playerPlay.textContent = playing ? "Ⅱ" : "▶";
  playerPlay.setAttribute("aria-label", playing ? "Pause selected track" : "Play selected track");
  playerStatus.textContent = playing ? "Now playing" : loaded ? "Selected track" : "Ready to play";
  trackRows.forEach((row, i) => {
    const active = selected === i;
    const activePlaying = active && playing;
    row.classList.toggle("is-selected", active);
    row.querySelector(".track-icon").textContent = activePlaying ? "Ⅱ" : "▶";
    row.setAttribute("aria-label", (activePlaying ? "Pause " : "Play ") + tracks[i].title);
  });
}

function updateTimeline() {
  const valid = loaded && Number.isFinite(musicAudio.duration) && musicAudio.duration > 0;
  playerCurrent.textContent = loaded ? formatTime(musicAudio.currentTime) : "0:00";
  playerDuration.textContent = formatTime(valid ? musicAudio.duration : tracks[selected].duration);
  playerSeek.disabled = !valid;
  playerSeek.value = valid ? 100 * musicAudio.currentTime / musicAudio.duration : 0;
}

function playMusic() {
  playerError.hidden = true;
  audio.pause(); // Stop the introduction before playing a track.
  musicAudio.play().catch(() => {
    playerError.textContent = "Could not play this track. Check the MP3 file in assets/music.";
    playerError.hidden = false;
    updatePlayer();
  });
}

function selectTrack(index, autoplay = false) {
  musicAudio.pause();
  selected = (index + tracks.length) % tracks.length;
  loaded = true;
  playerError.hidden = true;
  musicAudio.src = "assets/music/" + tracks[selected].file;
  updatePlayer();
  updateTimeline();
  if (autoplay) playMusic();
}

function toggleMusic() {
  if (!loaded) selectTrack(selected, true);
  else if (musicAudio.paused) playMusic();
  else musicAudio.pause();
}

playerPlay.addEventListener("click", toggleMusic);
document.querySelector("#player-prev").addEventListener("click", () => selectTrack(selected - 1, true));
document.querySelector("#player-next").addEventListener("click", () => selectTrack(selected + 1, true));
playerSeek.addEventListener("input", () => {
  if (Number.isFinite(musicAudio.duration)) musicAudio.currentTime = Number(playerSeek.value) / 100 * musicAudio.duration;
  updateTimeline();
});
["loadedmetadata", "durationchange", "timeupdate", "seeked"].forEach(event => musicAudio.addEventListener(event, updateTimeline));
["play", "pause", "ended"].forEach(event => musicAudio.addEventListener(event, updatePlayer));
musicAudio.addEventListener("error", () => {
  playerError.textContent = "Could not load " + tracks[selected].title + ". Check the filename and folder.";
  playerError.hidden = false;
  updatePlayer();
});
audio.addEventListener("play", () => musicAudio.pause());
updateTimeline();
updatePlayer();

// Reveal sections as they enter the viewport.
if ("IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealItems = document.querySelectorAll(
    ".music-heading, .track-row, .project, .about-image, .about-text, #contact h2, #contact p, #contact .contact-email, #contact .social-links"
  );
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => {
      if (isIntersecting) {
        target.classList.add("reveal-visible");
        observer.unobserve(target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((element, index) => {
    if (element.getBoundingClientRect().top > window.innerHeight * .9) {
      element.classList.add("reveal-pending");
      element.style.setProperty("--reveal-delay", element.classList.contains("track-row") ? (index % 3) * 90 + "ms" : "0ms");
      observer.observe(element);
    }
  });
}
