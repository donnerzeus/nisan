const garden = document.querySelector("#garden");
const cover = document.querySelector("#cover");
const invitation = document.querySelector("#invitation");
const openButton = document.querySelector("#open-invitation");
const countdown = document.querySelector("#countdown");
const countdownTitle = document.querySelector("#countdown-title");
const countdownClock = document.querySelector("#countdown-clock");
const start = Date.parse(document.querySelector(".event-date time").dateTime);
const end = Date.parse("2027-01-16T23:00:00+03:00");
const days = document.querySelector("#days");
const hours = document.querySelector("#hours");
const minutes = document.querySelector("#minutes");

function updateCountdown() {
  const now = Date.now();
  if (now >= start) {
    countdownClock.hidden = true;
    countdownTitle.textContent = now < end ? "Bugün nişanımız var!" : "Bu güzel akşamı bizimle paylaştığınız için teşekkür ederiz.";
    return;
  }

  const remainingMinutes = Math.ceil((start - now) / 60000);
  days.textContent = Math.floor(remainingMinutes / 1440);
  hours.textContent = Math.floor(remainingMinutes / 60) % 24;
  minutes.textContent = remainingMinutes % 60;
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
});

updateCountdown();
setInterval(updateCountdown, 1000);

countdown.hidden = false;
invitation.inert = true;
garden.classList.add("sealed");
cover.hidden = false;
