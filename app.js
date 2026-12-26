const modal = $("dialog"),
  content = $("dialog div");
function show(html) {
  content.innerHTML = html;
  modal.showModal();
}
modal.onclick = (e) => {
  if (e.target === modal || e.target === modal.firstElementChild) modal.close();
};
modal.onclose = () => content.replaceChildren();
function openVideo(key) {
  const src = videos[key];
  show("<video controls playsinline></video>");
  const player = $("video");
  if (src) {
    player.src = src;
    player.play().catch(() => {});
  } else {
    if (!key.startsWith("review"))
      player.poster = "assets/" + (key === "clinic" ? "video" : key) + ".webp?v=portraits3";
    player.after("Видеофайл пока не подключён.");
  }
}
function toggleMenu(open) {
  $("header").classList.toggle("open", open);
  $("#menu").setAttribute("aria-expanded", open);
}
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});
document.addEventListener("click", (e) => {
  const button = e.target.closest("button,a");
  toggleMenu(button?.id === "menu" && !$("header").classList.contains("open"));
  if (!button) return;
  const d = button.dataset;
  if (d.tab !== undefined) $("#signup").scrollIntoView({ block: "center" });
  if (d.video) openVideo(d.video);
  if (d.link) {
    if (links[d.link]) location.assign(links[d.link]);
    else show("Ссылка пока не подключена.");
  }
  if (d.review) show(fullReviews[d.review] || quotes[d.review][3]);
  if (d.tab && modal.open) modal.close();
});
const track = $("#quotes"),
  controls = all(".controls button");
let current = 0;
const mobile = matchMedia("(max-width:999px)");
function update() {
  $("output").textContent = [current + 1, Math.max(6, quotes.length)]
    .map((n) => String(n).padStart(2, "0"))
    .join(" / ");
  all("#dots button").forEach((el, i) =>
    el.setAttribute("aria-current", i === current),
  );
}
function move(step) {
  current = (current + step + quotes.length) % quotes.length;
  if (step > 0) track.append(track.firstElementChild);
  else track.prepend(track.lastElementChild);
  update();
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    track.animate(
      [
        { opacity: 0.55, transform: "translateX(" + step * 12 + "px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260 },
    );
}
controls[0].onclick = () => move(-1);
controls[1].onclick = () => move(1);
render(
  "dots",
  Array.from({ length: Math.max(6, quotes.length) }),
  (_, i) =>
    `<button aria-label="Отзыв ${i + 1}" ${i >= quotes.length ? "disabled" : ""}></button>`,
);
all("#dots button").forEach(
  (el, i) =>
    (el.onclick = () =>
      track.children[i].scrollIntoView({ inline: "start", block: "nearest" })),
);
track.onscroll = () => {
  if (!mobile.matches) return;
  current = Math.min(
    quotes.length - 1,
    Math.round(
      (track.scrollLeft / (track.scrollWidth - track.clientWidth || 1)) *
        (quotes.length - 1),
    ),
  );
  update();
};
mobile.onchange = () => {
  if (!mobile.matches) current = 0;
  while (current > 0) {
    track.prepend(track.lastElementChild);
    current--;
  }
  track.scrollLeft = 0;
  update();
};
update();
