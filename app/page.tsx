"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

const proof = [
  { value: "77", label: "студентов уже слушали перевод" },
  { value: "У вас", label: "систему можно поставить в контуре организации", feature: true },
  { value: "2", label: "университета проводили занятия" },
];

type Utterance = {
  id: string;
  atMs: number;
  lagMs: number;
  source: string;
  target: string;
  partial?: boolean;
};

const lectureUtterances: Utterance[] = [
  { id: "u0", atMs: 0, lagMs: 0, source: "Сегодня разберём, где в клетке идёт фотосинтез.", target: "今天我们来看光合作用在细胞中的哪个部位进行。" },
  { id: "u1", atMs: 400, lagMs: 550, source: "Фотосинтез происходит в хлоропластах при участии хлорофилла.", target: "光合作用在叶绿体中进行，叶绿素参与其中。" },
  { id: "u2", atMs: 2600, lagMs: 500, source: "Световая фаза запускается на мембранах тилакоидов.", target: "光反应在类囊体膜上启动。" },
  { id: "u3", atMs: 5200, lagMs: 480, source: "Хлорофилл поглощает свет и запускает цепь переноса электронов.", target: "叶绿素吸收光并启动电子传递链。" },
  { id: "u4", atMs: 7800, lagMs: 520, partial: true, source: "Дальше углерод фиксируется уже в цикле Кальвина.", target: "接下来碳在卡尔文循环中被固定。" },
  { id: "u5", atMs: 10200, lagMs: 450, source: "Этот слайд как раз про темновую фазу — следите за схемой.", target: "这页正是暗反应，请看示意图。" },
];

const lectureSlides = [
  { page: 4, of: 12, title: "光合作用在叶绿体中进行", caption: "Слайд, который видит слушатель" },
  { page: 5, of: 12, title: "卡尔文循环", caption: "Слайд сменился вместе с речью" },
];

const CYCLE_MS = 12000;
const SLIDE_AT_MS = 9000;
const PARTIAL_MS = 350;

type VisiblePair = {
  instanceId: string;
  source: string;
  showTarget: boolean;
  displayTarget: string;
};

function pairsAt(elapsed: number): VisiblePair[] {
  const out: VisiblePair[] = [];
  const endCycle = Math.floor(elapsed / CYCLE_MS);
  const startCycle = Math.max(0, endCycle - 1);
  for (let cycle = startCycle; cycle <= endCycle; cycle += 1) {
    const local = elapsed - cycle * CYCLE_MS;
    for (const utterance of lectureUtterances) {
      if (utterance.atMs > local) continue;
      const showTarget = local >= utterance.atMs + utterance.lagMs;
      let displayTarget = utterance.target;
      if (utterance.partial && showTarget && local < utterance.atMs + utterance.lagMs + PARTIAL_MS) {
        displayTarget = `${utterance.target.slice(0, Math.max(4, utterance.target.length - 3))}…`;
      }
      out.push({
        instanceId: `${cycle}-${utterance.id}`,
        source: utterance.source,
        showTarget,
        displayTarget,
      });
    }
  }
  return out.slice(-3);
}

function slideAt(elapsed: number) {
  return elapsed % CYCLE_MS >= SLIDE_AT_MS ? 1 : 0;
}

const staticPairs = lectureUtterances.slice(0, 3).map((utterance) => ({
  instanceId: `static-${utterance.id}`,
  source: utterance.source,
  showTarget: true,
  displayTarget: utterance.target,
}));

const lifecycle = [
  { phase: "До начала", tone: "mint", title: "Готовим сеанс", points: ["Языки и термины лекции или доклада", "Как зал зайдёт: ссылка или QR-код", "Где будут храниться речь и слайды"] },
  { phase: "Во время", tone: "night", title: "Переводим, пока говорят", points: ["Живой перевод речи", "Слайд на языке слушателя", "Текст и голос в браузере"] },
  { phase: "После", tone: "copper", title: "Оставляем материалы", points: ["Текст выступления", "Слайды и переводы", "Можно вернуться к занятию"] },
];

const bundle = [
  { title: "Перевод", lead: "Живая речь", text: "Слушатель слышит перевод того, что говорят с кафедры или со сцены. Выступающий ничего не переделывает." },
  { title: "Слайды", lead: "Тот же экран", text: "Слайд меняется вместе с речью. Не нужно фотографировать доску и ждать, пока схема доедет в переводчик." },
  { title: "Текст", lead: "Можно читать", text: "Перевод идёт строкой на телефоне или ноутбуке. Удобно, если зал шумный или язык на слух тяжёлый." },
  { title: "Голос", lead: "Можно слушать", text: "Наушники с телефона. Кабины и раздатчик на каждое кресло не нужны." },
];

const audiences = [
  { title: "Университеты", text: "Иностранный студент в общем потоке слышит преподавателя и видит слайды на своём языке." },
  { title: "Конференции", text: "Гость слушает доклад и читает материалы в одном окне. Программу ставить не нужно." },
  { title: "Организаторы", text: "Один сеанс на зал, трансляцию и смешанный формат. Кабины на каждый язык не собираем." },
  { title: "Преподаватели и докладчики", text: "Говорите как обычно. Отдельную версию презентации готовить не нужно." },
  { title: "IT и безопасность", text: "Систему можно поставить у вас. Речь и слайды не обязаны уходить в чужое облако." },
  { title: "Деловые мероприятия", text: "Несколько языков в одном зале. Вход по ссылке или QR-коду." },
];

const faqs = [
  { q: "Сколько это стоит?", a: "Сначала показ на ваших материалах. Потом считаем пилот: языки, длительность, зал или аудитория, нужно ли ставить систему у вас. Это не цена одного переводчика на один язык — речь, слайды, текст и голос идут в одном сеансе." },
  { q: "Для каких форматов это подходит?", a: "Для лекции, семинара, конференции, трансляции и смешанного зала. Выступающий работает как обычно. Слушатель читает или слушает перевод и видит слайды на своём языке." },
  { q: "Как слушатель подключается?", a: "По ссылке или QR-коду, с телефона, планшета или ноутбука. Программу ставить не нужно. Можно читать текст и слушать голос." },
  { q: "Какие языки вы поддерживаете?", a: "Состав языков подбираем под зал. На живых занятиях уже проверяли шесть языков в одной аудитории, в том числе английский, китайский, французский." },
  { q: "Насколько точный перевод?", a: "Систему дообучали на учебных лекциях со своей терминологией. Слайд идёт вместе с речью, чтобы не терялась схема и термин на экране. Точность на вашем предмете или докладе проверяем на показе." },
  { q: "Нужны ли Zoom, кабины или отдельное приложение?", a: "Нет. Берём звук с площадки и слайды. Слушатель входит через браузер. Кабины на каждый язык не собираем." },
  { q: "Где обрабатываются данные?", a: "Систему можно поставить у вас, а не в чужом облаке. Как хранить речь, слайды и перевод, согласуем с IT и службой безопасности до запуска." },
  { q: "Студенты перестанут учить русский?", a: "Нет. Билингво помогает понять сложную лекцию, а не заменяет язык. Студент по-прежнему слышит русскую речь и рядом видит перевод." },
];

export default function Home() {
  const [theme, setTheme] = useState<"living" | "copper">("living");
  const [demoOpen, setDemoOpen] = useState(false);
  const [bundleTab, setBundleTab] = useState(0);
  const [pairs, setPairs] = useState<VisiblePair[]>(() => pairsAt(0));
  const currentBundle = bundle[bundleTab];
  const [slideIndex, setSlideIndex] = useState(0);
  const currentSlide = lectureSlides[slideIndex];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setPairs(staticPairs);
      setSlideIndex(1);
      return;
    }

    let elapsed = 0;
    let last = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (demoOpen || document.hidden) {
        last = now;
        return;
      }
      elapsed += now - last;
      last = now;
      setPairs(pairsAt(elapsed));
      setSlideIndex(slideAt(elapsed));
    }, 100);

    return () => window.clearInterval(timer);
  }, [demoOpen]);

  useEffect(() => {
    if (!demoOpen) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setDemoOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", close); };
  }, [demoOpen]);

  function submitDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = [
      `Имя: ${data.get("name")}`,
      `Организация: ${data.get("organization")}`,
      `Контакт: ${data.get("contact")}`,
      `Сценарий: ${data.get("scenario")}`,
    ].join("\n");
    window.location.href = `mailto:info@agropromcifra.ru?subject=${encodeURIComponent("Запрос показа Билингво")}&body=${encodeURIComponent(body)}`;
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Билингво — на главную"><img className="brand-logo-mark" src="/bilingvo-symbol.png" alt="" /><span>Билингво</span></a>
        <nav aria-label="Навигация по странице"><a href="#scenarios">Для кого</a><a href="#bundle">Решения</a><a href="#questions">Вопросы</a></nav>
        <button className="button button-small header-cta" type="button" onClick={() => setDemoOpen(true)}>Получить личный демо</button>
        <button className="theme-toggle" type="button" onClick={() => setTheme(theme === "living" ? "copper" : "living")} aria-label="Переключить цветовую тему">
          <span className={`theme-dot theme-dot-living ${theme === "living" ? "active" : ""}`} />
          <span className={`theme-dot theme-dot-copper ${theme === "copper" ? "active" : ""}`} />
          <b>{theme === "living" ? "Тёплый акцент" : "Базовая"}</b>
        </button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="context-line">Для лекций, конференций и деловых мероприятий</p>
          <h1>Спикер говорит.<br /><em>Слушатели понимают.</em></h1>
          <p className="hero-text">Синхронный перевод речи и материалов. Слушатель открывает его в браузере. Систему можно поставить у вас — не в чужом облаке.</p>
          <div className="hero-actions">
            <button className="button" type="button" onClick={() => setDemoOpen(true)}>Получить личный демо <span aria-hidden="true">↗</span></button>
            <a className="hero-secondary" href="#bundle">Что входит в сеанс</a>
          </div>
          <p className="hero-note">Без установки. Телефон, планшет или ноутбук.</p>
        </div>

        <section className="translation-demo" aria-label="Демонстрация синхронного перевода">
          <div className="demo-topbar"><span className="live"><i /> Идёт перевод</span><span>Биохимия растений · занятие 3</span></div>
          <div className="demo-slide">
            <div>
              <span className="caption">Слайд меняется вместе с речью · {currentSlide.page} из {currentSlide.of}</span>
              <strong>{currentSlide.title}</strong>
              <small>{currentSlide.caption}</small>
            </div>
            <div className="wave active-wave" aria-hidden="true">{[14, 22, 32, 42, 36, 52, 34, 44, 28, 20, 12].map((height, i) => <span key={i} style={{ height, animationDelay: `${i * 70}ms` }} />)}</div>
          </div>
          <div className="demo-stream" aria-hidden="true">
            {pairs.map((pair) => (
              <article className="demo-pair" key={pair.instanceId}>
                <span className="caption">Спикер · русский</span>
                <p className="demo-source">{pair.source}</p>
                {pair.showTarget ? (
                  <>
                    <span className="caption">Перевод · китайский</span>
                    <p className="demo-target">{pair.displayTarget}</p>
                  </>
                ) : null}
              </article>
            ))}
          </div>
          <div className="demo-footer"><span>RU → 中文</span><span>Так видит слушатель</span></div>
          <button className="button demo-cta" type="button" onClick={() => setDemoOpen(true)}>Получить личный демо <span aria-hidden="true">↗</span></button>
        </section>
      </section>

      <section className="proof-strip" aria-label="Что уже проверяли на занятиях">
        <div className="proof-grid">{proof.map((item) => <div className={`proof-item${item.feature ? " proof-item-feature" : ""}`} key={item.value + item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div>
        <ul className="trust-bar" aria-label="Чем это отличается">
          <li>Речь и слайды вместе</li>
          <li>Браузер, без установки</li>
          <li>6 языков уже проверяли в одной аудитории</li>
          <li>Без кабин на каждый язык</li>
        </ul>
      </section>

      <section className="partners-section" aria-labelledby="partners-title">
        <div className="partners-heading">
          <p className="context-line">Где уже читали с переводом</p>
          <h2 id="partners-title">Два университета. Настоящие лекции.</h2>
          <p>Преподаватели ничего не меняли в занятии. Иностранные студенты слушали перевод речи и видели слайды на своём языке.</p>
        </div>
        <div className="partner-grid">
          <a className="partner-card" href="https://www.timacad.ru" target="_blank" rel="noreferrer"><span className="partner-mark partner-mark-tim">Т</span><span className="partner-name"><strong>РГАУ–МСХА</strong><span>имени К. А. Тимирязева</span></span><small>Лекции проходили здесь</small></a>
          <a className="partner-card" href="https://www.rudn.ru" target="_blank" rel="noreferrer"><span className="partner-mark partner-mark-rudn">РУДН</span><span className="partner-name"><strong>РУДН</strong><span>имени Патриса Лумумбы</span></span><small>Лекции проходили здесь</small></a>
        </div>
      </section>

      <section className="section lifecycle-section">
        <div className="section-heading split-heading"><div><p className="context-line">Не только живой перевод</p><h2>До, во время<br />и после выступления</h2></div><p>Готовим сеанс, ведём перевод речи и слайдов, пока говорят, и оставляем материалы, когда зал уже разошёлся.</p></div>
        <div className="lifecycle-grid">{lifecycle.map((item) => (
          <article className={`lifecycle-card tone-${item.tone}`} key={item.phase}>
            <div className="lifecycle-visual" aria-hidden="true"><span>{item.phase}</span></div>
            <h3>{item.title}</h3>
            <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
          </article>
        ))}</div>
        <ul className="compliance-bar" aria-label="Как устроен контур">
          <li>Речь и слайды вместе</li>
          <li>Браузер, без установки</li>
          <li>Можно поставить у вас</li>
          <li>Без кабин на каждый язык</li>
        </ul>
      </section>

      <section className="section bundle-section" id="bundle">
        <div className="section-heading centered">
          <p className="context-line">Не четыре разных сервиса</p>
          <h2>Четыре продукта в одном сеансе</h2>
          <p>Перевод, слайды, текст и голос. Слушатель видит речь и тот слайд, о котором сейчас говорят. Можно читать и слушать.</p>
        </div>
        <div className="bundle-tabs" role="tablist" aria-label="Что входит в сеанс">
          {bundle.map((item, index) => (
            <button className={index === bundleTab ? "is-active" : ""} type="button" role="tab" aria-selected={index === bundleTab} key={item.title} onClick={() => setBundleTab(index)}>{item.title}</button>
          ))}
        </div>
        <article className="bundle-panel">
          <span>{currentBundle.lead}</span>
          <h3>{currentBundle.title}</h3>
          <p>{currentBundle.text}</p>
        </article>
      </section>

      <section className="section audience-section" id="scenarios">
        <div className="section-heading centered">
          <p className="context-line">Для кого</p>
          <h2>Один сеанс — лекция, конференция и зал</h2>
          <p>Вуз и конференция здесь рядом. Дальше — те, кто собирает зал, говорит с кафедры и отвечает за данные.</p>
        </div>
        <div className="audience-grid">{audiences.map((item) => <article className="audience-card" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      </section>

      <section className="section materials-section">
        <div className="materials-copy">
          <p className="context-line">После сеанса</p>
          <h2>Материалы остаются<br />в одном месте.</h2>
          <p>Не разъезжаются по чатам и почте. Можно вернуться к лекции или докладу: речь, слайды и перевод рядом.</p>
          <ul>
            <li>запись речи и перевода;</li>
            <li>слайды на языке слушателя;</li>
            <li>можно открыть с телефона или ноутбука.</li>
          </ul>
        </div>
        <div className="device-stage" aria-label="Демонстрация Билингво на ноутбуке и телефоне">
          <div className="laptop-device"><div className="laptop-camera" /><div className="laptop-screen"><div className="device-toolbar"><span><i /> Международная конференция</span><b>English⌄</b></div><div className="device-session-title"><span>Сессия идёт</span><strong>Технологии устойчивого развития</strong></div><div className="device-source"><small>СПИКЕР · РУССКИЙ</small><p>Новые технологии помогают эффективнее использовать ресурсы.</p></div><div className="device-translation"><small>TRANSLATION · ENGLISH</small><p>New technologies help us use resources more efficiently.</p></div></div><div className="laptop-base" /></div>
          <div className="phone-device"><div className="phone-speaker" /><div className="phone-screen"><div className="phone-toolbar"><span>Билингво</span><b>中文⌄</b></div><span className="phone-live"><i /> Прямой эфир</span><small>翻译 · 中文</small><p>新技术帮助我们更有效地利用资源。</p><div className="phone-wave" aria-hidden="true">{[18, 28, 42, 24, 48, 34, 20, 38, 26].map((height, i) => <i key={i} style={{ height }} />)}</div><span className="phone-caption">Текст · голос · материалы</span></div></div>
        </div>
      </section>

      <section className="section faq-section" id="questions"><div className="section-heading split-heading"><div><p className="context-line">Спикер говорит. Слушатели понимают.</p><h2>Что обычно спрашивают</h2></div><p>Цена, форматы, доступ, языки, точность, звук и то, где будут жить данные.</p></div><div className="faq-list">{faqs.map((faq, index) => <details key={faq.q} open={index === 0}><summary>{faq.q}<span aria-hidden="true">+</span></summary><p>{faq.a}</p></details>)}</div></section>

      <section className="closing"><div><p className="context-line context-line-dark">Следующий шаг</p><h2>Хотите увидеть Билингво<br />на своих материалах?</h2></div><div className="closing-action"><p>Покажем перевод речи и слайдов на фрагменте вашей лекции или доклада. Потом скажем, как это поставить в аудитории или в зале.</p><button className="button button-light" type="button" onClick={() => setDemoOpen(true)}>Получить личный демо <span aria-hidden="true">↗</span></button><a className="phone" href="tel:+74951203955">+7 (495) 120-39-55</a></div></section>

      <footer><a className="brand footer-brand" href="#top"><span className="footer-logo-plate"><img className="brand-logo-mark" src="/bilingvo-symbol.png" alt="" /></span><span>Билингво</span></a><p>Продукт АО «Агропромцифра» · 2026</p><a href="https://agropromcifra.ru" target="_blank" rel="noreferrer">agropromcifra.ru ↗</a></footer>

      {demoOpen && <div className="demo-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setDemoOpen(false)}>
        <section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
          <button className="modal-close" type="button" onClick={() => setDemoOpen(false)} aria-label="Закрыть">×</button>
          <div className="modal-copy"><p className="context-line">Показ на ваших материалах</p><h2 id="demo-modal-title">Посмотрим, как это звучит у вас</h2><p>Пришлите запись лекции или доклада и напишите, какие языки нужны. Мы покажем перевод речи и слайдов.</p><ul><li>живая речь и слайды вместе;</li><li>вход слушателя через браузер;</li><li>при необходимости — установка у вас, не в чужом облаке.</li></ul></div>
          <form className="demo-form" onSubmit={submitDemo}>
            <label>Имя<input name="name" autoComplete="name" required placeholder="Как к вам обращаться" /></label>
            <label>Организация<input name="organization" autoComplete="organization" required placeholder="Университет, компания или мероприятие" /></label>
            <label>Телефон или почта<input name="contact" autoComplete="email" required placeholder="Как с вами связаться" /></label>
            <label>Для чего нужен показ<select name="scenario" required defaultValue=""><option value="" disabled>Лекция или конференция</option><option>Университет</option><option>Конференция</option><option>Деловое мероприятие</option><option>Другое</option></select></label>
            <label className="consent"><input name="consent" type="checkbox" required /><span>Согласен на обработку персональных данных, чтобы мы могли ответить на заявку</span></label>
            <button className="button modal-submit" type="submit">Отправить заявку <span aria-hidden="true">↗</span></button>
            <small>Откроется почтовая программа с уже заполненным письмом.</small>
          </form>
        </section>
      </div>}
    </main>
  );
}
