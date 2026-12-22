/* Temple gates on the home page.
   Without JavaScript every gate is a plain link to its page. With it, a click
   walks the character to the gate and the caption under the scene describes
   it; the sign's Enter, the Enter key or the caption's link goes inside. */
document.addEventListener("DOMContentLoaded", () => {
  const scene = document.querySelector("[data-temple]");
  if (!scene || typeof window.TempleScene === "undefined") return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gates = Array.from(scene.querySelectorAll(".temple-gate"));
  const hero = scene.querySelector(".temple-hero");
  const card = document.querySelector(".temple-card");
  const cKicker = card.querySelector(".temple-card-kicker");
  const cTitle = card.querySelector(".temple-card-title");
  const cText = card.querySelector(".temple-card-text");
  const cLink = card.querySelector(".temple-card-link");
  const prompt = scene.querySelector(".temple-prompt");
  const pQ = prompt.querySelector(".temple-prompt-q");
  const pGo = prompt.querySelector(".temple-prompt-go");
  const pBack = prompt.querySelector(".temple-prompt-back");
  const stage = scene.parentElement;  // the container around scene and caption
  stage.classList.add("temple-stage");
  stage.insertBefore(prompt, scene.nextSibling);
  const here = document.querySelector("[data-temple-here]");
  const clock = document.querySelector("[data-temple-clock]");
  const peek = scene.querySelector(".temple-peek");
  const wipe = document.querySelector(".temple-wipe");
  let peekTimer = null;
  const STEP_MS = 600;

  // Optional preview of other times of day: index.html?sky=day|golden|night
  const sky = new URLSearchParams(window.location.search).get("sky");
  const time = ["day", "golden", "night"].includes(sky) ? sky : "auto";
  const open = gates.map((g) => !g.hasAttribute("data-closed"));
  const art = new window.TempleScene(scene.querySelector(".temple-canvas"), time, open);
  art.start();

  // Pause the sky while the scene is off screen or the tab is hidden
  if ("IntersectionObserver" in window && !reduced) {
    let visible = true;
    const resume = () => {
      if (visible && !document.hidden && !art.raf) {
        let last = 0;
        const loop = (now) => {
          if (!visible || document.hidden) { art.raf = 0; return; }
          if (now - last > 160) { last = now; art.draw(now - (art.t0 || now)); }
          art.raf = requestAnimationFrame(loop);
        };
        art.raf = requestAnimationFrame(loop);
      }
    };
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (!visible) { cancelAnimationFrame(art.raf); art.raf = 0; } else resume();
    }).observe(scene);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { cancelAnimationFrame(art.raf); art.raf = 0; } else resume();
    });
  }

  let at = gates.findIndex((g) => g.dataset.home !== undefined);
  if (at < 0) at = 0;
  let timer = null;
  let walking = false;
  let ready = false;

  const place = (i, ms) => {
    hero.style.transitionDuration = reduced ? "0ms" : ms + "ms";
    hero.style.left = gates[i].style.getPropertyValue("--x");
    gates.forEach((g, k) => g.classList.toggle("is-here", k === i));
    if (here && ready) here.textContent = "At the " + gates[i].dataset.name + " gate";
  };

  // The caption under the scene always describes the gate the character is at
  const showCard = (i) => {
    const g = gates[i];
    const closed = g.hasAttribute("data-closed");
    card.classList.remove("is-fresh");
    void card.offsetWidth;
    card.classList.add("is-fresh");
    cKicker.textContent = g.dataset.name;
    cTitle.textContent = closed ? "Under construction" : g.dataset.title;
    cText.textContent = g.dataset.text;
    cLink.href = g.getAttribute("href");
    cLink.firstChild.textContent = closed ? "See what's planned" : "Enter";
  };

  // Going in: the character steps through the door, the screen closes in a
  // stepped circle on the gate, then the page loads
  const enter = (i, e) => {
    const href = gates[i].getAttribute("href");
    if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0)) return;
    if (e) e.preventDefault();
    if (reduced || !wipe) { window.location.href = href; return; }
    const r = gates[i].getBoundingClientRect();
    wipe.style.setProperty("--cx", r.left + r.width / 2 + "px");
    wipe.style.setProperty("--cy", r.top + r.height / 2 + "px");
    hero.classList.add("is-inside");
    wipe.classList.add("is-closing");
    setTimeout(() => { window.location.href = href; }, 420);
  };
  window.addEventListener("pageshow", () => {
    if (wipe) wipe.classList.remove("is-closing");
    hero.classList.remove("is-inside");
  });

  // The small "go in?" sign on the gate: Enter or Not now
  const ask = (i) => {
    const g = gates[i];
    const closed = g.hasAttribute("data-closed");
    pQ.textContent = closed ? "The " + g.dataset.name + " wing is still being built." : "Enter the " + g.dataset.name + " gate?";
    pGo.textContent = closed ? "See what's planned" : "Enter";
    pGo.href = g.getAttribute("href");
    prompt.style.setProperty("--x", g.style.getPropertyValue("--x"));
    prompt.hidden = false;
    // Place the sign on the gate it asks about.
    const box = stage.getBoundingClientRect();
    const sc = scene.getBoundingClientRect();
    const tag = (g.querySelector(".temple-name") || g).getBoundingClientRect();
    prompt.classList.remove("arrow-up");
    const up = sc.height < 320;  // small screens: no room on the gate itself
    prompt.classList.toggle("arrow-up", up);  // below the scene it spans the full width
    const w = prompt.offsetWidth, h = prompt.offsetHeight;
    const gx = tag.left + tag.width / 2 - box.left;
    const left = Math.min(Math.max(gx, w / 2), box.width - w / 2);
    // On larger screens the sign sits right on the chosen gate, centred on
    // its icon; on small screens it goes just below the scene
    const plate = (g.querySelector(".temple-plate") || g).getBoundingClientRect();
    const onGate = plate.top + plate.height / 2 - box.top - h / 2;
    const top = up ? sc.bottom - box.top + 12 : Math.max(sc.top - box.top + 6, onGate);
    prompt.style.left = left + "px";
    prompt.style.top = top + "px";
    prompt.style.setProperty("--arrow-x", (gx - (left - w / 2)) + "px");
    prompt.classList.toggle("has-arrow", up);  // the pointer is only needed when the sign is away from the gate
    pGo.focus();
  };
  const unask = (refocus) => {
    if (prompt.hidden) return;
    prompt.hidden = true;
    if (refocus) gates[at].focus();
  };
  pGo.addEventListener("click", (e) => { prompt.hidden = true; enter(at, e); });
  pBack.addEventListener("click", () => unask(true));
  prompt.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); unask(true); } });

  const walkTo = (i, then) => {
    clearTimeout(timer);
    unask(false);
    if (i === at) { if (then) then(); return; }
    const ms = reduced ? 0 : Math.min(1500, Math.abs(i - at) * STEP_MS);
    hero.classList.toggle("is-facing-left", i < at);
    hero.classList.toggle("is-walking", ms > 0);
    walking = true;
    place(i, ms);
    at = i;
    timer = setTimeout(() => {
      walking = false;
      hero.classList.remove("is-walking");
      showCard(i);
      if (then) then();
    }, ms);
  };

  gates.forEach((g, i) => {
    g.addEventListener("click", (e) => {
      // One click: walk to the gate, then ask whether to go in
      e.preventDefault();
      walkTo(i, () => ask(i));
    });
  });
  cLink.addEventListener("click", (e) => { if (!walking) enter(at, e); else e.preventDefault(); });

  document.querySelector("[data-temple-left]").addEventListener("click", () => walkTo(Math.max(0, at - 1)));
  document.querySelector("[data-temple-right]").addEventListener("click", () => walkTo(Math.min(gates.length - 1, at + 1)));
  // The Enter key under the scene goes straight in, like the caption's Enter link
  document.querySelector("[data-temple-enter]").addEventListener("click", (e) => {
    if (walking) return;
    unask(false);
    enter(at, e);
  });
  scene.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); walkTo(Math.max(0, at - 1)); gates[at].focus(); }
    if (e.key === "ArrowRight") { e.preventDefault(); walkTo(Math.min(gates.length - 1, at + 1)); gates[at].focus(); }
    // Easter egg: look up at the closed Music gate
    if (e.key === "ArrowUp" && !walking && gates[at].hasAttribute("data-closed") && peek) {
      e.preventDefault();
      peek.style.left = gates[at].style.getPropertyValue("--x");
      peek.hidden = false;
      peek.textContent = "Shh. Tracks are being mixed in here.";
      clearTimeout(peekTimer);
      peekTimer = setTimeout(() => { peek.hidden = true; }, 3500);
    }
  });

  // Temple music: off until the visitor turns it on; never autoplays
  const sound = document.querySelector("[data-temple-sound]");
  const audio = document.querySelector("[data-temple-audio]");
  if (sound && audio) {
    let fade = null;
    const setVol = (to, done) => {
      clearInterval(fade);
      if (reduced) { audio.volume = to; if (done) done(); return; }
      fade = setInterval(() => {
        const v = audio.volume + (to > audio.volume ? 0.05 : -0.05);
        if ((to > audio.volume && v >= to) || (to <= audio.volume && v <= to)) {
          audio.volume = to; clearInterval(fade); if (done) done();
        } else audio.volume = Math.min(1, Math.max(0, v));
      }, 60);
    };
    // The button's own words say what it will do: "Play temple music" or "Stop music"
    const label = sound.querySelector(".temple-sound-label");
    const short = sound.querySelector(".temple-sound-short");  // small screens show this; the full words stay for screen readers
    const show = (on) => {
      sound.classList.toggle("is-on", on);
      label.textContent = on ? "Stop music" : "Play temple music";
      short.textContent = on ? "Stop" : "Music";
    };
    sound.addEventListener("click", () => {
      const on = !sound.classList.contains("is-on");
      show(on);
      if (on) {
        audio.volume = 0;
        audio.play().then(() => setVol(0.5)).catch(() => show(false));
      } else {
        setVol(0, () => audio.pause());
      }
    });
  }

  document.querySelectorAll("[data-js-only]").forEach((n) => { n.hidden = false; });
  place(at, 0);
  showCard(at);
  ready = true;

  const tick = () => {
    if (!clock) return;
    try {
      clock.textContent = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(new Date());
    } catch (e) { clock.textContent = ""; }
  };
  tick();
  setInterval(tick, 30000);
});
