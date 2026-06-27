const shell = document.querySelector("#snapShell");
const modal = document.querySelector("#contactModal");
const header = document.querySelector(".site-header");
const sections = [...document.querySelectorAll("[data-section]")];
const dots = [...document.querySelectorAll(".snap-dots a")];
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (window.lucide) {
  window.lucide.createIcons();
}

document.querySelectorAll("[data-scroll-to]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const target = document.getElementById(link.dataset.scrollTo);
    target?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  });
});

function openModal() {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.querySelector("[data-close-contact]")?.focus();
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
}

document.querySelectorAll("[data-open-contact]").forEach((button) => {
  button.addEventListener("click", openModal);
});

document.querySelectorAll("[data-close-contact]").forEach((button) => {
  button.addEventListener("click", closeModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) closeModal();
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    });
  },
  { root: shell, threshold: 0.18 }
);

document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const index = sections.indexOf(entry.target);
      dots.forEach((dot, dotIndex) => dot.classList.toggle("is-active", dotIndex === index));
    });
  },
  { root: shell, threshold: 0.54 }
);

sections.forEach((section) => sectionObserver.observe(section));

shell.addEventListener(
  "scroll",
  () => {
    header.classList.toggle("is-glass", shell.scrollTop > 20);
  },
  { passive: true }
);

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting || entry.target.dataset.counted) return;
      entry.target.dataset.counted = "true";
      animateCounter(entry.target, Number(entry.target.dataset.counter));
    });
  },
  { root: shell, threshold: 0.65 }
);

document.querySelectorAll("[data-counter]").forEach((counter) => counterObserver.observe(counter));

function animateCounter(element, target) {
  if (prefersReducedMotion) {
    element.textContent = target.toLocaleString("en-US");
    return;
  }

  const duration = 1300;
  const startedAt = performance.now();

  function tick(now) {
    const progress = Math.min((now - startedAt) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 4);
    element.textContent = Math.round(target * eased).toLocaleString("en-US");
    if (progress < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
  document.addEventListener(
    "pointermove",
    (event) => {
      document.documentElement.style.setProperty("--cursor-x", `${event.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${event.clientY}px`);
    },
    { passive: true }
  );

  document.querySelectorAll("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      card.style.setProperty("--rx", `${y * -4.5}deg`);
      card.style.setProperty("--ry", `${x * 5.5}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    });
  });
}

const canvasControllers = [];

function createCanvasController(canvas, draw) {
  const context = canvas?.getContext("2d");
  if (!canvas || !context) return null;

  const state = { canvas, context, width: 0, height: 0, ratio: 1, seed: Math.random() * 1000 };

  function resize() {
    state.ratio = Math.min(window.devicePixelRatio || 1, 2);
    state.width = canvas.clientWidth;
    state.height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(state.width * state.ratio));
    canvas.height = Math.max(1, Math.floor(state.height * state.ratio));
    context.setTransform(state.ratio, 0, 0, state.ratio, 0, 0);
  }

  function frame(time = 0) {
    draw(state, time);
    if (!prefersReducedMotion) requestAnimationFrame(frame);
  }

  resize();
  frame();
  const controller = { resize };
  canvasControllers.push(controller);
  return controller;
}

function drawHero(state, time) {
  const { context: ctx, width: w, height: h } = state;
  ctx.clearRect(0, 0, w, h);

  const t = time * 0.001;
  const baseY = h * 0.62;
  const grad = ctx.createLinearGradient(0, h * 0.18, w, h * 0.92);
  grad.addColorStop(0, "rgba(255, 138, 61, 0.05)");
  grad.addColorStop(0.5, "rgba(101, 231, 255, 0.08)");
  grad.addColorStop(1, "rgba(169, 140, 255, 0.04)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.52, h * 0.02);
  for (let layer = 0; layer < 4; layer += 1) {
    ctx.beginPath();
    for (let i = 0; i <= 96; i += 1) {
      const x = (w * 0.62 * i) / 96;
      const y =
        baseY -
        layer * 54 +
        Math.sin(i * 0.28 + t * (0.9 + layer * 0.18)) * (24 + layer * 8) +
        Math.cos(i * 0.11 + t * 1.3) * 18;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = layer % 2 ? "rgba(255, 138, 61, 0.26)" : "rgba(101, 231, 255, 0.28)";
    ctx.lineWidth = 1.6 + layer * 0.35;
    ctx.shadowColor = layer % 2 ? "rgba(255, 138, 61, 0.24)" : "rgba(101, 231, 255, 0.28)";
    ctx.shadowBlur = 18;
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(w * 0.7, h * 0.44);
  ctx.rotate(-0.18);
  for (let i = 0; i < 38; i += 1) {
    const x = (i % 10) * 62 - 280 + Math.sin(t + i) * 10;
    const y = Math.floor(i / 10) * 58 - 110 + Math.cos(t * 0.8 + i) * 8;
    const alpha = 0.12 + Math.sin(t * 1.4 + i) * 0.06;
    ctx.strokeStyle = `rgba(247, 240, 223, ${alpha})`;
    ctx.strokeRect(x, y, 42, 28);
    if (i % 4 === 0) {
      ctx.fillStyle = i % 8 === 0 ? "rgba(255, 138, 61, 0.2)" : "rgba(101, 231, 255, 0.18)";
      ctx.fillRect(x, y + 22 - Math.abs(Math.sin(t + i)) * 18, 42, 4 + Math.abs(Math.sin(t + i)) * 18);
    }
  }
  ctx.restore();

  const nodes = 34;
  for (let i = 0; i < nodes; i += 1) {
    const angle = i * 2.399 + t * 0.12;
    const radius = 120 + (i % 7) * 34 + Math.sin(t + i) * 18;
    const x = w * 0.78 + Math.cos(angle) * radius;
    const y = h * 0.42 + Math.sin(angle * 0.8) * radius * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, 1.6 + (i % 3), 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? "rgba(255, 138, 61, 0.78)" : "rgba(101, 231, 255, 0.72)";
    ctx.fill();

    if (i % 2 === 0) {
      const angle2 = (i + 8) * 2.399 + t * 0.12;
      const x2 = w * 0.78 + Math.cos(angle2) * (radius * 0.72);
      const y2 = h * 0.42 + Math.sin(angle2 * 0.8) * (radius * 0.36);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
}

function drawSalary(state, time) {
  const { context: ctx, width: w, height: h } = state;
  ctx.clearRect(0, 0, w, h);
  const t = time * 0.001;
  ctx.save();
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 44; i += 1) {
    const x = (w / 43) * i;
    const height = 30 + Math.abs(Math.sin(t * 1.4 + i * 0.4)) * 160;
    const y = h * 0.74 - height * 0.5 + Math.sin(t + i) * 16;
    const gradient = ctx.createLinearGradient(x, y - height, x, y + height);
    gradient.addColorStop(0, "rgba(241, 192, 106, 0.32)");
    gradient.addColorStop(1, "rgba(101, 231, 255, 0.02)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - 3, y - height, 6, height);
  }
  ctx.restore();

  ctx.beginPath();
  for (let i = 0; i <= 100; i += 1) {
    const x = (w * i) / 100;
    const y = h * 0.64 - Math.sin(i * 0.18 + t * 1.1) * 34 - i * 1.1;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = "rgba(255, 138, 61, 0.26)";
  ctx.lineWidth = 2;
  ctx.shadowColor = "rgba(255, 138, 61, 0.28)";
  ctx.shadowBlur = 18;
  ctx.stroke();
}

function drawReferral(state, time) {
  const { context: ctx, width: w, height: h } = state;
  ctx.clearRect(0, 0, w, h);
  const t = time * 0.001;
  const centerX = w * 0.72;
  const centerY = h * 0.48;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.rotate(t * 0.08);
  for (let ring = 1; ring <= 5; ring += 1) {
    ctx.beginPath();
    ctx.ellipse(0, 0, ring * 64, ring * 34, ring * 0.18, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(101, 231, 255, ${0.11 - ring * 0.012})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  for (let i = 0; i < 42; i += 1) {
    const angle = (Math.PI * 2 * i) / 42 + t * 0.18;
    const radius = 88 + (i % 6) * 28;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle * 1.7) * radius * 0.42;
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 3.2 : 1.8, 0, Math.PI * 2);
    ctx.fillStyle = i % 4 === 0 ? "rgba(255, 138, 61, 0.72)" : "rgba(101, 231, 255, 0.58)";
    ctx.fill();
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(x, y);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.06)";
      ctx.stroke();
    }
  }
  ctx.restore();
}

if (!prefersReducedMotion) {
  createCanvasController(document.querySelector("#heroCanvas"), drawHero);
  createCanvasController(document.querySelector("#salaryCanvas"), drawSalary);
  createCanvasController(document.querySelector("#referralCanvas"), drawReferral);
}

window.addEventListener(
  "resize",
  () => {
    canvasControllers.forEach((controller) => controller.resize());
  },
  { passive: true }
);
