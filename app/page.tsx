"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

const proof = [
  { value: "Российская", label: "разработка АО «Агропромцифра»" },
  { value: "До 100", label: "языков в заявленной конфигурации — нужную пару проверяем на демо", feature: true },
  { value: "До 2 сек", label: "задержка перевода речи по техническому описанию" },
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
  { phase: "После", tone: "copper", title: "Собираем результаты", points: ["Двуязычный текст выступления", "Слайды и переводы", "Доступ к материалам сеанса"] },
];

const fieldProof = [
  { value: "77", label: "студентов участвовали в учебных сессиях" },
  { value: "4", label: "сессии прошли на двух площадках" },
  { value: "6", label: "языков проверяли в аудиториях" },
  { value: "3", label: "дисциплины со специальной терминологией" },
];

const currentWays = [
  { title: "Переводчик в телефоне", text: "Переводит отдельный фрагмент. Пока слушатель читает результат, выступление уже ушло дальше." },
  { title: "Слайды отдельно от речи", text: "Переведённая схема и объяснение приходят в разное время. Связь между ними приходится восстанавливать самому." },
  { title: "Отдельный контур на каждый язык", text: "С ростом числа языков растут число специалистов, координация и требования к оборудованию площадки." },
];

const launchNeeds = [
  { title: "Сценарий", text: "Дата, формат, ожидаемое число слушателей и нужные языки." },
  { title: "Звук", text: "Сигнал микрофона, микшера или трансляции — способ подключения согласуем с площадкой." },
  { title: "Материалы", text: "Презентация и список специальных терминов, если их нужно подготовить заранее." },
  { title: "Размещение", text: "Вместе с IT и ИБ определяем, где обрабатываются и хранятся речь, слайды и перевод." },
];

const bundle = [
  { title: "Перевод", lead: "Живая речь", text: "Слушатель слышит перевод того, что говорят с кафедры или со сцены. Выступающий ничего не переделывает." },
  { title: "Слайды", lead: "Тот же экран", text: "Слайд меняется вместе с речью. Не нужно фотографировать доску и ждать, пока схема доедет в переводчик." },
  { title: "Текст", lead: "Можно читать", text: "Перевод идёт строкой на телефоне или ноутбуке. Удобно, если зал шумный или язык на слух тяжёлый." },
  { title: "Голос", lead: "Можно слушать", text: "Наушники с телефона. Кабины и раздатчик на каждое кресло не нужны." },
];

const audiences = [
  { title: "Образовательные учреждения", text: "Когда иностранные студенты учатся на русском, помочь им понимать профессиональную речь и слайды в общем потоке — без отдельной версии каждой лекции." },
  { title: "Организаторы конференций и форумов", text: "Когда спикеры и гости говорят на разных языках, провести многоязычную сессию без установки приложений и кабин на каждый язык." },
  { title: "Корпорации", text: "Когда международная команда собирается на встречу, обучение или презентацию, дать всем одинаковый доступ к речи и материалам." },
  { title: "Государственные и отраслевые площадки", text: "Когда в обсуждении участвуют делегации и эксперты из разных стран, обеспечить перевод и сохранить материалы в согласованном контуре." },
];

const roleJobs = [
  { role: "Слушателю", title: "Следить за выступлением на своём языке", text: "Речь, перевод и нужный слайд приходят в одном потоке. Не нужно переводить отдельные фразы и терять следующую часть выступления.", points: ["выбрать язык", "читать или слушать", "открыть с телефона или ноутбука"] },
  { role: "Организатору", title: "Собрать несколько языков в одной сессии", text: "Одна ссылка или QR-код для зала, онлайн-трансляции и гибридного формата. Языки и доступ настраиваются до начала.", points: ["один сеанс для площадки", "речь и слайды синхронно", "материалы после события"] },
  { role: "Спикеру", title: "Выступать в привычном формате", text: "Спикер говорит и меняет слайды как обычно. Отдельную презентацию для каждой языковой группы готовить не требуется.", points: ["обычный микрофон", "PDF-презентация", "без управления переводом"] },
  { role: "IT и ИБ", title: "Разместить решение в согласованном контуре", text: "Архитектуру, хранение речи и материалов согласуем до запуска. При необходимости систему можно развернуть на оборудовании заказчика.", points: ["on-premise-размещение", "доступ через браузер", "согласование хранения данных"] },
];

const faqs = [
  { q: "Сколько это стоит?", a: "Сначала показываем работу на ваших материалах. Затем рассчитываем конфигурацию: языки, длительность, зал или аудитория, способ размещения. Речь, слайды, текст и голос входят в один сеанс." },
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
  const [leadMode, setLeadMode] = useState<"demo" | "materials" | null>(null);
  const [bundleTab, setBundleTab] = useState(0);
  const [roleTab, setRoleTab] = useState(0);
  const [pairs, setPairs] = useState<VisiblePair[]>(() => pairsAt(0));
  const currentBundle = bundle[bundleTab];
  const currentRole = roleJobs[roleTab];
  const [slideIndex, setSlideIndex] = useState(0);
  const currentSlide = lectureSlides[slideIndex];
  const demoOpen = leadMode !== null;

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      const reducedTimer = window.setTimeout(() => {
        setPairs(staticPairs);
        setSlideIndex(1);
      }, 0);
      return () => window.clearTimeout(reducedTimer);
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
    const close = (event: KeyboardEvent) => event.key === "Escape" && setLeadMode(null);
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
      `Языки: ${data.get("languages")}`,
      `Ориентировочная дата: ${data.get("date") || "не указана"}`,
      `Комментарий: ${data.get("details") || "не указан"}`,
    ].join("\n");
    const subject = leadMode === "materials" ? "Запрос примера материалов Билингво" : "Заказать звонок по Билингво";
    window.location.href = `mailto:info@agropromcifra.ru?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Билингво — на главную"><img className="brand-logo-mark" src="/bilingvo-symbol.png" alt="" /><span>Билингво</span></a>
        <nav aria-label="Навигация по странице"><a href="#scenarios">Для кого</a><a href="#bundle">Решения</a><a href="#questions">Вопросы</a></nav>
        <button className="button button-small header-cta" type="button" onClick={() => setLeadMode("demo")}>Заказать звонок</button>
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
          <p className="hero-text">Билингво — система синхронного перевода речи и материалов. Каждый слушатель выбирает язык и подключается через браузер, а решение можно развернуть в контуре организации.</p>
          <div className="hero-actions">
            <button className="button" type="button" onClick={() => setLeadMode("demo")}>Заказать звонок <span aria-hidden="true">↗</span></button>
          </div>
          <p className="hero-note">Без установки. Телефон, планшет или ноутбук.</p>
        </div>

        <section className="translation-demo" aria-label="Демонстрация синхронного перевода">
          <button className="demo-hit-area" type="button" onClick={() => setLeadMode("demo")}><span className="sr-only">Открыть форму и заказать звонок</span></button>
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
          <button className="button demo-cta" type="button" onClick={() => setLeadMode("demo")}>Заказать звонок <span aria-hidden="true">↗</span></button>
        </section>
      </section>

      <section className="proof-strip" aria-label="Что уже проверяли на занятиях">
        <div className="proof-grid">{proof.map((item) => <div className={`proof-item${item.feature ? " proof-item-feature" : ""}`} key={item.value + item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div>
        <ul className="trust-bar" aria-label="Чем это отличается">
          <li>Речь и слайды вместе</li>
          <li>Браузер, без установки</li>
          <li>6 языков проверены на учебных сессиях</li>
          <li>2 вуза и 4 учебные сессии</li>
        </ul>
        <small>Возможности по числу языков и задержке приведены по техническим материалам UniLecture. Для конкретного сценария проверяем языковую пару, звук и терминологию на демонстрации.</small>
      </section>

      <section className="partners-section" aria-labelledby="partners-title">
        <div className="partners-heading">
          <p className="context-line">Где проходили учебные апробации</p>
          <h2 id="partners-title">Две площадки. Четыре учебные сессии.</h2>
          <p>Три последовательные сессии прошли в Тимирязевской академии, одна — в ГУЗ. Преподаватели вели занятия в привычном формате.</p>
        </div>
        <div className="partner-grid">
          <a className="partner-card" href="https://www.timacad.ru" target="_blank" rel="noreferrer"><span className="partner-mark partner-mark-tim">Т</span><span className="partner-name"><strong>РГАУ–МСХА</strong><span>имени К. А. Тимирязева</span></span><small>Лекции проходили здесь</small></a>
          <a className="partner-card" href="https://guz.ru" target="_blank" rel="noreferrer"><span className="partner-mark partner-mark-guz">ГУЗ</span><span className="partner-name"><strong>ГУЗ</strong><span>Государственный университет по землеустройству</span></span><small>Учебная апробация проходила здесь</small></a>
        </div>
        <div className="field-proof" aria-label="Результаты учебных сессий">{fieldProof.map((item) => <div key={item.value + item.label}><strong>{item.value}</strong><span>{item.label}</span></div>)}</div>
      </section>

      <section className="section contrast-section" aria-labelledby="contrast-title">
        <div className="contrast-copy">
          <p className="context-line">Когда перевод живёт отдельно</p>
          <h2 id="contrast-title">Слушатель сам собирает смысл из речи, терминов и слайдов.</h2>
          <p>Обычный переводчик в телефоне помогает с одной фразой, но не держит ход выступления. На лекции и конференции важен не отдельный перевод, а связный контекст.</p>
        </div>
        <div className="contrast-board">
          <div className="current-way-list">{currentWays.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
          <article className="bilingvo-way">
            <span>Билингво</span>
            <h3>Речь и соответствующий материал идут в одном потоке.</h3>
            <ul><li>одна ссылка или QR-код для зала;</li><li>каждый слушатель выбирает свой язык;</li><li>слайд меняется вместе с речью;</li><li>перевод можно читать или слушать.</li></ul>
          </article>
        </div>
      </section>

      <section className="section lifecycle-section">
        <div className="section-heading split-heading"><div><p className="context-line">Больше, чем перевод в моменте</p><h2>Один поток контента<br />до, во время и после</h2></div><p>Готовим языки и материалы, ведём перевод речи и слайдов, пока говорят, и сохраняем результаты после события.</p></div>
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
          <p className="context-line">Один сеанс — четыре результата</p>
          <h2>Речь, слайды, текст и голос работают вместе</h2>
          <p>Не нужно собирать четыре отдельных сервиса. Слушатель видит речь и тот слайд, о котором сейчас говорят, и сам выбирает — читать или слушать.</p>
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
          <p className="context-line">Для каких организаций</p>
          <h2>Когда в одной аудитории звучат разные языки</h2>
          <p>Четыре сценария, в которых Билингво помогает провести лекцию, встречу или событие без отдельного языкового контура для каждой группы.</p>
        </div>
        <div className="audience-grid">{audiences.map((item) => <article className="audience-card" key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
      </section>

      <section className="section language-context-section" aria-labelledby="language-context-title">
        <div className="language-stat"><strong>35%</strong><span>иностранных студентов назвали языковой барьер и сложность изучения русского одной из самых трудных сторон пребывания в России</span></div>
        <div className="language-context-copy"><p className="context-line">Русский остаётся языком обучения</p><h2 id="language-context-title">Содержание лекции не должно теряться, пока язык ещё развивается.</h2><p>Билингво не заменяет изучение русского. Студент слышит исходную речь и одновременно видит перевод, чтобы следить за предметом и профессиональными терминами в темпе занятия.</p><a href="https://b1.ru/local/assets/surveys/b1-asi-foreign-students-tourism-survey-july-2025.pdf" target="_blank" rel="noreferrer">Исследование Б1 и АСИ, 2025 ↗</a></div>
      </section>

      <section className="section materials-section" aria-labelledby="role-jobs-title">
        <div className="materials-copy">
          <p className="context-line">Интерфейс следует за задачей</p>
          <h2 id="role-jobs-title">Каждому — свой результат в одном сеансе.</h2>
          <div className="role-tabs" role="tablist" aria-label="Задачи участников">
            {roleJobs.map((item, index) => <button className={index === roleTab ? "is-active" : ""} type="button" role="tab" aria-selected={index === roleTab} key={item.role} onClick={() => setRoleTab(index)}>{item.role}</button>)}
          </div>
          <article className="role-panel"><h3>{currentRole.title}</h3><p>{currentRole.text}</p><ul>{currentRole.points.map((point) => <li key={point}>{point}</li>)}</ul></article>
        </div>
        <div className="device-stage" aria-label="Демонстрация Билингво на ноутбуке и телефоне">
          <div className="laptop-device"><div className="laptop-camera" /><div className="laptop-screen"><div className="device-toolbar"><span><i /> Международная конференция</span><b>English⌄</b></div><div className="device-session-title"><span>Сессия идёт</span><strong>Технологии устойчивого развития</strong></div><div className="device-source"><small>СПИКЕР · РУССКИЙ</small><p>Новые технологии помогают эффективнее использовать ресурсы.</p></div><div className="device-translation"><small>TRANSLATION · ENGLISH</small><p>New technologies help us use resources more efficiently.</p></div></div><div className="laptop-base" /></div>
          <div className="phone-device"><div className="phone-speaker" /><div className="phone-screen"><div className="phone-toolbar"><span>Билингво</span><b>中文⌄</b></div><span className="phone-live"><i /> Прямой эфир</span><small>翻译 · 中文</small><p>新技术帮助我们更有效地利用资源。</p><div className="phone-wave" aria-hidden="true">{[18, 28, 42, 24, 48, 34, 20, 38, 26].map((height, i) => <i key={i} style={{ height }} />)}</div><span className="phone-caption">Текст · голос · материалы</span></div></div>
        </div>
      </section>

      <section className="section readiness-section" aria-labelledby="readiness-title">
        <div className="readiness-heading"><p className="context-line">Запуск без перестройки выступления</p><h2 id="readiness-title">Что понадобится от организации</h2><p>До звонка не нужно готовить техническое задание. Достаточно описать площадку и языки — конфигурацию звука, доступа и размещения соберём вместе.</p></div>
        <div className="readiness-grid">{launchNeeds.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
        <div className="not-needed" aria-label="Что не понадобится"><strong>Не понадобится</strong><ul><li>устанавливать приложение слушателям</li><li>делать отдельную презентацию на каждый язык</li><li>передавать спикеру управление переводом</li><li>ставить кабину на каждую языковую группу</li></ul></div>
      </section>

      <section className="section lead-magnet-section" aria-labelledby="lead-magnet-title">
        <div><p className="context-line">Посмотреть до разговора с нами</p><h2 id="lead-magnet-title">Получите пример комплекта для многоязычной сессии.</h2><p>Покажем, какие входные материалы нужны и что получает участник во время и после лекции или конференции.</p><button className="button" type="button" onClick={() => setLeadMode("materials")}>Получить пример материалов <span aria-hidden="true">↗</span></button></div>
        <div className="lead-magnet-pack" aria-label="Состав примера материалов"><article><span>PDF</span><strong>Фрагмент переведённых слайдов</strong></article><article><span>TXT</span><strong>Двуязычный фрагмент речи</strong></article><article><span>CHK</span><strong>Чек-лист подготовки звука и сеанса</strong></article></div>
      </section>

      <section className="section faq-section" id="questions"><div className="section-heading split-heading"><div><p className="context-line">Спикер говорит. Слушатели понимают.</p><h2>Что обычно спрашивают</h2></div><p>Цена, форматы, доступ, языки, точность, звук и то, где будут жить данные.</p></div><div className="faq-list">{faqs.map((faq, index) => <details key={faq.q} open={index === 0}><summary>{faq.q}<span aria-hidden="true">+</span></summary><p>{faq.a}</p></details>)}</div></section>

      <section className="closing"><div><p className="context-line context-line-dark">Следующий шаг</p><h2>Обсудим Билингво<br />для вашей площадки</h2></div><div className="closing-action"><p>На звонке уточним формат, языки, звук и требования к размещению. Затем покажем перевод речи и слайдов на фрагменте вашей лекции или доклада.</p><button className="button button-light" type="button" onClick={() => setLeadMode("demo")}>Заказать звонок <span aria-hidden="true">↗</span></button><a className="phone" href="tel:+74951203955">+7 (495) 120-39-55</a></div></section>

      <footer><a className="brand footer-brand" href="#top"><span className="footer-logo-plate"><img className="brand-logo-mark" src="/bilingvo-symbol.png" alt="" /></span><span>Билингво</span></a><p>Продукт АО «Агропромцифра» · 2026</p><a href="https://agropromcifra.ru" target="_blank" rel="noreferrer">agropromcifra.ru ↗</a></footer>

      {demoOpen && <div className="demo-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setLeadMode(null)}>
        <section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
          <button className="modal-close" type="button" onClick={() => setLeadMode(null)} aria-label="Закрыть">×</button>
          <div className="modal-copy"><p className="context-line">{leadMode === "materials" ? "Пример материалов Билингво" : "Звонок по вашему сценарию"}</p><h2 id="demo-modal-title">{leadMode === "materials" ? "Пришлём комплект для подготовки" : "Соберём конфигурацию для вашей площадки"}</h2><p>{leadMode === "materials" ? "Оставьте контакт — отправим пример переведённых материалов и чек-лист подготовки многоязычной сессии." : "Укажите формат, языки и ориентировочную дату. На звонке уточним звук, материалы и требования IT, затем договоримся о показе."}</p><ul>{leadMode === "materials" ? <><li>фрагмент переведённых слайдов;</li><li>двуязычный текст выступления;</li><li>чек-лист по звуку, языкам и доступу.</li></> : <><li>живая речь и слайды вместе;</li><li>вход слушателя через браузер;</li><li>при необходимости — установка у вас.</li></>}</ul></div>
          <form className="demo-form" onSubmit={submitDemo}>
            <label>Имя<input name="name" autoComplete="name" required placeholder="Как к вам обращаться" /></label>
            <label>Организация<input name="organization" autoComplete="organization" required placeholder="Университет, компания или мероприятие" /></label>
            <label>Телефон или почта<input name="contact" autoComplete="email" required placeholder="Как с вами связаться" /></label>
            <label>Для чего нужен показ<select name="scenario" required defaultValue=""><option value="" disabled>Лекция или конференция</option><option>Университет</option><option>Конференция</option><option>Деловое мероприятие</option><option>Другое</option></select></label>
            <label>Какие языки нужны<input name="languages" required placeholder="Например: русский → китайский и английский" /></label>
            <label>Ориентировочная дата<input name="date" type="date" /></label>
            <label>Коротко о задаче<textarea name="details" rows={3} placeholder="Формат площадки, число слушателей, особенности звука или материалов" /></label>
            <label className="consent"><input name="consent" type="checkbox" required /><span>Согласен на обработку персональных данных, чтобы мы могли ответить на заявку</span></label>
            <button className="button modal-submit" type="submit">{leadMode === "materials" ? "Получить материалы" : "Заказать звонок"} <span aria-hidden="true">↗</span></button>
            <small>Откроется почтовая программа с уже заполненным письмом.</small>
          </form>
        </section>
      </div>}
    </main>
  );
}
