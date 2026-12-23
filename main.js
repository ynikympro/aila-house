{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ролики играют только на экране
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting && !calm) e.target.play().catch(() => {}); else e.target.pause();
}), { threshold: .2 });
$$('video[data-loop]').forEach(v => seen.observe(v));

const bar = $('.bar');
addEventListener('scroll', () => bar.classList.toggle('solid', scrollY > innerHeight * .8), { passive: true });

// облёт: прокрутка двигает видео
const fly = $('#fly'), stops = $$('#stops li'), times = stops.map(s => +s.dataset.t), LEN = 24;
const show = t => { let i = times.length - 1; while (i && t < times[i]) i--; stops.forEach((s, k) => s.classList.toggle('on', k === i)); };
show(0);
// видео целиком в памяти, иначе перемотка на телефоне рывками
const load = new IntersectionObserver(async es => {
  if (!es.some(e => e.isIntersecting)) return;
  load.disconnect();
  try { fly.src = URL.createObjectURL(await (await fetch('media/flight.mp4')).blob()); }
  catch { fly.src = 'media/flight.mp4'; }
  fly.load(); fly.play().then(() => fly.pause()).catch(() => {}); // iOS показывает кадры только после play
}, { rootMargin: '250% 0px' });
load.observe($('.flight'));

gsap.registerPlugin(ScrollTrigger);
const pos = { t: 0 };
// при отключённой анимации вместо облёта один неподвижный кадр на подпись
const frame = () => calm ? times.filter(t => t <= pos.t).pop() + 1 : pos.t;
gsap.to(pos, { t: LEN - .06, ease: 'none', scrollTrigger: { trigger: '.flight', start: 'top top', end: 'bottom bottom', scrub: calm ? true : .6 },
  onUpdate() {
    show(pos.t); $('#prog').style.transform = `scaleX(${pos.t / LEN})`;
    if (fly.readyState > 1 && !fly.seeking) fly.currentTime = frame();
  } });
fly.addEventListener('seeked', () => { if (Math.abs(fly.currentTime - frame()) > .05) fly.currentTime = frame(); });
fly.addEventListener('loadeddata', () => { fly.currentTime = frame(); });

// план: a и b в метрах от углов поля, как в модели; снимок 240 на 240 м с центром (86, 78)
const MAP = [['Въезд гостей', 66, -14, 'g'], ['Парковка на 10 машин', 40, 28, 'g'], ['Двор-подкова', 82, 46, 'g'], ['Клуб', 57, 98, 'g'],
  ['Гостевой домик', 25, 126, 'g'], ['Гостевой домик', 25, 170, 'g'], ['Костёр', 42, 146, 'g'],
  ['Конюшня', 82, 74, 'h'], ['Манеж 20×60', 76, 134, 'h'], ['Крытая бочка', 138, 134, 'h'], ['Открытая бочка', 131, 171, 'h'], ['Плац 30×60', 30, 82, 'h'], ['Дорожка 1430 м', 26, 193, 'h'],
  ['Служебный въезд', 134, -14, 's'], ['Сено и опилки', 106, 92, 's'], ['Ангар для техники', 142, 76, 's'], ['Домик рабочих', 134, 33, 's']];
$('#map').insertAdjacentHTML('beforeend', MAP.map(([n, a, b, k]) => `<b class="${k}" style="left:${((a - 86) / 240 + .5) * 100}%;top:${(.5 - (b - 78) / 240) * 100}%">${n}</b>`).join(''));
const WHO = { all: 'Светлым отмечено то, что видит только персонал.',
  g: 'Ворота, парковка, двор, клуб с террасой на плац. Дальше тропа к домикам, пруду и костру. Всё это на западной стороне.',
  h: 'Из денника под крышей в манеж или крытую бочку. Летом отдельные выходы на плац, в поле и на дорожку.',
  s: 'Свой въезд с востока. Сено и опилки разгружают со служебного двора, от лошадей их отделяет глухая каменная стена.' };
const pick = w => { $$('.who button').forEach(b => b.setAttribute('aria-pressed', b.dataset.who === w)); $$('#map b').forEach(b => b.classList.toggle('off', w !== 'all' && !b.classList.contains(w))); $('#who-text').textContent = WHO[w]; };
$('.who').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.who); });
pick(matchMedia('(max-width: 820px)').matches ? 'g' : 'all'); // на телефоне все подписи сразу не помещаются

// слова вчерашнего дня зачёркиваются при прокрутке
if (!calm) gsap.from('.was span', { backgroundSize: '0% 1px', duration: .5, stagger: .18, ease: 'power2.out', scrollTrigger: { trigger: '.was', start: 'top 60%' } });

// порода: 500 точек, 40 закрашены
$('#dots').innerHTML = Array.from({ length: 500 }, (_, i) => `<i${i < 40 ? ' class="on"' : ''}></i>`).join('');
if (!calm) gsap.from('#dots i.on', { backgroundColor: '#3a332a', duration: .3, stagger: .04, scrollTrigger: { trigger: '#dots', start: 'top 75%' } });
}
