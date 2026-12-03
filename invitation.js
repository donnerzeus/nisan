const garden = document.querySelector("#garden");
const cover = document.querySelector("#cover");
const envelope = document.querySelector("#envelope");
const invitation = document.querySelector("#invitation");
const openButton = document.querySelector("#open-invitation");
const countdown = document.querySelector("#countdown");
const countdownTitle = document.querySelector("#countdown-title");
const countdownClock = document.querySelector("#countdown-clock");
const start = Date.parse(document.querySelector(".event-date time").dateTime);
const end = Date.parse("2027-01-16T23:00:00+03:00");
const clock = ["days", "hours", "minutes", "seconds"].map(id => document.getElementById(id));
const motion = !matchMedia("(prefers-reduced-motion: reduce)").matches;
const petalColors = ["#f2c4c4", "#e9a9b4", "#f7d9c4", "#d9a0b8", "#fbe3d6"];

function updateCountdown() {
  const now = Date.now();
  if (now >= start) {
    countdownClock.hidden = true;
    countdownTitle.textContent = now < end ? "Bugün nişanımız var!" : "Bu güzel akşamı bizimle paylaştığınız için teşekkür ederiz.";
    return;
  }

  const remaining = Math.ceil((start - now) / 1000);
  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24, Math.floor(remaining / 60) % 60, remaining % 60];
  values.forEach((value, index) => { clock[index].textContent = index ? String(value).padStart(2, "0") : value; });
}

function scatterPetals() {
  const fall = `${garden.offsetHeight + 64}px`;
  for (let index = 0; index < 28; index++) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.setAttribute("aria-hidden", "true");
    petal.style.cssText = `
      --x: ${Math.random() * 100}%;
      --size: ${0.55 + Math.random() * 0.6}rem;
      --color: ${petalColors[index % petalColors.length]};
      --drift: ${(Math.random() - 0.5) * 9}rem;
      --spin: ${(Math.random() - 0.5) * 900}deg;
      --fall: ${fall};
      --duration: ${4.5 + Math.random() * 3.5}s;
      --delay: ${Math.random() * 1.6}s;
    `;
    petal.addEventListener("animationend", () => petal.remove(), { once: true });
    garden.append(petal);
  }
}

function revealOnScroll() {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach((entry, order) => {
      entry.target.style.setProperty("--i", order);
      entry.target.classList.add("shown");
      observer.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  invitation.querySelectorAll(".reveal").forEach(element => observer.observe(element));
}

openButton.addEventListener("click", async () => {
  if (garden.classList.contains("opening")) return;

  garden.classList.replace("sealed", "opening");

  const openingMotion = garden.getAnimations({ subtree: true }).filter(({ effect }) =>
    Number.isFinite(effect.getComputedTiming().endTime)
  );
  await Promise.allSettled(openingMotion.map(animation => animation.finished));

  cover.hidden = true;
  garden.classList.remove("opening");
  invitation.inert = false;
  openButton.setAttribute("aria-expanded", "true");
  document.querySelector("#invitation-title").focus({ preventScroll: true });

  if (motion) {
    revealOnScroll();
    scatterPetals();
  }
});

envelope.addEventListener("click", () => openButton.click());

updateCountdown();
setInterval(updateCountdown, 1000);

if (motion) document.documentElement.classList.add("motion");
countdown.hidden = false;
invitation.inert = true;
garden.classList.add("sealed");
cover.hidden = false;
