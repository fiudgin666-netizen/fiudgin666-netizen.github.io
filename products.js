(() => {
  const section = document.querySelector("#products");
  const opener = document.querySelector(".life-play");
  const player = document.querySelector(".life-dialog");
  if (!section || !opener || !player) return;

  if (window.IntersectionObserver && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.querySelector(".life-card").classList.add("life-enter");
      observer.disconnect();
    }, { threshold: 0.1 });
    observer.observe(section);
  }

  if (typeof player.showModal !== "function") return;
  const video = player.querySelector("video");
  const sound = player.querySelector(".life-sound");
  const close = player.querySelector(".life-close");
  const full = player.querySelector(".life-full");
  full.hidden = !(video.requestFullscreen || video.webkitEnterFullscreen);

  opener.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    video.muted = true;
    player.showModal();
    video.src = opener.href;
    // Keep native controls available if the browser blocks playback.
    video.play().catch(() => {
      if (player.open && video.paused) video.focus();
    });
    close.focus();
  });

  close.addEventListener("click", () => player.close());
  player.addEventListener("click", (event) => {
    if (event.target !== player) return;
    const box = player.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) player.close();
  });
  player.addEventListener("close", () => {
    video.pause();
    video.removeAttribute("src");
    video.load();
    opener.focus();
  });

  sound.addEventListener("click", () => { video.muted = !video.muted; });
  video.addEventListener("volumechange", () => {
    sound.textContent = video.muted ? "Включить звук" : "Выключить звук";
    sound.setAttribute("aria-pressed", String(!video.muted));
  });
  full.addEventListener("click", () => {
    if (video.requestFullscreen) video.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  });
})();

