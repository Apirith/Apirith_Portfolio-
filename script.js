document.addEventListener("DOMContentLoaded", () => {
  const yearNodes = document.querySelectorAll("#year");
  yearNodes.forEach((node) => {
    node.textContent = new Date().getFullYear();
  });

  const revealNodes = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Respect Reduce Motion for the 3D viewer's idle spin as well
  if (prefersReducedMotion) {
    document.querySelectorAll("model-viewer[auto-rotate]").forEach((viewer) => {
      viewer.removeAttribute("auto-rotate");
    });
  }

  // "Pull it apart" slider: scrubs the smartwatch model's baked Explode animation
  const watchViewer = document.getElementById("watch-viewer");
  const explodeSlider = document.getElementById("watch-explode");
  if (watchViewer && explodeSlider) {
    const control = explodeSlider.closest(".explode-control");
    const setExplode = () => {
      const amount = explodeSlider.value / 100;
      watchViewer.currentTime = Math.min(amount, 0.999) * (watchViewer.duration || 1);
      explodeSlider.setAttribute(
        "aria-valuetext",
        amount === 0 ? "Assembled" : amount === 1 ? "Fully apart" : `${Math.round(amount * 100)}% apart`
      );
    };
    const ready = () => {
      if (!watchViewer.availableAnimations || !watchViewer.availableAnimations.includes("Explode")) return;
      watchViewer.play();
      watchViewer.pause();
      setExplode();
      control.hidden = false;
    };
    if (watchViewer.loaded) ready();
    else watchViewer.addEventListener("load", ready, { once: true });
    explodeSlider.addEventListener("input", setExplode);
  }

  if (!revealNodes.length || prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
  );

  revealNodes.forEach((node) => observer.observe(node));

  // GSAP animations — only if GSAP is loaded and Reduce Motion is not enabled
  if (typeof gsap !== "undefined" && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // Stagger card animations on initial load
    gsap.to(".project-card", {
      opacity: 1,
      y: 0,
      duration: 0.8,
      stagger: 0.1,
      ease: "power2.out",
    });

    // Smooth hover lift effect on cards
    document.querySelectorAll(".project-card, .game-card").forEach((card) => {
      card.addEventListener("mouseenter", () => {
        gsap.to(card, {
          y: -8,
          duration: 0.4,
          ease: "power2.out",
        });
      });
      card.addEventListener("mouseleave", () => {
        gsap.to(card, {
          y: 0,
          duration: 0.4,
          ease: "power2.out",
        });
      });
    });

    // Scroll-triggered section reveals with stagger
    gsap.utils.toArray(".section-heading").forEach((heading) => {
      gsap.from(heading, {
        scrollTrigger: {
          trigger: heading,
          start: "top 80%",
          toggleActions: "play none none none",
        },
        opacity: 0,
        y: 20,
        duration: 0.8,
        ease: "power2.out",
      });
    });

    // Smooth nav link underline animation
    document.querySelectorAll(".site-nav a").forEach((link) => {
      link.addEventListener("mouseenter", () => {
        gsap.to(link, {
          opacity: 0.7,
          duration: 0.3,
          ease: "power2.out",
        });
      });
      link.addEventListener("mouseleave", () => {
        gsap.to(link, {
          opacity: 1,
          duration: 0.3,
          ease: "power2.out",
        });
      });
    });
  }
});

// Copy-email buttons. A mailto link does nothing on computers without a mail
// app set up, so the address is also shown and can be copied in one click.
document.addEventListener("DOMContentLoaded", () => {
  if (!navigator.clipboard) return;
  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.hidden = false;
    const status = button.parentElement.querySelector(".copy-status");
    button.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = "Copied";
        if (status) status.textContent = "Email address copied to the clipboard.";
      } catch (e) {
        button.textContent = "Press Ctrl+C to copy";
      }
      setTimeout(() => { button.textContent = "Copy email"; if (status) status.textContent = ""; }, 2500);
    });
  });
});
