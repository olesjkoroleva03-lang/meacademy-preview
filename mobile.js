// Mobile content is mounted only at the compact breakpoint. Restore the original
// nodes (including their handlers) when the desktop layout becomes active.
const compact = window.matchMedia("(max-width: 999px)");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
const practiceCopy =
  "Отрабатывайте техники на реальных моделях, подбирайте препараты и ведите пациентов под руководством наставника.";

const patients = ["7 500+", "6 000+", "4 500+"];
const highlights = [
  ["lesson0", "Онлайн-курс", "28 видеоуроков", "Разбор техник по шагам"],
  [
    "",
    "Наставничество",
    "Личный наставник",
    "Ежедневная обратная связь от врача",
  ],
  ["classroom", "Очный курс", "4 месяца", "Практика в клинике Медиэстетик"],
  [
    "",
    "Программа",
    "40 часов",
    "Текстовые материалы для самостоятельной работы",
  ],
  ["lesson3", "Практика", "Работа на моделях", "Постановка руки с наставником"],
  [
    "",
    "Команда",
    "Свой консилиум",
    "Разбор сложных случаев с коллегами во время учёбы и после",
  ],
];
function highlightGroup() {
  return (
    '<div class="highlight-group">' +
    highlights
      .map(
        ([photo, label, title, desc]) =>
          `<article class="${photo ? "photo" : ""}">${photo ? '<img alt="" src="assets/' + photo + '.webp?v=photos2">' : ""}<small>${label}</small><div><h3>${title}</h3>${desc}</div></article>`,
      )
      .join("") +
    "</div>"
  );
}

function startCarousel(signal) {
  const rail = $(".highlights"),
    group = rail.firstElementChild,
    control = $(".motion-toggle");
  const copy = group.cloneNode(true);
  copy.setAttribute("aria-hidden", "true");
  rail.append(copy);
  let playing = !reduced.matches,
    visible = false,
    pressed = false,
    frame = 0,
    last = 0,
    offset = 0,
    resume = 0;
  function tick(time) {
    frame = 0;
    if (!visible || !playing || document.hidden || pressed) return;
    if (time >= resume) {
      offset = (offset + Math.min(50, time - last) * 0.032) % group.offsetWidth;
      rail.scrollLeft = offset;
    } else offset = rail.scrollLeft;
    last = time;
    frame = requestAnimationFrame(tick);
  }
  function run() {
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  function setPlaying(value) {
    playing = value;
    control.textContent = playing ? "Ⅱ" : "▶";
    control.setAttribute(
      "aria-label",
      playing ? "Остановить прокрутку" : "Включить прокрутку",
    );
    offset = rail.scrollLeft;
    run();
  }
  function delay() {
    resume = performance.now() + 3600;
    run();
  }
  control.addEventListener("click", () => setPlaying(!playing), { signal });
  reduced.addEventListener("change", () => setPlaying(!reduced.matches), {
    signal,
  });
  rail.addEventListener(
    "pointerdown",
    () => {
      pressed = true;
    },
    { signal },
  );
  for (const type of ["pointerup", "pointercancel"])
    window.addEventListener(
      type,
      () => {
        if (pressed) {
          pressed = false;
          delay();
        }
      },
      { signal },
    );
  for (const type of ["wheel", "keydown", "touchend"])
    rail.addEventListener(type, delay, { passive: true, signal });
  document.addEventListener("visibilitychange", run, { signal });
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  observer.observe(rail);
  setPlaying(playing);
  signal.addEventListener("abort", () => {
    observer.disconnect();
    copy.remove();
    rail.scrollLeft = 0;
    cancelAnimationFrame(frame);
  });
}

function followReading(signal) {
  const cards = all("#results article");
  let active,
    queued = false;
  function paint() {
    queued = false;
    const center = innerHeight * 0.47;
    const bounds = $("#results").getBoundingClientRect();
    let next;
    if (bounds.top < center + 50 && bounds.bottom > center - 50) {
      let distance = Infinity;
      for (const card of cards) {
        const box = card.getBoundingClientRect(),
          delta = Math.abs(box.top + box.height / 2 - center);
        if (delta < distance) {
          next = card;
          distance = delta;
        }
      }
    }
    if (next !== active) {
      active?.classList.remove("reading");
      next?.classList.add("reading");
      active = next;
    }
  }
  function schedule() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => {
        if (!signal.aborted) paint();
      });
    }
  }
  for (const type of ["scroll", "resize"])
    window.addEventListener(type, schedule, { passive: true, signal });
  signal.addEventListener("abort", () => active?.classList.remove("reading"));
  paint();
}

function mountCompact() {
  const controller = new AbortController(),
    undo = [];
  function replace(selector, html) {
    const el = $(selector),
      nodes = [...el.childNodes];
    el.innerHTML = html;
    undo.push(() => el.replaceChildren(...nodes));
  }
  replace(".hero h1", "Обучение косметологов<br><em>в&nbsp;Медиэстетик</em>");
  replace(".hero p", "Онлайн-курс и очная практика<br>с личным наставником");
  replace(".actions .dot", "Бесплатные уроки");
  replace(
    ".strip",
    `<div class="highlights" tabindex="0" role="region" aria-label="Преимущества обучения">${highlightGroup()}</div><button class="motion-toggle" type="button"></button>`,
  );
  replace(
    "#lessons aside",
    "Посмотрите видеоуроки и прочитайте разбор от врачей Медиэстетик.",
  );
  const textLesson = $("#videos button:last-child");
  textLesson.removeAttribute("data-video");
  textLesson.dataset.tab = "0";
  undo.push(() => {
    delete textLesson.dataset.tab;
    textLesson.dataset.video = "lesson3";
  });
  replace("#videos button:last-child figure span", "Лонгрид");
  replace("#videos button:last-child strong", "Получить доступ");
  replace(".author figure figcaption", "Основатель Медиэстетик");
  replace(
    ".author p",
    "Создала программу на основе практики врачей Медиэстетик.",
  );
  replace(
    ".facts",
    '<div><b>30+</b>лет практики</div><div class="purple"><b>100+</b>врачей обучила</div><div class="dark"><b>2</b>авторских метода внедрила в России и СНГ</div>',
  );
  const numbers = $("#numbers");
  $("#program").before(numbers);
  undo.push(() => $("#program").after(numbers));
  replace("#numbers h2", "Курс и клиники <em>в цифрах</em>");
  replace("#numbers .heading small", "MeAcademy");
  replace(
    ".stats",
    `
 <article class="syllabus"><img src="assets/clinics.webp?v=photos2" alt=""><small>Микрообучение</small><div><b>28</b> видеоуроков</div><div><b>40</b> часов текстовых материалов</div></article>
 <article class="purple"><img src="assets/patients.webp?v=photos2" alt=""><div><b>30+</b> клиник</div><div><b>75 000+</b> пациентов ежегодно</div></article>
 <article class="dark"><h3>Доход врачей в месяц</h3><div class="pay-scale"><div><b>120 000 ₽</b>Начинающий<br>врач</div><div><b>500 000 ₽</b>Ведущий<br>врач</div><div><b>1 500 000 ₽</b>Эксперт</div></div></article>
 <article><div><b>4 месяца</b>очного обучения в клинике</div>Учитесь на опыте врачей Медиэстетик. Клиники работают более 30 лет.</article>`,
  );
  patients.forEach((value, i) =>
    replace(
      `#doctors article:nth-child(${i + 1}) .salary>div:last-child`,
      `<b>${value}</b>пациентов за карьеру`,
    ),
  );
  replace("#plans article:last-child p", practiceCopy);
  replace("#career h2", "Очная программа <em>для врачей</em>");
  replace("#career .heading small", "Медиэстетик");
  replace("#career aside", "Условия для врачей, прошедших отбор");
  replace(
    ".benefits article:nth-child(2)",
    "Стипендия для прошедших отбор<b>1 млн ₽</b><strong>120 000 ₽ в месяц до 9 месяцев, пока выплаты в процентах ниже стипендии. На процент можно перейти раньше.</strong>",
  );
  replace(
    ".benefits article:nth-child(3)",
    "<b>500+</b><strong>первичных пациентов за 15 месяцев программы</strong>",
  );
  const consult = document.createElement("article");
  consult.className = "consult";
  consult.innerHTML =
    "Свой консилиум<strong>Вы входите в команду врачей сети. Вместе с наставниками, тренерами и опытными коллегами разбираете сложные случаи во время учёбы и после.</strong>";
  $(".benefits article:nth-child(3)").after(consult);
  undo.push(() => consult.remove());


  followReading(controller.signal);
  return () => {
    controller.abort();
    undo.reverse().forEach((fn) => fn());
  };
}
let restoreWide, carouselController;
function applyLayout() {
  carouselController?.abort();
  if (compact.matches) restoreWide = mountCompact();
  else restoreWide?.();
  carouselController = new AbortController();
  startCarousel(carouselController.signal);
}
compact.addEventListener("change", applyLayout);
applyLayout();
