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

// Katılım (LCV): cevaplar Apps Script üzerinden Drive'daki "Nişan LCV" dosyasına yazılır.
const RSVP_ENDPOINT = "https://script.google.com/macros/s/AKfycbw_cnsgk14yFtHLJdcvRk2T1lgvuUqk-vtBHOqF1yo_tOx8HpYmjbJvsy7T893PQZxR/exec";
const rsvpForm = document.querySelector("#rsvp-form");
const rsvpStatus = document.querySelector("#rsvp-status");
const rsvpCount = document.querySelector("#rsvp-count-field");
const rsvpNameField = document.querySelector("#rsvp-name-field");
const salutationText = (document.querySelector("#salutation")?.textContent || "").trim();
const guestLabel = salutationText.replace(/^Sevgili\s+/, "").replace(/,$/, "").trim();
const rsvpKey = "nisan-lcv:" + location.pathname;

if (!guestLabel) rsvpNameField.hidden = false;

function syncRsvp() {
  rsvpCount.hidden = rsvpForm.elements.cevap.value === "Gelemiyorum";
}

try {
  const saved = JSON.parse(localStorage.getItem(rsvpKey) || "null");
  if (saved) {
    rsvpForm.elements.cevap.value = saved.cevap;
    rsvpForm.elements.kisi.value = saved.kisi;
    rsvpForm.elements.not.value = saved.not || "";
    if (saved.ad) rsvpForm.elements.ad.value = saved.ad;
    rsvpStatus.textContent = "Cevabınız kayıtlı. Değiştirmek isterseniz yeniden gönderebilirsiniz.";
  }
} catch (error) {}
syncRsvp();
rsvpForm.addEventListener("change", syncRsvp);

rsvpForm.addEventListener("submit", async event => {
  event.preventDefault();
  const form = rsvpForm.elements;
  const cevap = form.cevap.value;
  const ad = guestLabel || form.ad.value.trim();
  if (!cevap) { rsvpStatus.textContent = "Lütfen geliyorum ya da gelemiyorum seçin."; return; }
  if (!ad) { rsvpStatus.textContent = "Lütfen adınızı yazın."; form.ad.focus(); return; }

  const answer = { cevap, kisi: cevap === "Geliyorum" ? form.kisi.value : "0", not: form.not.value.trim(), ad: guestLabel ? "" : ad };
  const button = rsvpForm.querySelector("button");
  button.disabled = true;
  rsvpStatus.textContent = "Gönderiliyor…";
  try {
    const response = await fetch(RSVP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ k: "nisan-2027", t: "lcv", davetli: ad, cevap: answer.cevap, kisi: answer.kisi, not: answer.not, sayfa: location.pathname }),
    });
    const result = await response.json();
    if (!result.ok) throw new Error(result.error || "Hata");
    try { localStorage.setItem(rsvpKey, JSON.stringify(answer)); } catch (error) {}
    rsvpStatus.textContent = cevap === "Geliyorum" ? "Teşekkür ederiz, sizi bekliyoruz!" : "Teşekkür ederiz, bildirdiğiniz için.";
  } catch (error) {
    rsvpStatus.textContent = "Gönderilemedi. Lütfen biraz sonra tekrar deneyin.";
  } finally {
    button.disabled = false;
  }
});
