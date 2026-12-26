(() => {
  // Зарплата (тыс. ₽), пациенты, чек, оплаты, услуги (пары за первые и последние 3 месяца), новые работы, срок роста.
const stats=[
[339,189,226,2621,26310,495230,5946836,1.9,2.61,16,'2 года'],
[382,165,285,4778,23400,785300,6700836,1.7,2.61,16,'2 года'],
[343,61,203,4921,29623,300206,6013497,1.3,3.38,18,'1,5 года'],
[270,76,236,5642,20053,418820,4732497,1.3,3.38,18,'3 года'],
[250,110,236,6426,13000,706860,3068000,1.5,2.53,18,'2 года'],
[445,110,207,7580,37780,833800,7820380,1.5,2.53,18,'2 года'],
[470,67,176,8423,46840,564341,8244843,1.8,3.6,18,'2 года']];
const money=n=>n.toLocaleString('ru-RU')+' ₽';

  const section = $("#graduates");
  const stage = section.querySelector(".case");
  const row = section.querySelector(".row");
  const alumni = [
    ["ОА", "Ольга Алексеева", "Агаджанян Анна Ашотовна"],
    ...graduates,
  ];
  const portraits = [2, 9, 11, 4, 8, 6, 5];
  const order = [0, 2, 4, 1, 3, 5, 6];
  const mentors = {
    Трифонова: "doctor0",
    Агаджанян: "doctor1",
    Валити: "author",
  };
  let current = 0;
  function select(index) {
    current = (index + order.length) % order.length;
    const id = order[current];
    const [, name, mentor] = alumni[id];
    const quote = quotes.find((item) => item[1] === name);
    const photo = mentors[mentor.split(" ")[0]];
    section.querySelector(".pager span").textContent =
      "0" + (current + 1) + " / 07";
    const [salary,a,b,c,d,e,f,g,h,works,time]=stats[id];
stage.innerHTML = `
 <div class="portrait">
 <img src="assets/graduate-${portraits[id]}.webp" alt="${name}">
 ${id === 0 ? '<div class="tag">Главная история</div><div class="practice"><img src="assets/graduate-1.webp" alt="Практика в клинике"></div>' : ""}
 <div class="caption"><h3>${name}</h3>${quote ? quote[2] + " лет работает в Медиэстетик" : ""}</div>
 </div>
 <div class="story">
<div><h2>От junior до middle <span>за&nbsp;${time.replace(' ','&nbsp;')}</span></h2></div>
<div class="metrics"><div><strong>${salary} 000 ₽</strong>Зарплата в месяц</div><div><strong>+${b-a}</strong>Прирост пациентов</div><div><strong>+${works}</strong>Работ в портфолио</div></div>
<div class="numbers">${[['Период работы','Первые 3 мес.','Последние 3 мес.'],['Пациенты',a,b],['Средний чек',money(c),money(d)],['Сумма оплат',money(e),money(f)],['Услуг на пациента',g.toLocaleString('ru'),h.toLocaleString('ru')]].map(r=>'<div>'+r.map(v=>'<div>'+v+'</div>').join('')+'</div>').join('')}</div>
${quote?'<blockquote>'+quote[3]+'</blockquote>':''}
 <div class="foot"><div class="who">${photo ? '<img alt="" src="assets/' + photo + '.webp?v=portraits3">' : ""}<div><span>Наставник</span>${mentor}</div></div><a class="btn" href="#courses">Выбрать курс</a></div>
 </div>`;
    row.innerHTML = order
      .map((other, i) => {
        if (i === current) return "";
        const [, person, teacher] = alumni[other];
        return `<div class="person"><img loading="lazy" src="assets/graduate-${portraits[other]}.webp" alt=""><h3>${person.replace(" ", "<br>")}</h3><p><b>${stats[other][0]} 000 ₽ / мес.</b>Пациенты за 3 мес.<br><strong>${stats[other][1]} → ${stats[other][2]}</strong></p><button class="dot" data-index="${i}" aria-label="Читать историю — ${person}">Читать историю</button></div>`;
      })
      .join("");
    row.scrollLeft = 0;
  }
  row.addEventListener("click", (event) => {
    const button = event.target.closest("[data-index]");
    if (!button) return;
    select(Number(button.dataset.index));
    stage.scrollIntoView({ block: "start" });
  });
  section
    .querySelectorAll(".arrow")
    .forEach((el, i) => (el.onclick = () => select(current + (i ? 1 : -1))));
  let start;
  stage.addEventListener(
    "touchstart",
    (event) => {
      start = event.touches[0];
    },
    { passive: true },
  );
  stage.addEventListener("touchend", (event) => {
    if (!start) return;
    const end = event.changedTouches[0],
      dx = end.clientX - start.clientX;
    if (
      Math.abs(dx) > 55 &&
      Math.abs(dx) > Math.abs(end.clientY - start.clientY) * 1.5
    )
      select(current + (dx < 0 ? 1 : -1));
    start = null;
  });
  select(0);
})();
