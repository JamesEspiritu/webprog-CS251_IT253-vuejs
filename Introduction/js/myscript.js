document.addEventListener("DOMContentLoaded", () => {
  const $ = (id) => document.getElementById(id);
  const bgMusic = $("bg-music");
  const audioToggle = $("audio-toggle");
  const playSymbol = $("play-symbol");
  const audioLabel = $("audio-label");
  const musicNote = document.querySelector(".music-note");
  const volumeSlider = $("volume-slider");
  const menuToggle = $("menu-toggle");
  const menuIcon = $("menu-icon");
  const primaryNav = $("primary-nav");
  const navLinks = [...document.querySelectorAll(".nav-links a")];
  const sections = [...document.querySelectorAll("main section[id]")];

  const lightbox = $("lightbox");
  const lightboxImg = $("lightbox-img");
  const lightboxCaption = $("lightbox-caption");
  const lightboxClose = $("lightbox-close");
  const zoomableImages = [...document.querySelectorAll(".gallery-photo, .avatar-frame img")];

  let triedAutoplay = false;
  bgMusic.volume = parseFloat(volumeSlider.value);

  const setMenuOpen = (open) => {
    primaryNav.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuIcon.innerHTML = open ? "&times;" : "&#9776;";
  };

  const openLightbox = (img) => {
    const caption = img.closest("figure")?.querySelector("figcaption")?.textContent.trim() || img.alt.trim();
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || caption || "Full size image";
    lightboxCaption.textContent = caption;
    lightboxCaption.style.display = caption ? "block" : "none";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lightboxImg.removeAttribute("src");
  };

  const syncPlayer = (playing) => {
    playSymbol.innerHTML = playing ? "&#10074;&#10074;" : "&#9654;";
    audioLabel.textContent = playing ? "PAUSE" : "PLAY";
    audioToggle.classList.toggle("playing", playing);
    musicNote.classList.toggle("active", playing);
  };

  const playMusic = () => bgMusic.play().then(() => syncPlayer(true)).catch(() => syncPlayer(false));
  playMusic();

  zoomableImages.forEach((img) => {
    img.setAttribute("role", "button");
    img.setAttribute("tabindex", "0");
    if (!img.ariaLabel) img.setAttribute("aria-label", `View full size: ${img.alt || "image"}`);
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(img);
      }
    });
  });

  document.addEventListener("click", (e) => {
    const ignored = [audioToggle, volumeSlider, menuToggle, lightbox].some((el) => el.contains(e.target));
    if (!triedAutoplay) {
      triedAutoplay = true;
      if (!ignored && bgMusic.paused) playMusic();
    }

    const clickedImage = e.target.closest(".gallery-photo, .avatar-frame img");
    if (clickedImage) {
      e.preventDefault();
      openLightbox(clickedImage);
      return;
    }

    if (primaryNav.classList.contains("open") && !primaryNav.contains(e.target) && !menuToggle.contains(e.target)) {
      setMenuOpen(false);
    }
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) closeLightbox();
  });

  menuToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenuOpen(!primaryNav.classList.contains("open"));
  });
  navLinks.forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
  window.addEventListener("resize", () => { if (window.innerWidth > 768) setMenuOpen(false); });

  audioToggle.addEventListener("click", () => bgMusic.paused ? playMusic() : (bgMusic.pause(), syncPlayer(false)));
  bgMusic.addEventListener("play", () => syncPlayer(true));
  bgMusic.addEventListener("pause", () => syncPlayer(false));
  volumeSlider.addEventListener("input", () => { bgMusic.volume = parseFloat(volumeSlider.value); });

  window.addEventListener("scroll", () => {
    const pos = window.scrollY + 150;
    let current = "";
    for (const sec of sections) if (pos >= sec.offsetTop) current = sec.id;
    navLinks.forEach((link) => link.classList.toggle("active", link.getAttribute("href") === `#${current}`));
  });
});
