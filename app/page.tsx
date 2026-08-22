"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

const SALES_EMAIL = "sales@agropromcifra.ru";
const SALES_PHONE = "+7 (495) 260-14-16";
const SALES_TEL = "+74952601416";
const PRIVACY_URL = "https://274418.selcdn.ru/cv08300-33250f0d-0664-43fc-9dbf-9d89738d114e/uploads/163212/cec80fde-fdf6-438b-8425-f201fa06c8f4.pdf";
const ASSET = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type DemoLang = "EN" | "FR" | "AR" | "ZH";
type FeedCard = { clock: string; source: string; target: string; live: boolean };
type ReviewStory = {
  id: string;
  title: string;
  person: string;
  organization: string;
  summary: string;
  note: string;
  video: string;
  poster: string;
};

const demoLanguageOrder: DemoLang[] = ["EN", "FR", "AR", "ZH"];
const demoLanguageMeta: Record<DemoLang, { label: string; native: string; locale: string; dir: "ltr" | "rtl" }> = {
  EN: { label: "English", native: "English", locale: "en", dir: "ltr" },
  FR: { label: "French", native: "Français", locale: "fr", dir: "ltr" },
  AR: { label: "Arabic", native: "العربية", locale: "ar", dir: "rtl" },
  ZH: { label: "Chinese", native: "中文", locale: "zh", dir: "ltr" },
};

const demoScripts: Record<DemoLang, { clock: string; source: string[]; target: string[] }[]> = {
  EN: [
    {
      clock: "10:20",
      source: ["Мы переходим", "Мы переходим к следующей части доклада."],
      target: ["We are moving", "We are moving to the next part of the presentation."],
    },
    {
      clock: "10:21",
      source: ["На экране показаны", "На экране показаны результаты первого этапа."],
      target: ["The screen shows", "The screen shows the results of the first stage."],
    },
    {
      clock: "10:22",
      source: ["После сессии", "После сессии можно оценить", "После сессии можно оценить качество перевода."],
      target: ["After the session", "After the session, you can rate", "After the session, you can rate the translation quality."],
    },
  ],
  FR: [
    {
      clock: "10:20",
      source: ["Мы переходим", "Мы переходим к следующей части доклада."],
      target: ["Nous passons", "Nous passons à la partie suivante de la présentation."],
    },
    {
      clock: "10:21",
      source: ["На экране показаны", "На экране показаны результаты первого этапа."],
      target: ["L’écran affiche", "L’écran affiche les résultats de la première étape."],
    },
    {
      clock: "10:22",
      source: ["После сессии", "После сессии можно оценить", "После сессии можно оценить качество перевода."],
      target: ["Après la session", "Après la session, vous pourrez évaluer", "Après la session, vous pourrez évaluer la qualité de la traduction."],
    },
  ],
  AR: [
    {
      clock: "10:20",
      source: ["Мы переходим", "Мы переходим к следующей части доклада."],
      target: ["ننتقل", "ننتقل إلى الجزء التالي من العرض التقديمي."],
    },
    {
      clock: "10:21",
      source: ["На экране показаны", "На экране показаны результаты первого этапа."],
      target: ["تُعرض على الشاشة", "تُعرض على الشاشة نتائج المرحلة الأولى."],
    },
    {
      clock: "10:22",
      source: ["После сессии", "После сессии можно оценить", "После сессии можно оценить качество перевода."],
      target: ["بعد الجلسة", "بعد الجلسة، يمكنكم تقييم", "بعد الجلسة، يمكنكم تقييم جودة الترجمة."],
    },
  ],
  ZH: [
    {
      clock: "10:20",
      source: ["Мы переходим", "Мы переходим к следующей части доклада."],
      target: ["我们进入", "我们进入报告的下一部分。"],
    },
    {
      clock: "10:21",
      source: ["На экране показаны", "На экране показаны результаты первого этапа."],
      target: ["屏幕上显示", "屏幕上显示了第一阶段的结果。"],
    },
    {
      clock: "10:22",
      source: ["После сессии", "После сессии можно оценить", "После сессии можно оценить качество перевода."],
      target: ["会后可以评估", "会后可以评估翻译质量。"],
    },
  ],
};

function previewCards(lang: DemoLang): FeedCard[] {
  return demoScripts[lang].slice(0, 2).map((pair) => ({
    clock: pair.clock,
    source: pair.source[pair.source.length - 1],
    target: pair.target[pair.target.length - 1],
    live: false,
  }));
}

const magnetInside = [
  { icon: "list", title: "Чек-лист площадки", text: "Что согласовать до запуска: звук, доступ, языки и вопросы к IT." },
  { icon: "doc", title: "Образец перевода", text: "Исходная речь и перевод рядом, чтобы оценить формат." },
  { icon: "layers", title: "Речь и материалы", text: "Перевод речи, материалы выступления, текст и звук — в одном подключении." },
  { icon: "qr", title: "Вход по QR", text: "Слушатель открывает браузер на телефоне или ноутбуке. Приложение не нужно." },
  { icon: "shield", title: "Размещение данных", text: "Систему можно поставить у заказчика." },
  { icon: "play", title: "Показ на вашем мероприятии", text: "Проверяем языки, звук и термины, затем считаем стоимость." },
];

const bundle = [
  { title: "Речь", lead: "Во время выступления", text: "Синхронный перевод речи. Новую бригаду на каждый язык не набираем." },
  { title: "Материалы", lead: "На том же языке", text: "Материалы выступления идут на языке участника и меняются вместе с докладом." },
  { title: "Текст", lead: "Субтитры", text: "Перевод можно читать с экрана, а не только слушать." },
  { title: "Аудио", lead: "Голос", text: "Перевод слушают со своего устройства. Кабины на группу не ставим." },
];

const currentWays = [
  { title: "Бригада переводчиков", text: "На каждый новый язык нужны люди, смена и отдельная смета." },
  { title: "Кабины на площадке", text: "Техника и стоимость растут вместе с числом языковых групп." },
  { title: "Переводчик в телефоне", text: "Участник сам переводит фразу и отстаёт от доклада." },
  { title: "Субтитры без материалов", text: "Речь уже на нужном языке, а материалы на экране — нет." },
];

const audiences = [
  { icon: "building", title: "Бизнес", text: "Совещания, советы директоров и встречи с клиентами на нескольких языках." },
  { icon: "hands", title: "Ассоциации", text: "Съезды, форумы и рабочие группы без кабин на каждую делегацию." },
  { icon: "gov", title: "Госучреждения", text: "Очные и гибридные мероприятия. Данные можно оставить у заказчика." },
  { icon: "edu", title: "Образование", text: "Лекции и конференции: речь и материалы на языке участника." },
  { icon: "event", title: "Мероприятия", text: "Пленарные сессии, трансляции и смешанный зал. Один перевод на всех." },
  { icon: "all", title: "Все сценарии", text: "От небольшой встречи до большой конференции." },
];

const reviewStories: ReviewStory[] = [
  {
    id: "jilal-abderrazek",
    title: "Перевод помог следить за выступлениями весь день",
    person: "Жилаль Абдерразек",
    organization: "INRA, Марокко",
    summary: "Участник отмечает ясный перевод и удобство сочетания текста с озвучкой, в том числе при работе с арабским языком.",
    note: "Имя и организация указаны на бейдже участника. Текст — краткое изложение видеоотзыва.",
    video: "/media/stories/testimonial-jilal-abderrazek.mp4",
    poster: "/media/stories/poster-jilal-abderrazek.webp",
  },
  {
    id: "conference-participant",
    title: "Стабильный перевод с честной оговоркой о скорости",
    person: "Участник конференции",
    organization: "Kazan Expo",
    summary: "Участник называет перевод корректным и стабильным. При этом замечает, что иногда текст немного отставал от речи спикера.",
    note: "Имя в ролике не названо, поэтому карточка опубликована без вымышленной атрибуции.",
    video: "/media/stories/testimonial-conference-participant.mp4",
    poster: "/media/stories/poster-conference-participant.webp",
  },
];

const tilePaths: Record<string, string> = {
  list: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  doc: "M7 4h7l5 5v11H7V4Zm7 0v5h5",
  layers: "M12 4 4 8l8 4 8-4-8-4Zm-8 8 8 4 8-4M4 16l8 4 8-4",
  qr: "M5 5h6v6H5V5Zm8 0h6v6h-6V5ZM5 13h6v6H5v-6Zm10 2h2v2h-2v-2Zm-2 4h6",
  shield: "M12 3 5 6v6c0 4.2 2.8 7.4 7 9 4.2-1.6 7-4.8 7-9V6l-7-3Z",
  play: "M8 6v12l10-6L8 6Z",
  building: "M4 20h16M6 20V6h12v14M10 10h.01M14 10h.01M10 14h.01M14 14h.01",
  hands: "M8 12h3l2-3 2 5 2-2h3M5 20h14",
  gov: "M4 10h16M6 10v10M18 10v10M4 20h16M12 4l8 6H4l8-6Z",
  edu: "M3 9l9-5 9 5-9 5-9-5Zm4 6.5V14l5 2.8 5-2.8v1.5L12 20l-5-2.5Z",
  event: "M5 8h14v11H5V8Zm0 0V6h14v2M9 4v4M15 4v4",
};

function TileIcon({ name }: { name: string }) {
  return (
    <span className="tile-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d={tilePaths[name] || tilePaths.list} />
      </svg>
    </span>
  );
}

function BrandSignalSphere({ variant = "hero" }: { variant?: "hero" | "devices" | "closing" }) {
  const fieldRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const field = fieldRef.current;
    const frame = field?.parentElement;
    if (!field || !frame || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frameRequest = 0;
    const move = (event: PointerEvent) => {
      window.cancelAnimationFrame(frameRequest);
      frameRequest = window.requestAnimationFrame(() => {
        const bounds = frame.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        field.style.setProperty("--sphere-x", `${x * 28}px`);
        field.style.setProperty("--sphere-y", `${y * 22}px`);
        field.style.setProperty("--sphere-ry", `${x * 11}deg`);
        field.style.setProperty("--sphere-rx", `${y * -9}deg`);
      });
    };
    const reset = () => {
      field.style.setProperty("--sphere-x", "0px");
      field.style.setProperty("--sphere-y", "0px");
      field.style.setProperty("--sphere-ry", "0deg");
      field.style.setProperty("--sphere-rx", "0deg");
    };

    frame.addEventListener("pointermove", move);
    frame.addEventListener("pointerleave", reset);
    return () => {
      window.cancelAnimationFrame(frameRequest);
      frame.removeEventListener("pointermove", move);
      frame.removeEventListener("pointerleave", reset);
    };
  }, []);

  return (
    <div className={`brand-signal-field brand-signal-field-${variant}`} ref={fieldRef} aria-hidden="true">
      <span className="brand-signal-lobe brand-signal-lobe-left" />
      <span className="brand-signal-lobe brand-signal-lobe-right" />
      <div className="brand-signal-sphere">
        <span className="brand-signal-globe" />
        <span className="brand-signal-orbit brand-signal-orbit-a" />
        <span className="brand-signal-orbit brand-signal-orbit-b" />
        <span className="brand-signal-wave">
          {[18, 30, 42, 60, 84, 60, 42, 30, 18].map((height, index) => <i key={index} style={{ height }} />)}
        </span>
      </div>
      {[0, 1, 2, 3, 4, 5].map((item) => <i className={`brand-signal-particle particle-${item + 1}`} key={item} />)}
    </div>
  );
}

const whyPoints = [
  { step: "01", title: "Дешевле команды переводчиков", text: "Новый язык не требует новой бригады и кабин. Достаточно одного подключения: речь, материалы, текст и звук." },
  { step: "02", title: "Перевод речи и материалов", text: "Участник слышит перевод и видит материалы выступления на одном языке, в одно время." },
  { step: "03", title: "Более 100 языков", text: "Языки подбираем под программу. Нужные пары и термины проверяем на показе." },
  { step: "04", title: "Без приложения и без кабин", text: "Зал входит по QR или ссылке в браузере. Площадку не перестраиваем." },
  { step: "05", title: "Российская разработка", text: "Продукт АО «Агропромцифра». Включён в реестр отечественного ПО Минцифры." },
  { step: "06", title: "Размещение у заказчика", text: "Если чужое облако не подходит, систему ставим у вас." },
];

const pipeline = [
  { step: "01", title: "Звук зала", text: "Берём звук с микрофона, микшера или трансляции. Выступление не перестраиваем." },
  { step: "02", title: "Перевод во время речи", text: "Участник слышит выступление и видит материалы на выбранном языке." },
  { step: "03", title: "Вход без приложения", text: "Зал входит по QR или ссылке. Хватает браузера на телефоне, планшете или ноутбуке." },
  { step: "04", title: "Согласование с IT", text: "До запуска договариваемся, где обрабатываются данные. Систему можно поставить у заказчика." },
];

const launchNeeds = [
  { title: "Сценарий", text: "Дата, формат, число участников и языки программы." },
  { title: "Звук площадки", text: "Микрофон, микшер или трансляция. Подключение согласуем с технической службой." },
  { title: "Материалы", text: "Файлы выступления и список терминов, если их нужно закрепить заранее." },
  { title: "Размещение", text: "С IT договариваемся, где будут речь, материалы и перевод. При необходимости ставим систему у вас." },
];

const afterClick = [
  { step: "01", title: "Языки, материалы и дата показа" },
  { step: "02", title: "Уточним площадку и звук" },
  { step: "03", title: "Показ на отрывке вашего выступления" },
];

const demoBenefits = [
  "перевод речи и материалов на отрывке вашего выступления",
  "вход в браузере, без установки",
  "языки вашей программы",
  "подключение к звуку зала, без кабин",
  "при необходимости — размещение у заказчика",
  "чек-лист подготовки до показа",
];

const faqs = [
  { q: "Сколько это стоит?", a: "Сначала показ на ваших материалах. Затем считаем стоимость по языкам, длительности, залу и размещению данных. Бригаду переводчиков и кабины на каждый язык в смету не закладываем." },
  { q: "Для каких форматов это подходит?", a: "Конференция, форум, совещание, лекция, трансляция, смешанный зал. Участник читает или слушает перевод и видит материалы на своём языке." },
  { q: "Как слушатель подключается?", a: "По ссылке или QR, с телефона, планшета или ноутбука. Приложение ставить не нужно." },
  { q: "Какие языки вы поддерживаете?", a: "Более 100 языков. Языки подбираем под программу и проверяем нужные пары на показе." },
  { q: "Насколько точный перевод?", a: "Систему дообучали на лексике выступлений. Пока спикер говорит, материалы тоже переводятся. Точность на вашей программе проверяем на показе." },
  { q: "Нужны ли Zoom, кабины или приложение?", a: "Нет. Берём звук и материалы с площадки. Участник входит через браузер." },
  { q: "Где обрабатываются данные?", a: "Размещение согласуем с IT до запуска. Систему можно поставить у заказчика, а не в чужом облаке." },
  { q: "Студенты перестанут учить русский?", a: "Нет. Билингво помогает следить за предметом и не заменяет изучение языка. Студент слышит исходную речь и рядом видит перевод." },
  { q: "Что будет после заявки?", a: "Уточним языки, звук и формат. Затем согласуем показ на вашей программе." },
  { q: "У меня другой вопрос?", a: `Напишите на ${SALES_EMAIL} или позвоните ${SALES_PHONE}.` },
];

export default function Home() {
  const [leadMode, setLeadMode] = useState<"demo" | "materials" | null>(null);
  const [leadSent, setLeadSent] = useState(false);
  const [magnetSent, setMagnetSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [heroSent, setHeroSent] = useState(false);
  const [demoLang, setDemoLang] = useState<DemoLang>("EN");
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioAvailable, setAudioAvailable] = useState(true);
  const [feedCards, setFeedCards] = useState<FeedCard[]>(() => previewCards("EN"));
  const [selectedReviewId, setSelectedReviewId] = useState(reviewStories[0].id);
  const [reviewVideoOpen, setReviewVideoOpen] = useState(false);
  const lastSpokenRef = useRef("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const demoOpen = leadMode !== null;
  const selectedLanguage = demoLanguageMeta[demoLang];
  const selectedDevicePair = demoScripts[demoLang][1];
  const selectedReview = reviewStories.find((story) => story.id === selectedReviewId) ?? reviewStories[0];
  const selectedReviewIndex = reviewStories.findIndex((story) => story.id === selectedReview.id);

  const moveReview = (direction: -1 | 1) => {
    const nextIndex = (selectedReviewIndex + direction + reviewStories.length) % reviewStories.length;
    setSelectedReviewId(reviewStories[nextIndex].id);
  };

  useEffect(() => {
    setLeadSent(false);
    setSending(false);
  }, [leadMode]);

  useEffect(() => {
    if (!demoOpen) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setLeadMode(null);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", close); };
  }, [demoOpen]);

  useEffect(() => {
    if (!reviewVideoOpen) return;
    const close = (event: KeyboardEvent) => event.key === "Escape" && setReviewVideoOpen(false);
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", close);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", close); };
  }, [reviewVideoOpen]);

  useEffect(() => {
    const script = demoScripts[demoLang];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFeedCards(script.map((pair, index) => ({
        clock: pair.clock,
        source: pair.source[pair.source.length - 1],
        target: pair.target[pair.target.length - 1],
        live: index === script.length - 1,
      })));
      return;
    }

    const timeouts: number[] = [];
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((resolve) => {
      timeouts.push(window.setTimeout(resolve, ms));
    });
    const dwell = (text: string) => 380 + Math.min(text.length, 52) * 24;

    const play = async () => {
      while (!cancelled) {
        setFeedCards([]);
        for (const [pairIndex, pair] of script.entries()) {
          if (cancelled) return;
          for (let step = 0; step < pair.source.length; step += 1) {
            if (cancelled) return;
            const source = pair.source[step];
            const target = step === 0 ? "" : pair.target[Math.min(step - 1, pair.target.length - 1)];
            setFeedCards((prev) => {
              const kept = prev.filter((card) => card.clock !== pair.clock).map((card) => ({ ...card, live: false }));
              return [...kept, { clock: pair.clock, source, target, live: true }];
            });
            await wait(dwell(source));
          }
          if (cancelled) return;
          setFeedCards((prev) => prev.map((card) => (
            card.clock === pair.clock
              ? { ...card, source: pair.source[pair.source.length - 1], target: pair.target[pair.target.length - 1], live: false }
              : card
          )));
          await wait(pairIndex === script.length - 1 ? 1400 : 640);
        }
      }
    };

    void play();
    return () => {
      cancelled = true;
      timeouts.forEach((id) => window.clearTimeout(id));
    };
  }, [demoLang]);

  useEffect(() => {
    if (!audioEnabled) return;

    const latest = [...feedCards].reverse().find((card) => card.target);
    const pair = latest && demoScripts[demoLang].find((item) => item.clock === latest.clock);
    const completedTarget = pair?.target[pair.target.length - 1];
    if (!latest || !completedTarget || latest.target !== completedTarget) return;

    const speechKey = `${demoLang}:${latest.clock}:${completedTarget}`;
    if (lastSpokenRef.current === speechKey) return;
    lastSpokenRef.current = speechKey;
    playDemoClip(demoLang, latest.clock);
  }, [audioEnabled, demoLang, feedCards]);

  useEffect(() => () => {
    audioRef.current?.pause();
  }, []);

  function changeDemoLanguage(lang: DemoLang) {
    audioRef.current?.pause();
    lastSpokenRef.current = "";
    setDemoLang(lang);
    if (audioEnabled) {
      const latest = [...feedCards].reverse().find((card) => card.target);
      const clock = latest?.clock ?? demoScripts[lang][0].clock;
      lastSpokenRef.current = `${lang}:${clock}:${demoScripts[lang].find((item) => item.clock === clock)?.target.at(-1) ?? ""}`;
      playDemoClip(lang, clock);
    }
  }

  function playDemoClip(lang: DemoLang, clock: string) {
    const audio = audioRef.current;
    if (!audio) return;
    const fileClock = clock.replace(":", "");
    audio.pause();
    audio.currentTime = 0;
    audio.dataset.lang = lang;
    audio.dataset.clock = clock;
    audio.src = `${ASSET}/audio/demo/${lang.toLowerCase()}-${fileClock}.mp3`;
    audio.load();
    void audio.play().then(() => setAudioAvailable(true)).catch(() => {
      setAudioAvailable(false);
      setAudioEnabled(false);
    });
  }

  function toggleDemoAudio() {
    if (audioEnabled) {
      audioRef.current?.pause();
      setAudioEnabled(false);
      return;
    }

    const latest = [...feedCards].reverse().find((card) => card.target);
    const pair = latest && demoScripts[demoLang].find((item) => item.clock === latest.clock);
    const text = pair?.target[pair.target.length - 1] ?? demoScripts[demoLang][0].target.at(-1);
    const clock = latest?.clock ?? demoScripts[demoLang][0].clock;
    setAudioAvailable(true);
    setAudioEnabled(true);
    lastSpokenRef.current = text ? `${demoLang}:${clock}:${text}` : "";
    if (text) playDemoClip(demoLang, clock);
  }

  async function submitDemo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const kind = String(data.get("kind") || (leadMode === "materials" ? "materials" : "demo"));
    const source = String(data.get("source") || "");
    const payload = {
      kind,
      name: String(data.get("name") || ""),
      organization: String(data.get("organization") || ""),
      contact: String(data.get("contact") || ""),
      scenario: String(data.get("scenario") || ""),
      languages: String(data.get("languages") || ""),
      date: String(data.get("date") || ""),
      details: String(data.get("details") || ""),
    };
    const body = [
      `Имя: ${payload.name}`,
      `Организация: ${payload.organization}`,
      `Контакт: ${payload.contact}`,
      `Сценарий: ${payload.scenario}`,
      `Языки: ${payload.languages}`,
      `Ориентировочная дата: ${payload.date || "не указана"}`,
      `Комментарий: ${payload.details || "не указан"}`,
    ].join("\n");
    const subject = kind === "materials" ? "Запрос примера материалов Билингво" : "Заказать звонок по Билингво";
    const mailto = `mailto:${SALES_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    if (ASSET) {
      window.location.href = mailto;
      if (kind === "materials" && !leadMode) setMagnetSent(true);
      else if (source === "hero") setHeroSent(true);
      else setLeadSent(true);
      return;
    }

    setSending(true);
    try {
      const response = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({ delivered: false }));
      if (response.ok && result.delivered) {
        if (kind === "materials" && !leadMode) setMagnetSent(true);
        else if (source === "hero") setHeroSent(true);
        else setLeadSent(true);
        return;
      }
    } catch {
      /* fallback below */
    } finally {
      setSending(false);
    }

    window.location.href = mailto;
    if (kind === "materials" && !leadMode) setMagnetSent(true);
    else if (source === "hero") setHeroSent(true);
    else setLeadSent(true);
  }

  return (
    <main>
      <audio ref={audioRef} preload="auto" aria-hidden="true" />
      <a className="skip-link" href="#top">К содержанию</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Билингво — на главную"><img className="brand-logo-mark" src={`${ASSET}/bilingvo-symbol.png`} alt="" /><span>Билингво</span></a>
        <nav aria-label="Навигация по странице">
          <a href="#how">Как это работает</a>
          <a href="#product">Что входит</a>
          <a href="#materials">Материалы</a>
          <a href="#questions">Вопросы</a>
        </nav>
        <button className="button button-small header-cta" type="button" onClick={() => setLeadMode("demo")}>Показать демо</button>
      </header>

      <section className="hero" id="top">
        <div className="wrap hero-layout">
          <div className="hero-copy">
            <p className="context-line">Для лекции, конференции и делового мероприятия</p>
            <h1>Каждый участник слышит выступление <em>на своём языке.</em></h1>
            <p className="hero-text">Участник слышит перевод и видит материалы на своём языке. Бригаду переводчиков и кабины не ставим.</p>
            {heroSent ? (
              <div className="lead-success hero-success">
                <h3>Заявка отправлена</h3>
                <p>Напишем вам · {SALES_PHONE}</p>
              </div>
            ) : (
              <form className="hero-form" onSubmit={submitDemo}>
                <input type="hidden" name="kind" value="demo" />
                <input type="hidden" name="source" value="hero" />
                <input type="hidden" name="scenario" value="Лекция или конференция" />
                <label>Организация<input name="organization" autoComplete="organization" required placeholder="Компания или площадка" /></label>
                <label>Телефон или почта<input name="contact" autoComplete="email" required placeholder="Как с вами связаться" /></label>
                <button className="button" type="submit" disabled={sending}>{sending ? "Отправляем…" : "Показать демо"}</button>
                <label className="consent"><input name="consent" type="checkbox" required /><span>Соглашаюсь на <a href={PRIVACY_URL} target="_blank" rel="noreferrer">обработку персональных данных</a></span></label>
              </form>
            )}
          </div>

          <section className="translation-demo" aria-label="Демонстрация синхронного перевода">
            <div className={`product-frame${audioEnabled ? " is-audio-active" : ""}`} data-audio={audioEnabled ? "on" : "off"}>
              <BrandSignalSphere variant="hero" />
              <div className="phone-shell phone-device">
                <span className="phone-speaker" aria-hidden="true" />
                <div className="phone-screen">
                  <div className="demo-chrome">
                    <div className="demo-topbar">
                      <strong>Билингво</strong>
                    </div>
                    <p className="phone-session"><span className="live" aria-hidden="true"><i /></span>Перевод идёт · Русский</p>
                  </div>
                  <div className="demo-stream">
                    <div className="demo-feed">
                      {feedCards.map((card) => (
                        <article className={`demo-pair${card.live ? " is-live" : ""}`} key={card.clock}>
                          <span className="caption">Original · Translation</span>
                          <p className="demo-source">{card.source}</p>
                          {card.target ? <p className="demo-target" lang={selectedLanguage.locale} dir={selectedLanguage.dir}>{card.target}</p> : <p className="demo-target demo-target-pending" />}
                          <time>{card.clock}</time>
                        </article>
                      ))}
                    </div>
                  </div>
                  <div className="demo-footer">
                    <label className="demo-lang-label">
                      <span className="visually-hidden">Язык перевода</span>
                      <select className="demo-lang" value={demoLang} onChange={(event) => changeDemoLanguage(event.target.value as DemoLang)}>
                        {demoLanguageOrder.map((lang) => <option value={lang} key={lang}>{demoLanguageMeta[lang].native} · {lang}</option>)}
                      </select>
                    </label>
                    <button className={`phone-play${audioEnabled ? " is-speaking" : ""}`} type="button" aria-pressed={audioEnabled} aria-label={audioEnabled ? "Выключить озвучку перевода" : "Включить озвучку перевода"} title={audioEnabled ? "Выключить озвучку" : "Услышать перевод"} onClick={toggleDemoAudio}>
                      <span className="wave" data-active={audioEnabled ? "true" : undefined}>{[10, 16, 22, 14, 18].map((height, i) => <span key={i} style={{ height }} />)}</span>
                    </button>
                  </div>
                </div>
              </div>
              <p className={`demo-audio-hint${audioEnabled ? " is-active" : ""}`} aria-live="polite">
                <span aria-hidden="true">↖</span>
                {!audioAvailable
                  ? "Озвучка недоступна в этом браузере"
                  : audioEnabled
                    ? "Озвучка включена · нажмите на шкалы ещё раз, чтобы выключить"
                    : "Интерактивное демо · выберите язык и нажмите на шкалы"}
              </p>
            </div>
          </section>
        </div>
      </section>

      <section className="proof-strip" aria-label="О продукте">
        <div className="wrap">
          <ul className="trust-bar">
            <li><strong>100+</strong><span>языков перевода</span></li>
            <li><strong>Синхронный перевод</strong><span>во время выступления</span></li>
            <li><strong>Российская разработка</strong><span>в реестре отечественного ПО</span></li>
          </ul>
        </div>
      </section>

      <section className="section pipeline-section" id="how" aria-labelledby="pipeline-title">
        <div className="wrap">
          <div className="section-heading">
            <p className="context-line">Как это работает</p>
            <h2 id="pipeline-title">Билингво берёт звук с площадки</h2>
            <p>Слушатели открывают перевод в браузере. Приложение ставить не нужно, кабины тоже не нужны.</p>
          </div>
          <div className="pipeline-grid">{pipeline.map((item) => (
            <article key={item.step}>
              <span>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}          </div>
        </div>
      </section>

      <section className="section bundle-section" id="product">
        <div className="wrap">
          <div className="section-heading">
            <p className="context-line">Что входит в перевод</p>
            <h2>Речь, материалы, текст и голос работают <em>вместе</em></h2>
            <p>Вместо отдельных сервисов, бригады переводчиков и кабин на каждый язык — одно подключение.</p>
          </div>
          <div className="bundle-grid">{bundle.map((item) => (
            <article className="bundle-card" key={item.title}>
              <span>{item.lead}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}          </div>
        </div>
      </section>

      <section className={`section multidevice-section${audioEnabled ? " is-audio-active" : ""}`} id="devices" aria-labelledby="multidevice-title">
        <BrandSignalSphere variant="devices" />
        <div className="wrap multidevice-layout">
          <div className="multidevice-copy">
            <p className="context-line">Один зал · несколько языков · любой экран</p>
            <h2 id="multidevice-title">Перевод продолжается <em>на устройстве участника</em></h2>
            <p>Телефон, планшет или ноутбук открывают одну и ту же сессию в браузере. Каждый участник выбирает свой язык и решает, читать перевод или слушать.</p>
            <div className="language-switcher" role="group" aria-label="Язык демонстрации">
              {demoLanguageOrder.map((lang) => (
                <button className={demoLang === lang ? "is-active" : ""} type="button" aria-pressed={demoLang === lang} onClick={() => changeDemoLanguage(lang)} key={lang}>
                  <span>{lang}</span>{demoLanguageMeta[lang].native}
                </button>
              ))}
            </div>
            <button className={`device-audio-toggle${audioEnabled ? " is-speaking" : ""}`} type="button" aria-pressed={audioEnabled} aria-label={audioEnabled ? `Выключить озвучку на языке ${selectedLanguage.native}` : `Включить озвучку на языке ${selectedLanguage.native}`} onClick={toggleDemoAudio}>
              <span className="wave" data-active={audioEnabled ? "true" : undefined}>{[10, 16, 22, 14, 18].map((height, index) => <span key={index} style={{ height }} />)}</span>
              {audioEnabled ? `Озвучка: ${selectedLanguage.native}` : `Послушать: ${selectedLanguage.native}`}
            </button>
            <ul className="device-benefits">
              <li>без установки приложения</li>
              <li>перевод синхронно на всех экранах</li>
              <li>текст и голос на выбранном языке</li>
            </ul>
          </div>

          <div className="multidevice-stage" aria-label={`Демонстрация на телефоне и ноутбуке, язык: ${selectedLanguage.native}`}>
            <div className="sync-beam" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="demo-laptop">
              <div className="demo-laptop-screen">
                <div className="device-browser-bar"><span /><span /><span /><strong>Билингво · Сессия 03</strong></div>
                <div className="device-session-head"><span>Выступление идёт</span><b>{selectedLanguage.native}</b></div>
                <div className="device-slide-preview">
                  <small>МАТЕРИАЛ СИНХРОНИЗИРОВАН</small>
                  <strong lang={selectedLanguage.locale} dir={selectedLanguage.dir}>{selectedDevicePair.target[selectedDevicePair.target.length - 1]}</strong>
                  <div className="device-slide-chart"><i /><i /><i /><i /><i /></div>
                </div>
                <div className="device-caption-row">
                  <span>Спикер · русский</span>
                  <p lang={selectedLanguage.locale} dir={selectedLanguage.dir}>{demoScripts[demoLang][2].target.at(-1)}</p>
                </div>
              </div>
              <span className="demo-laptop-base" />
            </div>

            <div className="demo-mini-phone">
              <span className="demo-mini-speaker" />
              <div className="demo-mini-screen">
                <div className="demo-mini-top"><strong>Билингво</strong><i /></div>
                <span className="demo-mini-label">ПЕРЕВОД · {demoLang}</span>
                <p lang={selectedLanguage.locale} dir={selectedLanguage.dir}>{selectedDevicePair.target[selectedDevicePair.target.length - 1]}</p>
                <div className="demo-mini-audio"><span className="wave" data-active={audioEnabled ? "true" : undefined}>{[8, 14, 20, 12, 16].map((height, index) => <span key={index} style={{ height }} />)}</span><b>{audioEnabled ? "Голос идёт" : "Готово к прослушиванию"}</b></div>
              </div>
            </div>
            <p className="device-stage-note">Одна сессия · разные устройства · выбранный язык</p>
          </div>
        </div>
      </section>

      <section className="section why-section" aria-labelledby="why-title">
        <div className="wrap">
          <div className="section-heading">
            <p className="context-line">Для организатора</p>
            <h2 id="why-title">Почему выбирают Билингво</h2>
            <p>Для конференции, совещания, лекции и трансляции. Дешевле бригады переводчиков, без кабин.</p>
          </div>
          <div className="why-grid">{whyPoints.map((item) => (
            <article key={item.title}>
              <span>{item.step}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}</div>
        </div>
      </section>

      <section className="section compare-section" aria-labelledby="compare-title">
        <div className="wrap">
          <div className="compare-copy">
            <p className="context-line">Как обычно переводят зал</p>
            <h2 id="compare-title">Фраза в телефоне, материалы на экране. Это ещё не перевод зала.</h2>
            <p>С каждым новым языком растут бригада, кабины и смета. Речь уже переведена, а материалы на экране ещё нет.</p>
          </div>
          <div className="compare-board">
            <div className="current-way-list">{currentWays.map((item) => (
              <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>
            ))}</div>
            <article className="bilingvo-way">
              <span>Билингво</span>
              <h3>Речь, материалы и звук — <em>в одном подключении.</em></h3>
              <ul>
                <li>QR или ссылка для всего зала</li>
                <li>языки программы без новой бригады</li>
                <li>материалы выступления на том же языке, что и речь</li>
                <li>перевод можно читать или слушать</li>
              </ul>
              <p className="pain-bridge">Одно подключение вместо бригады, кабин и отдельных файлов.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section audience-section" id="scenarios">
        <div className="wrap audience-layout">
          <div className="audience-copy">
            <p className="context-line">Для кого</p>
            <h2>Для совещания, лекции и большой конференции</h2>
            <p>Один способ перевода: и для короткой встречи, и для большого зала.</p>
          </div>
          <div className="audience-grid">{audiences.map((item) => (
            <article className="audience-card" key={item.title}>
              {item.icon === "all" && <img className="audience-card-image" src={`${ASSET}/media/bilingvo-conference.webp`} alt="" />}
              <TileIcon name={item.icon} />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}</div>
        </div>
      </section>

      <section className="section language-context-section" aria-labelledby="language-context-title">
        <div className="wrap language-context-inner">
          <div className="language-stat"><strong>35%</strong><span>иностранных студентов назвали языковой барьер и сложный русский среди самых трудных сторон учёбы в России. Это фон ситуации, не результат Билингво.</span></div>
          <div className="language-context-copy">
            <p className="context-line">Русский остаётся языком обучения</p>
            <h2 id="language-context-title">Студент следит за предметом, пока учит русский.</h2>
            <p>Билингво не заменяет изучение русского. Студент слышит исходную речь и рядом видит перевод, чтобы следить за занятием.</p>
            <a href="https://b1.ru/local/assets/surveys/b1-asi-foreign-students-tourism-survey-july-2025.pdf" target="_blank" rel="noreferrer">Исследование Б1 и АСИ, 2025 ↗</a>
          </div>
          <figure className="language-context-visual" aria-hidden="true">
            <img src={`${ASSET}/media/bilingvo-lecture.webp`} alt="" />
            <span className="language-context-signal"><i /><i /><i /><i /><i /><i /><i /></span>
          </figure>
        </div>
      </section>

      <section className="section partners-section" id="proof" aria-labelledby="partners-title">
        <div className="wrap">
          <p className="context-line">Уже слушали на занятиях</p>
          <h2 id="partners-title" className="partners-line">РГАУ–МСХА имени К. А. Тимирязева и Государственный университет по землеустройству</h2>
          <p className="partners-note">Спикер выступал как обычно. Для закупки проводим показ на вашей программе.</p>
        </div>
      </section>

      <section className="section stories-section" id="stories" aria-labelledby="stories-title">
        <div className="wrap">
          <div className="stories-layout">
            <div className="stories-heading">
              <p className="context-line">Отзывы и фрагменты использования</p>
              <h2 id="stories-title">Билингво <em>в работе</em></h2>
              <p>Два реальных видеоотзыва и материалы, снятые во время использования продукта.</p>
              <button className="story-intro-action" type="button" onClick={() => setReviewVideoOpen(true)}>
                Смотреть выбранный отзыв <span aria-hidden="true">↗</span>
              </button>
              <small className="story-mock-note">Внешняя мозаика сочетает реальные материалы и иллюстративные сцены.</small>
            </div>

            <div className="stories-logo-stage" aria-label="Отзывы и кадры использования в форме логотипа Билингво">
              <svg className="story-shape-defs" aria-hidden="true" width="0" height="0">
                <defs>
                  <clipPath id="story-bubble-left-shape" clipPathUnits="objectBoundingBox">
                    <path d="M .15 .06 C .36 -.02 .73 -.015 .89 .085 C .955 .13 .99 .21 .99 .31 L .99 .68 C .99 .81 .9 .885 .78 .9 L .29 .9 L .07 1 L .105 .845 C .04 .79 .01 .71 .01 .61 L .01 .31 C .01 .19 .065 .105 .15 .06 Z" />
                  </clipPath>
                  <clipPath id="story-bubble-right-shape" clipPathUnits="objectBoundingBox">
                    <path d="M .11 .085 C .27 -.015 .64 -.02 .85 .06 C .935 .105 .99 .19 .99 .31 L .99 .61 C .99 .71 .96 .79 .895 .845 L .93 1 L .71 .9 L .22 .9 C .1 .885 .01 .81 .01 .68 L .01 .31 C .01 .21 .045 .13 .11 .085 Z" />
                  </clipPath>
                  <clipPath id="story-lens-shape" clipPathUnits="objectBoundingBox">
                    <path d="M .5 .005 C .78 .005 .985 .14 .985 .33 L .985 .5 C .985 .78 .79 .97 .5 .995 C .21 .97 .015 .78 .015 .5 L .015 .33 C .015 .14 .22 .005 .5 .005 Z" />
                  </clipPath>
                </defs>
              </svg>

              <div className="story-bubble story-bubble-left" aria-hidden="true">
                <div className="story-bubble-mosaic">
                  <div className="story-tile story-mock-photo story-photo-a story-tile-l1" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-conference-grid.webp)` }} />
                  <article className="story-tile story-tile-video story-tile-l2">
                    <video muted autoPlay loop playsInline preload="metadata" poster={`${ASSET}/media/stories/poster-phone-auditorium.webp`}>
                      <source src={`${ASSET}/media/stories/usage-phone-auditorium.mp4`} type="video/mp4" />
                    </video>
                  </article>
                  <div className="story-tile story-mock-ui story-ui-a story-tile-l3" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-ui-grid.webp)` }} />
                  <figure className="story-tile story-tile-l4">
                    <img src={`${ASSET}/media/stories/usage-tablet.webp`} alt="" loading="lazy" />
                  </figure>
                  <div className="story-tile story-mock-photo story-photo-c story-tile-l5" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-conference-grid.webp)` }} />
                  <div className="story-tile story-mock-ui story-ui-c story-tile-l6" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-ui-grid.webp)` }} />
                  <figure className="story-tile story-tile-l7">
                    <img src={`${ASSET}/media/stories/illustration-language-signal.webp`} alt="" loading="lazy" />
                  </figure>
                </div>
              </div>

              <div className="story-bubble story-bubble-right" aria-hidden="true">
                <div className="story-bubble-mosaic">
                  <div className="story-tile story-mock-photo story-photo-b story-tile-r1" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-conference-grid.webp)` }} />
                  <div className="story-tile story-mock-photo story-photo-d story-tile-r2" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-conference-grid.webp)` }} />
                  <article className="story-tile story-tile-video story-tile-r3">
                    <video muted autoPlay loop playsInline preload="metadata" poster={`${ASSET}/media/stories/poster-phone-light.webp`}>
                      <source src={`${ASSET}/media/stories/usage-phone-light.mp4`} type="video/mp4" />
                    </video>
                  </article>
                  <div className="story-tile story-mock-ui story-ui-b story-tile-r4" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-ui-grid.webp)` }} />
                  <div className="story-tile story-wave-tile story-tile-r5"><span /><span /><span /><span /><span /><span /><span /></div>
                  <div className="story-tile story-mock-ui story-ui-d story-tile-r6" style={{ backgroundImage: `url(${ASSET}/media/stories/mock-ui-grid.webp)` }} />
                  <figure className="story-tile story-tile-r7">
                    <img src={`${ASSET}/media/stories/poster-jilal-abderrazek.webp`} alt="" loading="lazy" />
                  </figure>
                </div>
              </div>

              <article className="story-testimonial-slider" aria-live="polite">
                <div className="story-slider-video">
                  <span className="story-proof-badge"><i /> Реальный видеоотзыв</span>
                  <video key={selectedReview.id} controls playsInline preload="metadata" poster={`${ASSET}${selectedReview.poster}`} aria-label={`Видеоотзыв: ${selectedReview.person}`}>
                    <source src={`${ASSET}${selectedReview.video}`} type="video/mp4" />
                    Ваш браузер не поддерживает воспроизведение видео.
                  </video>
                </div>
                <div className="story-slider-copy">
                  <span className="story-slider-label">Краткое изложение видеоотзыва</span>
                  <span className="story-slider-quote" aria-hidden="true">“</span>
                  <h3>{selectedReview.title}</h3>
                  <p>{selectedReview.summary}</p>
                </div>
                <button className="story-arrow story-arrow-prev" type="button" onClick={() => moveReview(-1)} aria-label="Предыдущий отзыв">←</button>
                <button className="story-arrow story-arrow-next" type="button" onClick={() => moveReview(1)} aria-label="Следующий отзыв">→</button>
                <div className="story-slider-person">
                  <img src={`${ASSET}${selectedReview.poster}`} alt="" />
                  <span><strong>{selectedReview.person}</strong><small>{selectedReview.organization}</small></span>
                </div>
                <div className="story-slider-dots" role="group" aria-label="Выбрать отзыв">
                  {reviewStories.map((story, index) => (
                    <button type="button" key={story.id} className={story.id === selectedReview.id ? "is-active" : ""} aria-label={`Отзыв ${index + 1}: ${story.person}`} aria-pressed={story.id === selectedReview.id} onClick={() => setSelectedReviewId(story.id)} />
                  ))}
                </div>
                <small className="story-source-note">{selectedReview.note}</small>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="section lead-magnet-section" id="materials">
        <div className="wrap magnet-shell">
          <div className="magnet-copy">
            <p className="context-line">Материалы до показа</p>
            <h2>Что вы получите до звонка</h2>
            <p>Чек-лист подготовки площадки и образец перевода. Откроем после того, как оставите контакт.</p>
            {magnetSent ? (
              <div className="lead-success magnet-success">
                <h3>Материалы готовы</h3>
                <div className="lead-success-files">
                  <a href={`${ASSET}/materials/bilingvo-checklist.html`} target="_blank" rel="noreferrer">Чек-лист подготовки <span aria-hidden="true">↗</span></a>
                  <a href={`${ASSET}/materials/bilingvo-sample-ru-zh.txt`} download>Образец речи на двух языках <span aria-hidden="true">↓</span></a>
                </div>
              </div>
            ) : (
              <form className="magnet-form" onSubmit={submitDemo}>
                <input type="hidden" name="kind" value="materials" />
                <input type="hidden" name="scenario" value="Лекция или конференция" />
                <label>Организация<input name="organization" autoComplete="organization" required placeholder="Компания, площадка или университет" /></label>
                <label>Телефон или почта<input name="contact" autoComplete="email" required placeholder="Как с вами связаться" /></label>
                <label className="consent"><input name="consent" type="checkbox" required /><span>Соглашаюсь на <a href={PRIVACY_URL} target="_blank" rel="noreferrer">обработку персональных данных</a></span></label>
                <button className="button" type="submit" disabled={sending}>{sending ? "Отправляем…" : "Получить материалы"}</button>
              </form>
            )}
          </div>
          <div className="magnet-panel">
            <p className="magnet-panel-label">Что внутри</p>
            <div className="magnet-grid">{magnetInside.map((item) => (
              <article key={item.title}>
                <TileIcon name={item.icon} />
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}</div>
            <p className="magnet-note">Чек-лист и образец откроются, когда оставите контакт.</p>
          </div>
        </div>
      </section>

      <section className="section readiness-section" aria-labelledby="readiness-title">
        <div className="wrap">
          <div className="readiness-heading">
            <p className="context-line">Без перестройки выступления</p>
            <h2 id="readiness-title">Что нужно от вас</h2>
            <p>Техническое задание заранее не нужно. Опишите площадку и языки. Звук, доступ и хранение данных соберём вместе.</p>
          </div>
          <div className="readiness-grid">{launchNeeds.map((item) => (
            <article key={item.title}><h3>{item.title}</h3><p>{item.text}</p></article>
          ))}</div>
          <div className="not-needed" aria-label="Что не понадобится">
            <strong>Не понадобится</strong>
            <ul>
              <li>ставить приложение слушателям</li>
              <li>делать отдельную презентацию на каждый язык</li>
              <li>отдавать спикеру управление переводом</li>
              <li>ставить кабину на каждую языковую группу</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section data-trust" aria-labelledby="data-trust-title">
        <div className="wrap">
          <div className="section-heading">
            <p className="context-line">Для закупки и IT</p>
            <h2 id="data-trust-title">До запуска решаем, где обрабатываются данные</h2>
            <p>С IT договариваемся, где будут речь, материалы и перевод. Если чужое облако не подходит — систему ставим у заказчика.</p>
          </div>
          <ul className="trust-points">
            <li><strong>Можно поставить у вас</strong><span>Речь и материалы не обязательно отправлять в чужое облако.</span></li>
            <li><strong>Договорённость до запуска</strong><span>Звук, доступ и хранение собираем вместе с площадкой.</span></li>
            <li><strong>АО «Агропромцифра»</strong><span>Разрабатываем и сопровождаем сами.</span></li>
          </ul>
        </div>
      </section>

      <section className="section faq-section" id="questions">
        <div className="wrap">
          <div className="section-heading">
            <p className="context-line">Спикер говорит. Слушатели понимают.</p>
            <h2>Вопросы до показа</h2>
            <p>Цена, форматы, языки, точность, звук и данные.</p>
          </div>
          <div className="faq-list">{faqs.map((faq, index) => (
            <details key={faq.q} open={index === 0}>
              <summary>{faq.q}<span aria-hidden="true">+</span></summary>
              <p>{faq.a}</p>
            </details>
          ))}</div>
        </div>
      </section>

      <section className="closing">
        <BrandSignalSphere variant="closing" />
        <div className="wrap closing-grid">
          <div>
            <p className="context-line context-line-dark">Следующий шаг</p>
            <h2>Показ на отрывке вашего выступления</h2>
            <ol className="after-click">{afterClick.map((item) => (
              <li key={item.step}><span>{item.step}</span>{item.title}</li>
            ))}</ol>
          </div>
          <div className="closing-action">
            <h3>Показ на ваших материалах</h3>
            <p>Пришлите языки, материалы и дату. На показе проверяем языковые пары, звук и термины.</p>
            <ul className="closing-benefits">{demoBenefits.map((item) => <li key={item}>{item}</li>)}</ul>
            <button className="button button-light" type="button" onClick={() => setLeadMode("demo")}>Показать демо</button>
            <a className="phone" href={`tel:${SALES_TEL}`}>{SALES_PHONE}</a>
          </div>
        </div>
      </section>

      <footer>
        <a className="brand footer-brand" href="#top"><span className="footer-logo-plate"><img className="brand-logo-mark" src={`${ASSET}/bilingvo-symbol.png`} alt="" /></span><span>Билингво</span></a>
        <p>Продукт АО «Агропромцифра» · 2026</p>
        <div className="footer-links">
          <a href={`mailto:${SALES_EMAIL}`}>{SALES_EMAIL}</a>
          <a href={`tel:${SALES_TEL}`}>{SALES_PHONE}</a>
          <a href="https://agropromcifra.ru" target="_blank" rel="noreferrer">agropromcifra.ru ↗</a>
          <a href={PRIVACY_URL} target="_blank" rel="noreferrer">Политика ПДн ↗</a>
        </div>
      </footer>

      {reviewVideoOpen && <div className="story-video-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setReviewVideoOpen(false)}>
        <section className="story-video-dialog" role="dialog" aria-modal="true" aria-labelledby="story-video-title">
          <button className="story-video-close" type="button" onClick={() => setReviewVideoOpen(false)} aria-label="Закрыть видео">×</button>
          <div className="story-video-frame">
            <video key={selectedReview.id} controls autoPlay playsInline preload="metadata" poster={`${ASSET}${selectedReview.poster}`}>
              <source src={`${ASSET}${selectedReview.video}`} type="video/mp4" />
              Ваш браузер не поддерживает воспроизведение видео.
            </video>
          </div>
          <div className="story-video-copy">
            <p className="context-line">Реальный видеоотзыв</p>
            <h2 id="story-video-title">{selectedReview.person}</h2>
            <p>{selectedReview.organization}</p>
            <small>{selectedReview.note}</small>
          </div>
        </section>
      </div>}

      {demoOpen && <div className="demo-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setLeadMode(null)}>
        <section className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-modal-title">
          <button className="modal-close" type="button" onClick={() => setLeadMode(null)} aria-label="Закрыть">×</button>
          {leadSent ? (
            <>
              <div className="modal-copy">
                <p className="context-line">{leadMode === "materials" ? "Материалы Билингво" : "Заявка принята"}</p>
                <h2 id="demo-modal-title">{leadMode === "materials" ? "Материалы готовы" : "Напишем в ближайший рабочий день"}</h2>
                <p>{leadMode === "materials" ? "Скачайте чек-лист и образец речи на двух языках. Если письмо не открылось, напишите нам сами." : "Если почта не открылась, напишите на sales@agropromcifra.ru или позвоните."}</p>
              </div>
              <div className="lead-success">
                <h3>Готово</h3>
                <p>{SALES_EMAIL} · {SALES_PHONE}</p>
                {leadMode === "materials" ? (
                  <div className="lead-success-files">
                    <a href={`${ASSET}/materials/bilingvo-checklist.html`} target="_blank" rel="noreferrer">Чек-лист подготовки <span aria-hidden="true">↗</span></a>
                    <a href={`${ASSET}/materials/bilingvo-sample-ru-zh.txt`} download>Образец речи на двух языках <span aria-hidden="true">↓</span></a>
                  </div>
                ) : null}
                <button className="button" type="button" onClick={() => setLeadMode(null)}>Закрыть</button>
              </div>
            </>
          ) : (
            <>
              <div className="modal-copy">
                <p className="context-line">{leadMode === "materials" ? "Документы для закупки" : "Показ на вашей программе"}</p>
                <h2 id="demo-modal-title">{leadMode === "materials" ? "Чек-лист и образец перевода" : "Показ на вашей программе"}</h2>
                <p>{leadMode === "materials" ? "Оставьте контакт — отправим чек-лист и образец перевода." : "Укажите формат, языки и дату. На звонке уточним звук, материалы и требования IT."}</p>
                <ul>{leadMode === "materials" ? <><li>чек-лист по звуку и входу;</li><li>образец речи на двух языках.</li></> : <><li>перевод речи и материалов на отрывке вашего выступления;</li><li>вход участника через браузер;</li><li>при необходимости — размещение у заказчика.</li></>}</ul>
              </div>
              <form className="demo-form" onSubmit={submitDemo}>
                <input type="hidden" name="kind" value={leadMode === "materials" ? "materials" : "demo"} />
                <label>Имя<input name="name" autoComplete="name" required placeholder="Как к вам обращаться" /></label>
                <label>Организация<input name="organization" autoComplete="organization" required placeholder="Компания, площадка или университет" /></label>
                <label>Телефон или почта<input name="contact" autoComplete="email" required placeholder="Как с вами связаться" /></label>
                <label>Для чего нужен показ<select name="scenario" required defaultValue=""><option value="" disabled>Лекция или конференция</option><option>Конференция</option><option>Деловое мероприятие</option><option>Университет</option><option>Другое</option></select></label>
                <label>Какие языки нужны<input name="languages" required placeholder="Например: русский → китайский и английский" /></label>
                <label>Ориентировочная дата<input name="date" type="date" /></label>
                <label>Коротко о задаче<textarea name="details" rows={3} placeholder="Формат площадки, число слушателей, особенности звука или материалов" /></label>
                <label className="consent"><input name="consent" type="checkbox" required /><span>Соглашаюсь на <a href={PRIVACY_URL} target="_blank" rel="noreferrer">обработку персональных данных</a>, чтобы мы могли ответить на заявку</span></label>
                <button className="button modal-submit" type="submit" disabled={sending}>{sending ? "Отправляем…" : leadMode === "materials" ? "Получить материалы" : "Записаться на показ"}</button>
                <small>Если заявка не отправится, откроется письмо на {SALES_EMAIL}.</small>
              </form>
            </>
          )}
        </section>
      </div>}
    </main>
  );
}
