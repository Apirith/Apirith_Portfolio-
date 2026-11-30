/* Temple gates on the home page.
   Without JavaScript every gate is a plain link to its page. With it, a click
   walks the character to the gate first and opens a short dialog, whose
   "Step inside" link is the same page. */
document.addEventListener("DOMContentLoaded", () => {
  const scene = document.querySelector("[data-temple]");
  if (!scene || typeof window.TempleScene === "undefined") return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gates = Array.from(scene.querySelectorAll(".temple-gate"));
  const hero = scene.querySelector(".temple-hero");
  const dialog = scene.querySelector(".temple-dialog");
  const dTitle = dialog.querySelector(".temple-dialog-title");
  const dKicker = dialog.querySelector(".temple-dialog-kicker");
  const dText = dialog.querySelector(".temple-dialog-text");
  const dLink = dialog.querySelector(".temple-dialog-link");
  const dClose = dialog.querySelector(".temple-dialog-close");
  const here = document.querySelector("[data-temple-here]");
  const clock = document.querySelector("[data-temple-clock]");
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
  let lastGate = null;

  const place = (i, ms) => {
    hero.style.transitionDuration = reduced ? "0ms" : ms + "ms";
    hero.style.left = gates[i].style.getPropertyValue("--x");
    gates.forEach((g, k) => g.classList.toggle("is-here", k === i));
    if (here) here.textContent = gates[i].dataset.name;
  };

  const openDialog = (i) => {
    const g = gates[i];
    const closed = g.hasAttribute("data-closed");
    dKicker.textContent = g.dataset.name + " gate";
    dTitle.textContent = closed ? "Under construction" : g.dataset.title;
    dText.textContent = g.dataset.text;
    dLink.href = g.getAttribute("href");
    dLink.textContent = closed ? "See what's planned" : "Step inside";
    dialog.hidden = false;
    hero.classList.add("is-inside");
    lastGate = g;
    dLink.focus();
  };

  const closeDialog = () => {
    dialog.hidden = true;
    hero.classList.remove("is-inside");
    if (lastGate) lastGate.focus();
  };

  const walkTo = (i, enter) => {
    clearTimeout(timer);
    dialog.hidden = true;
    hero.classList.remove("is-inside");
    if (i === at) { if (enter) openDialog(i); return; }
    const ms = reduced ? 0 : Math.abs(i - at) * STEP_MS;
    hero.classList.toggle("is-facing-left", i < at);
    hero.classList.toggle("is-walking", ms > 0);
    walking = true;
    place(i, ms);
    at = i;
    timer = setTimeout(() => {
      walking = false;
      hero.classList.remove("is-walking");
      if (enter) openDialog(i);
    }, ms);
  };

  gates.forEach((g, i) => {
    g.addEventListener("click", (e) => { e.preventDefault(); walkTo(i, true); });
  });
  dClose.addEventListener("click", closeDialog);
  dialog.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDialog(); });

  document.querySelector("[data-temple-left]").addEventListener("click", () => walkTo(Math.max(0, at - 1), false));
  document.querySelector("[data-temple-right]").addEventListener("click", () => walkTo(Math.min(gates.length - 1, at + 1), false));
  document.querySelector("[data-temple-enter]").addEventListener("click", () => { if (!walking) openDialog(at); });
  scene.addEventListener("keydown", (e) => {
    if (!dialog.hidden) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); walkTo(Math.max(0, at - 1), false); gates[at].focus(); }
    if (e.key === "ArrowRight") { e.preventDefault(); walkTo(Math.min(gates.length - 1, at + 1), false); gates[at].focus(); }
  });

  document.querySelectorAll("[data-js-only]").forEach((n) => { n.hidden = false; });
  place(at, 0);

  const tick = () => {
    if (!clock) return;
    try {
      clock.textContent = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", hour: "numeric", minute: "2-digit" }).format(new Date());
    } catch (e) { clock.textContent = ""; }
  };
  tick();
  setInterval(tick, 30000);
});
