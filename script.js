document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Set current year in footer
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Mobile navigation toggle
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("open");
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Sinusoidal glow pulse on profile portrait & subtle float on profile card
  const portraitStage = document.querySelector(".portrait-stage");
  const codeCard = document.querySelector(".code-card");

  if (!prefersReducedMotion && (portraitStage || codeCard)) {
    const startTime = performance.now();
    const animateSinWave = (now) => {
      const elapsedSec = (now - startTime) * 0.001;
      // Smooth sine wave in [0, 1] (~2.8s period) for glowing in and out
      const glowPhase = 0.5 + 0.5 * Math.sin(elapsedSec * 2.2);
      if (portraitStage) {
        portraitStage.style.setProperty("--glow-phase", glowPhase.toFixed(4));
      }
      if (codeCard) {
        const floatY = Math.sin(elapsedSec * 1.6 + Math.PI / 3) * 5;
        codeCard.style.setProperty("--float-y", floatY.toFixed(2));
      }
      requestAnimationFrame(animateSinWave);
    };
    requestAnimationFrame(animateSinWave);
  }

  // Auto-writing syntax-highlighted Profile Code Card
  const profileCodeEl = document.getElementById("profile-code");
  if (profileCodeEl && !prefersReducedMotion) {
    const codeTokens = [
      { cls: "tok-kw", text: "const" },
      { cls: "", text: " " },
      { cls: "tok-var", text: "engineer" },
      { cls: "", text: " " },
      { cls: "tok-op", text: "=" },
      { cls: "", text: " " },
      { cls: "tok-brace", text: "{" },
      { cls: "", text: "\n  " },
      { cls: "tok-key", text: "degree" },
      { cls: "", text: ": " },
      { cls: "tok-str", text: "\"MCA (Pursuing)\"" },
      { cls: "", text: ",\n  " },
      { cls: "tok-key", text: "bcaCgpa" },
      { cls: "", text: ": " },
      { cls: "tok-num", text: "8.75" },
      { cls: "", text: ",\n  " },
      { cls: "tok-key", text: "aim" },
      { cls: "", text: ": " },
      { cls: "tok-brace", text: "[" },
      { cls: "", text: "\n    " },
      { cls: "tok-str", text: "\"AI Domain\"" },
      { cls: "", text: ",\n    " },
      { cls: "tok-str", text: "\"System Design\"" },
      { cls: "", text: "\n  " },
      { cls: "tok-brace", text: "]" },
      { cls: "", text: ",\n  " },
      { cls: "tok-key", text: "hobbies" },
      { cls: "", text: ": " },
      { cls: "tok-brace", text: "[" },
      { cls: "tok-str", text: "\"Music\"" },
      { cls: "", text: ", " },
      { cls: "tok-str", text: "\"Indoor Games\"" },
      { cls: "tok-brace", text: "]" },
      { cls: "", text: "\n" },
      { cls: "tok-brace", text: "}" },
      { cls: "", text: ";" },
    ];

    const totalChars = codeTokens.reduce((sum, tok) => sum + tok.text.length, 0);
    const cursorEl = document.createElement("span");
    cursorEl.className = "typing-cursor";
    cursorEl.setAttribute("aria-hidden", "true");

    let charIndex = 0;

    const renderTypedCode = (limit) => {
      profileCodeEl.textContent = "";
      let remaining = limit;

      for (const tok of codeTokens) {
        if (remaining <= 0) break;
        const slice = tok.text.slice(0, remaining);
        remaining -= slice.length;

        if (tok.cls) {
          const span = document.createElement("span");
          span.className = tok.cls;
          span.textContent = slice;
          profileCodeEl.appendChild(span);
        } else {
          profileCodeEl.appendChild(document.createTextNode(slice));
        }
      }
      profileCodeEl.appendChild(cursorEl);
    };

    const stepTypewriter = () => {
      charIndex += 1;
      renderTypedCode(charIndex);

      if (charIndex < totalChars) {
        // Slight natural cadence
        setTimeout(stepTypewriter, 28);
      } else {
        // Pause to let the reader inspect, then restart auto-write
        setTimeout(() => {
          charIndex = 0;
          renderTypedCode(0);
          setTimeout(stepTypewriter, 450);
        }, 4200);
      }
    };

    renderTypedCode(0);
    setTimeout(stepTypewriter, 450);
  }

  // Count-up animation for numeric metric cards
  const animateMetricValue = (el) => {
    const raw = el.textContent.trim();
    const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
    if (!match || prefersReducedMotion) return;

    const target = parseFloat(match[1]);
    const suffix = match[2];
    const decimals = (match[1].split(".")[1] || "").length;
    const duration = 950;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        el.textContent = raw;
      }
    };
    requestAnimationFrame(tick);
  };

  // Scroll reveal animation
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            if (entry.target.classList.contains("metrics-grid")) {
              entry.target.querySelectorAll(".metric-value").forEach(animateMetricValue);
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // Interactive spotlight hover on journey & hobby cards
  if (!prefersReducedMotion) {
    document.querySelectorAll(".feature-card, .hobby-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
      });
    });
  }

  // Active navigation link & top scroll progress bar
  const sections = document.querySelectorAll("section[id], footer[id]");
  const scrollProgressEl = document.querySelector(".scroll-progress");

  const handleScroll = () => {
    const scrollPos = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute("id");
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
        });
      }
    });

    if (scrollProgressEl) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(window.scrollY / docHeight, 1) : 0;
      scrollProgressEl.style.setProperty("--scroll-pct", pct.toFixed(4));
    }
  };
  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Contact modal handling
  const modal = document.getElementById("contact-modal");
  const openModalBtn = document.getElementById("open-contact-modal");
  const closeModalBtn = document.getElementById("close-contact-modal");
  const contactForm = document.getElementById("contact-form");
  const formFeedback = document.getElementById("form-feedback");

  const openModal = () => {
    if (!modal) return;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = "";
  };

  if (openModalBtn) openModalBtn.addEventListener("click", openModal);
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  if (contactForm && formFeedback) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const sender = formData.get("name") || "there";
      formFeedback.textContent = `Thanks, ${sender}! Your message is ready (connect a backend or email handler to send live).`;
      contactForm.reset();
    });
  }
});
