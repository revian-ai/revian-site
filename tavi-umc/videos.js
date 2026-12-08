let sdkPromise;

async function withTimeout(operation) {
  let timer;
  try {
    return await Promise.race([
      operation,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("Video timed out")), 15000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function loadVimeo() {
  if (window.Vimeo?.Player) return Promise.resolve(window.Vimeo.Player);
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://player.vimeo.com/api/player.js";
      script.referrerPolicy = "no-referrer";
      const timeout = setTimeout(() => fail(), 15000);
      function fail() {
        clearTimeout(timeout);
        script.remove();
        sdkPromise = undefined;
        reject(new Error("Video player unavailable"));
      }
      script.onload = () => {
        clearTimeout(timeout);
        if (window.Vimeo?.Player) resolve(window.Vimeo.Player);
        else fail();
      };
      script.onerror = fail;
      document.head.append(script);
    });
  }
  return sdkPromise;
}

// This module is independent of the questionnaire and never reads its data.
export function bindVideo(card, createPlayer) {
  const button = card.querySelector(".video-toggle");
  const icon = card.querySelector(".video-play");
  const status = card.querySelector(".video-status");
  const title = card.dataset.videoTitle;
  let player;
  let playing = false;
  let busy = false;
  let requestedToPlay = false;

  function render(isPlaying) {
    playing = isPlaying;
    card.dataset.state = isPlaying ? "playing" : "paused";
    button.setAttribute(
      "aria-label",
      `${isPlaying ? "Pausar" : "Reproduzir"}: ${title}`,
    );
    icon.textContent = isPlaying ? "Ⅱ" : "▶";
  }

  function pause() {
    requestedToPlay = false;
    if (player) return player.pause().catch(() => {});
    return Promise.resolve();
  }

  button.hidden = false;
  button.addEventListener("click", async () => {
    if (busy) return;
    busy = true;
    requestedToPlay = !playing;
    button.setAttribute("aria-busy", "true");
    status.textContent = "";
    try {
      if (!player) {
        status.textContent = "Carregando vídeo…";
        player = await createPlayer();
        player.on("play", () => {
          if (requestedToPlay) render(true);
          else pause();
        });
        player.on("pause", () => render(false));
        player.on("ended", () => render(false));
      }
      if (requestedToPlay) await withTimeout(player.play());
      else await withTimeout(player.pause());
      status.textContent = "";
    } catch {
      // Remove a failed player so the next click can retry from a clean state.
      const failed = player;
      player = undefined;
      if (failed) await withTimeout(failed.destroy()).catch(() => {});
      render(false);
      status.textContent =
        "Não foi possível reproduzir. Clique no vídeo para tentar novamente.";
    } finally {
      busy = false;
      button.removeAttribute("aria-busy");
    }
  });
  return { pause };
}

if (typeof document !== "undefined") {
  const players = [...document.querySelectorAll("[data-video-url]")].map(
    (card) =>
      bindVideo(card, async () => {
        const Player = await loadVimeo();
        const frame = document.createElement("iframe");
        frame.src = card.dataset.videoUrl;
        frame.title = card.dataset.videoTitle;
        frame.allow = "autoplay; fullscreen; picture-in-picture";
        frame.referrerPolicy = "strict-origin-when-cross-origin";
        frame.tabIndex = -1;
        card.querySelector(".video-stage").prepend(frame);
        try {
          return new Player(frame);
        } catch (error) {
          frame.remove();
          throw error;
        }
      }),
  );
  // Leaving the tab stops sound; returning never resumes playback automatically.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) players.forEach((player) => player.pause());
  });
  window.addEventListener("pagehide", () =>
    players.forEach((player) => player.pause()),
  );
}
