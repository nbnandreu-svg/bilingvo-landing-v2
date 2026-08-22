"use client";

import { useMemo, useState, useEffect } from "react";
import "./listen.css";

const ASSET = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

type ScreenId =
  | "scan"
  | "landing"
  | "join"
  | "room"
  | "report"
  | "nudge"
  | "popup"
  | "end"
  | "rate"
  | "thanks"
  | "site"
  | "camera"
  | "code"
  | "offline";

type Spec = {
  id: string;
  title: string;
  route: string;
  purpose: string;
  entry: string;
  states: string[];
  notes: string[];
};

const screens: { id: ScreenId; label: string; group: "have" | "add" | "other" }[] = [
  { id: "join", label: "Вход", group: "have" },
  { id: "room", label: "Перевод", group: "have" },
  { id: "landing", label: "Лендинг", group: "add" },
  { id: "report", label: "Выбор слов", group: "add" },
  { id: "nudge", label: "Кнопка дрожит", group: "add" },
  { id: "popup", label: "Попап", group: "add" },
  { id: "end", label: "Конец слота", group: "other" },
  { id: "rate", label: "Оценка", group: "other" },
  { id: "thanks", label: "Спасибо", group: "other" },
  { id: "site", label: "Сайт", group: "other" },
  { id: "scan", label: "QR камеры", group: "other" },
  { id: "camera", label: "Нет камеры", group: "other" },
  { id: "code", label: "Неверный код", group: "other" },
  { id: "offline", label: "Нет сети", group: "other" },
];

const specs: Record<ScreenId, Spec> = {
  scan: {
    id: "S1",
    title: "Скан QR",
    route: "камера ОС / deep link bilingvo.app/j/BT63",
    purpose: "Попасть в нужную комнату одним сканом, без магазина приложений.",
    entry: "Плакат, слайд, бейдж. Не экран продукта, а камера телефона.",
    states: ["видоискатель", "QR распознан", "камера запрещена"],
    notes: ["Успех сразу открывает /join?code=BT63&lang=en", "Неуспех — экран «Нет камеры» с ручным кодом"],
  },
  landing: {
    id: "S2",
    title: "Лендинг на конференции",
    route: "/l/:event",
    purpose: "Коротко сказать, что это за продукт, и сразу отпустить на вход. Подробности — когда человек сам вернётся.",
    entry: "Первый заход по ссылке или QR, который открыл лендинг. Потом: «Узнать больше» из попапа, Назад из входа/перевода.",
    states: ["первый заход: hero + кнопка на шаг 3", "возврат: тот же экран, кнопка «К переводу»"],
    notes: [
      "CTA «Открыть перевод» видна без скролла. Формы заявки здесь нет.",
      "Если в URL уже есть code — кнопка ведёт на шаг 3 с этим кодом.",
      "Возврат не сбрасывает комнату: «К переводу» открывает ленту без нового ввода кода.",
      "QR из зала может сразу открыть шаг 3 — лендинг тогда не обязателен.",
    ],
  },
  join: {
    id: "S3",
    title: "Вход в комнату",
    route: "/join?code=BT63",
    purpose: "Уже живой экран UniLecture. На конференции QR открывает его с кодом. Не рисуем заново.",
    entry: "QR, прямая ссылка, ручной ввод кода.",
    states: ["код из QR", "код вручную", "ошибка кода", "загрузка языков"],
    notes: [
      "Экран как на uni-lecture.ru: логотип, код, имя, язык, ссылка преподавателя.",
      "Доработка под конференцию — только формулировка: не «Войти в комнату», а «Открыть перевод».",
      "Имя не блокирует вход. Кнопка не ждать, пока языки ещё грузятся — либо лоадер на кнопке, либо не пускать, пока список не пришёл.",
    ],
  },
  room: {
    id: "S5",
    title: "Экран перевода",
    route: "/room/BT63",
    purpose: "Уже живой экран. На конференции не перерисовываем ленту — добавляем поведение зелёной кнопки и попап.",
    entry: "Успешный вход с живого экрана.",
    states: ["ждём речь", "идёт перевод", "нет сети"],
    notes: [
      "База как на видео: карточки, речь серым, перевод чёрным, время справа, зелёный круг справа.",
      "Конференция, спокойный круг: отметить слова с ошибкой и сохранить.",
      "Конференция, позже круг дрожит: тап открывает попап.",
      "Новых кнопок «заявка» на живом тексте не ставим.",
    ],
  },
  report: {
    id: "S5f",
    title: "Отметить ошибку в переводе",
    route: "режим на /room/BT63",
    purpose: "Слушатель указывает неточность в конкретных словах, не уходя из потока.",
    entry: "Тап по спокойной зелёной кнопке, пока она не дрожит.",
    states: ["ничего не выбрано", "слова выделены", "отправка", "спасибо"],
    notes: ["Выделяются слова перевода, не исходная речь", "Сохранить неактивно, пока нет выбора", "Отмена возвращает к чтению без отправки", "Событие: translation_error_report"],
  },
  nudge: {
    id: "S5h",
    title: "Кнопка зовёт в попап",
    route: "состояние FAB на /room/BT63",
    purpose: "Мягко напомнить про отзыв, не перекрывая текст, пока человек читает.",
    entry: "Через N минут живого перевода или по сигналу организатора. Не сразу при входе.",
    states: ["дрожит / слегка двигается"],
    notes: ["Поток текста не блокируется", "Тап → попап S5i", "Если человек игнорирует — можно остановить дрожь и оставить спокойную кнопку ошибок", "Событие: fab_nudge_shown"],
  },
  popup: {
    id: "S5i",
    title: "Попап после дрожащей кнопки",
    route: "модалка поверх /room/BT63",
    purpose: "Доработка под конференцию: снять заявку / интерес, не рисуя новый экран перевода.",
    entry: "Тап по дрожащей зелёной кнопке. Не тап по спокойной кнопке ошибок.",
    states: ["default", "закрыли и читают дальше"],
    notes: ["Понравился перевод? Запросить демо / Узнать больше / Продолжить перевод", "Не чаще одного раза за сессию, кроме явного тапа", "Событие: aha_popup_shown"],
  },
  end: {
    id: "S6",
    title: "Конец сессии",
    route: "модалка поверх /room/:code",
    purpose: "Предложить оценку или сайт, когда доклад закончился.",
    entry: "Сигнал организатора / конец слота. Не крестик посреди доклада.",
    states: ["default", "закрыть и остаться"],
    notes: ["Два равноправных действия + «остаться»", "Показ не чаще одного раза за сессию"],
  },
  rate: {
    id: "S6.1",
    title: "Оценка перевода",
    route: "шаг модалки",
    purpose: "Собрать отзыв, не вырывая человека из зала во время речи.",
    entry: "Кнопка «Оцените перевод» на конце сессии.",
    states: ["пусто", "выбраны звёзды", "ошибка отправки", "успех"],
    notes: ["Можно пропустить", "Не KPI конференции"],
  },
  thanks: {
    id: "S6.thanks",
    title: "Спасибо за отзыв",
    route: "шаг модалки",
    purpose: "Подтвердить отправку и дать путь дальше.",
    entry: "Успешная отправка оценки.",
    states: ["успех"],
    notes: ["Дальше: сайт или назад к переводу"],
  },
  site: {
    id: "S6.2",
    title: "Уход на сайт Билингво",
    route: "внешняя ссылка + предупреждение",
    purpose: "Честно сказать, что человек покидает перевод.",
    entry: "Кнопка сайта с конца сессии или после отзыва.",
    states: ["предупреждение", "ушёл", "остался"],
    notes: ["Назад в браузере возвращает в /room/:code", "Целевой URL: bilingvo / тезисы — уточнить"],
  },
  camera: {
    id: "E1",
    title: "Камера недоступна",
    route: "/join",
    purpose: "Не потерять человека, если QR нельзя считать.",
    entry: "Отказ в доступе к камере, блик, чужой QR.",
    states: ["нет камеры", "QR не прочитан"],
    notes: ["Один экран: ввести код с слайда"],
  },
  code: {
    id: "E2",
    title: "Неверный код",
    route: "/join",
    purpose: "Вернуть в ту же форму, не сбрасывая язык.",
    entry: "join_fail.",
    states: ["ошибка под полем"],
    notes: ["Текст: проверьте код на слайде докладчика"],
  },
  offline: {
    id: "E3",
    title: "Нет сети",
    route: "баннер на /room/:code",
    purpose: "Не стереть уже показанный перевод.",
    entry: "Обрыв во время сессии или на входе.",
    states: ["баннер + кнопка повторить"],
    notes: ["Последние фразы остаются на экране"],
  },
};

const phrases = [
  { time: "13:30:11", source: "Агрометеорология", target: "Agrometeorology" },
  { time: "13:30:13", source: "Агроклиматическая оценка территорий показывает различия в рисках для посевов.", target: "Agroclimatic assessment of territories shows differences in crop risks." },
  { time: "13:30:39", source: "Заморозок считается особенно опасным для теплолюбивых культур в период цветения.", target: "Frost is considered particularly dangerous for heat-loving crops during flowering." },
];

export default function ListenPrototype() {
  const [screen, setScreen] = useState<ScreenId>("landing");
  const [waiting, setWaiting] = useState(false);
  const [fromRoom, setFromRoom] = useState(false);
  const [stars, setStars] = useState(0);
  const spec = specs[screen];

  const roomVisible = ["room", "report", "nudge", "popup", "end", "rate", "thanks", "site", "offline"].includes(screen);

  const actions = useMemo(() => {
    const go = (id: ScreenId, label: string) => ({ id, label, run: () => setScreen(id) });
    switch (screen) {
      case "scan":
        return [go("join", "QR прочитан → сразу вход"), go("landing", "Ссылка открыла лендинг"), go("camera", "Камера недоступна")];
      case "landing":
        return fromRoom
          ? [go("room", "К переводу, код уже есть"), go("join", "Снова открыть вход")]
          : [go("join", "Открыть перевод → шаг 3"), { id: "landing" as ScreenId, label: "Показать возврат с перевода", run: () => setFromRoom(true) }];
      case "join":
        return [
          go("room", "Открыть перевод"),
          go("code", "Неверный код"),
          { id: "landing" as ScreenId, label: "Назад на лендинг", run: () => { setFromRoom(false); setScreen("landing"); } },
        ];
      case "room":
        return [
          { id: "room" as ScreenId, label: waiting ? "Появилась речь" : "Показать «ждём речь»", run: () => setWaiting((value) => !value) },
          go("report", "Тап по спокойной зелёной кнопке → отметить ошибку"),
          go("nudge", "Кнопка начала дрожать"),
          go("end", "Конец слота (сигнал организатора)"),
          go("offline", "Пропала сеть"),
          { id: "landing" as ScreenId, label: "Вернуться на лендинг", run: () => { setFromRoom(true); setScreen("landing"); } },
        ];
      case "report":
        return [go("room", "Сохранить / отмена → снова читать")];
      case "nudge":
        return [go("popup", "Тап по дрожащей кнопке → попап"), go("report", "Пока не дрожит, это всё ещё отчёт об ошибке"), go("room", "Игнорирует, дрожь останавливается")];
      case "popup":
        return [
          go("site", "Запросить демо"),
          { id: "landing" as ScreenId, label: "Узнать больше о продукте", run: () => { setFromRoom(true); setScreen("landing"); } },
          go("room", "Продолжить перевод"),
        ];
      case "end":
        return [go("rate", "Оцените перевод"), go("site", "Перейти на сайт"), go("room", "Остаться в переводе")];
      case "rate":
        return [go("thanks", "Отправить"), go("end", "Пропустить")];
      case "thanks":
        return [go("site", "Перейти на сайт"), go("room", "К переводу")];
      case "site":
        return [go("room", "Остаться в переводе")];
      case "camera":
      case "code":
        return [go("join", "Ввести код и открыть перевод")];
      case "offline":
        return [go("room", "Повторить / сеть вернулась")];
    }
  }, [screen, waiting, fromRoom]);

  return (
    <div className="listen-workbench">
      <div className="listen-stage">
        <div className={`listen-phone ${["landing", "join", "room", "report", "nudge", "popup", "offline"].includes(screen) ? "is-uni" : ""}`}>
          <div className="listen-status"><span>9:41</span><span>LTE</span></div>
          {screen === "scan" && <ScanScreen onScan={() => setScreen("join")} onFail={() => setScreen("camera")} />}
          {screen === "landing" && (
            <LandingScreen
              returning={fromRoom}
              onJoin={() => { setFromRoom(false); setScreen("join"); }}
              onBackToRoom={() => setScreen("room")}
            />
          )}
          {screen === "join" && <JoinScreen onOpen={() => setScreen("room")} />}
          {screen === "camera" && <FailScreen title="Камера недоступна" text="Введите код комнаты с экрана докладчика." onAction={() => setScreen("join")} action="Ввести код" />}
          {screen === "code" && <FailScreen title="Неверный код" text="Проверьте код на слайде. Обычно это четыре символа, например BT63." onAction={() => setScreen("join")} action="Исправить код" />}
          {roomVisible && (
            <RoomScreen
              waiting={waiting || screen === "offline"}
              selecting={screen === "report"}
              shaking={screen === "nudge" || screen === "popup"}
              offline={screen === "offline"}
              onFab={() => setScreen(screen === "nudge" ? "popup" : "report")}
              onSaved={() => setScreen("room")}
            />
          )}
          {screen === "popup" && (
            <Modal
              title="Понравился перевод?"
              text="Можно оставить заявку на демо или коротко посмотреть, как устроен продукт. Перевод при этом не закрывается."
              primary="Запросить демо"
              secondary="Узнать больше о продукте"
              tertiary="Продолжить перевод"
              onPrimary={() => setScreen("site")}
              onSecondary={() => { setFromRoom(true); setScreen("landing"); }}
              onTertiary={() => setScreen("room")}
            />
          )}
          {screen === "end" && (
            <Modal
              title="Сессия завершена"
              text="Если перевод был полезен, можно оставить оценку или открыть сайт Билингво."
              primary="Оцените перевод"
              secondary="Перейти на сайт Билингво"
              tertiary="Остаться в переводе"
              onPrimary={() => setScreen("rate")}
              onSecondary={() => setScreen("site")}
              onTertiary={() => setScreen("room")}
            />
          )}
          {screen === "rate" && <RateScreen stars={stars} setStars={setStars} onSend={() => setScreen("thanks")} onBack={() => setScreen("end")} />}
          {screen === "thanks" && (
            <Modal
              title="Спасибо за отзыв"
              text="Можно вернуться к переводу или открыть сайт."
              primary="Перейти на сайт Билингво"
              secondary="К переводу"
              onPrimary={() => setScreen("site")}
              onSecondary={() => setScreen("room")}
            />
          )}
          {screen === "site" && (
            <Modal
              title="Вы переходите на сайт Билингво"
              text="Чтобы вернуться к переводу, нажмите «Назад» в браузере."
              primary="Продолжить"
              secondary="Остаться в переводе"
              onPrimary={() => window.open("https://agropromcifra.ru", "_blank", "noreferrer")}
              onSecondary={() => setScreen("room")}
            />
          )}
          <div className="listen-home" />
        </div>
      </div>

      <aside className="listen-spec">
        <h1>Доработка UniLecture под конференцию</h1>
        <p>
          Вход и перевод уже есть. На конференции добавляем лендинг (быстрый проход к входу, потом можно вернуться почитать), поведение зелёной кнопки и попап.
          {" "}
          <a href="/listen/map">Карта: есть / добавить</a>
        </p>
        <p className="listen-group-label">Уже есть</p>
        <div className="listen-screens">
          {screens.filter((item) => item.group === "have").map((item) => (
            <button key={item.id} className={item.id === screen ? "current" : ""} type="button" onClick={() => setScreen(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <p className="listen-group-label">Добавить на конференцию</p>
        <div className="listen-screens">
          {screens.filter((item) => item.group === "add").map((item) => (
            <button
              key={item.id}
              className={item.id === screen ? "current" : ""}
              type="button"
              onClick={() => {
                if (item.id === "landing") setFromRoom(false);
                setScreen(item.id);
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
        <p className="listen-group-label">Не эта доработка</p>
        <div className="listen-screens">
          {screens.filter((item) => item.group === "other").map((item) => (
            <button key={item.id} className={item.id === screen ? "current" : ""} type="button" onClick={() => setScreen(item.id)}>
              {item.label}
            </button>
          ))}
        </div>
        <article className="listen-card">
          <h2>{spec.id}. {spec.title}</h2>
          <p className="listen-meta">
            <span><b>Маршрут:</b> {spec.route}</span>
            <span><b>Зачем экран:</b> {spec.purpose}</span>
            <span><b>Откуда попадают:</b> {spec.entry}</span>
          </p>
          <p className="listen-meta"><b>Состояния</b></p>
          <ul className="listen-list">{spec.states.map((item) => <li key={item}>{item}</li>)}</ul>
          <p className="listen-meta"><b>Переходы с этого экрана</b></p>
          <div className="listen-actions">
            {actions.map((action) => (
              <button key={action.label} type="button" onClick={action.run}>{action.label}</button>
            ))}
          </div>
          <p className="listen-meta"><b>Для разработки</b></p>
          <ul className="listen-list">{spec.notes.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
      </aside>
    </div>
  );
}

function ScanScreen({ onScan, onFail }: { onScan: () => void; onFail: () => void }) {
  return (
    <div className="listen-screen" style={{ padding: 0 }}>
      <div className="listen-scan">
        <div className="listen-viewfinder" />
        <div className="listen-qr"><i /><i /><i /><i /></div>
        <div className="listen-scan-copy">
          <p className="listen-kicker" style={{ color: "#9fc4c4" }}>Шаг 1</p>
          <h1 className="listen-title" style={{ color: "white", fontSize: 26 }}>Наведите камеру на QR</h1>
          <p className="listen-text" style={{ color: "#b2cdca", marginBottom: 14 }}>Код комнаты подставится сам. Ставить приложение не нужно.</p>
          <button className="listen-btn" type="button" onClick={onScan}>QR прочитан</button>
          <button className="listen-btn ghost" type="button" onClick={onFail}>Камера недоступна</button>
        </div>
      </div>
    </div>
  );
}

function LandingScreen({
  returning,
  onJoin,
  onBackToRoom,
}: {
  returning: boolean;
  onJoin: () => void;
  onBackToRoom: () => void;
}) {
  return (
    <div className="uni-landing">
      <div className="uni-logo">
        <span className="uni-mark" aria-hidden="true">文A</span>
        <b>UniLecture</b>
      </div>
      {returning ? <span className="uni-badge">Можно вернуться к переводу</span> : <span className="uni-badge">Демо на мероприятии</span>}
      <h1>Речь и слайды на вашем языке — во время доклада</h1>
      <p className="uni-sub">Коротко: докладчик говорит как обычно, вы читаете перевод в браузере. Ничего ставить не нужно.</p>
      <button className="uni-cta" type="button" onClick={returning ? onBackToRoom : onJoin}>
        {returning ? "К переводу →" : "Открыть перевод →"}
      </button>
      <div className="uni-info">
        <p><b>Как это работает</b></p>
        <ol>
          <li>Открыли ссылку или QR</li>
          <li>Выбрали язык</li>
          <li>Читаете перевод в реальном времени</li>
        </ol>
        <p><b>Что умеет</b></p>
        <ul>
          <li>Перевод речи, пока идёт доклад</li>
          <li>Перевод слайдов</li>
          <li>Работает в браузере, без приложения</li>
        </ul>
      </div>
      {returning ? (
        <button className="uni-quiet" type="button" onClick={onJoin}>Снова открыть вход</button>
      ) : (
        <p className="uni-hint">Дальше можно прочитать подробнее. Кнопка входа всегда сверху.</p>
      )}
    </div>
  );
}

function JoinScreen({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="uni-join">
      <button className="uni-menu" type="button" aria-label="Ещё">⋮</button>
      <div className="uni-logo">
        <span className="uni-mark" aria-hidden="true">文A</span>
        <b>UniLecture</b>
      </div>
      <h1>Открыть перевод</h1>
      <p className="uni-sub">Введите код от преподавателя</p>
      <div className="uni-card">
        <label>
          Код комнаты
          <input className="uni-code" defaultValue="DTKS" readOnly />
        </label>
        <label>
          Ваше имя
          <input defaultValue="Иван" />
        </label>
        <label>
          Язык перевода
          <select defaultValue="loading">
            <option value="loading">Загрузка языков...</option>
            <option value="en">English</option>
            <option value="zh">中文</option>
            <option value="ru">Русский</option>
          </select>
        </label>
        <button className="uni-cta" type="button" onClick={onOpen}>Открыть перевод →</button>
      </div>
      <p className="uni-teacher">Вы преподаватель? <span>Войти в систему →</span></p>
    </div>
  );
}

function RoomScreen({
  waiting,
  selecting,
  shaking,
  offline,
  onFab,
  onSaved,
}: {
  waiting: boolean;
  selecting: boolean;
  shaking: boolean;
  offline: boolean;
  onFab: () => void;
  onSaved: () => void;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  const [thanks, setThanks] = useState(false);

  useEffect(() => {
    if (!selecting) {
      setPicked([]);
      setThanks(false);
    }
  }, [selecting]);

  const toggleWord = (key: string) => {
    setPicked((current) => current.includes(key) ? current.filter((item) => item !== key) : [...current, key]);
  };

  const saveReport = () => {
    setThanks(true);
    window.setTimeout(() => {
      setThanks(false);
      setPicked([]);
      onSaved();
    }, 1200);
  };

  return (
    <div className={`listen-screen listen-room ${selecting ? "is-selecting" : ""}`}>
      {selecting ? (
        <div className="listen-report-bar">
          <div>
            <b>Помогите нам стать лучше</b>
            <p>Нажмите слова перевода, в которых ошибка.</p>
          </div>
          <button className="listen-btn ghost" type="button" onClick={onSaved}>Отмена</button>
        </div>
      ) : null}
      {waiting ? (
        <div className="listen-empty">Перевод появится со следующей фразой докладчика.</div>
      ) : (
        <div className="listen-stream">
          {phrases.map((phrase, phraseIndex) => (
            <article className="listen-bubble" key={phrase.time}>
              <time>{phrase.time}</time>
              <p className="listen-source">{phrase.source}</p>
              <SelectableLine
                text={phrase.target}
                phraseIndex={phraseIndex}
                enabled={selecting}
                picked={picked}
                onToggle={toggleWord}
              />
            </article>
          ))}
        </div>
      )}
      {offline && <button className="listen-btn secondary" type="button">Повторить подключение</button>}
      {thanks && <div className="listen-toast">Спасибо, мы посмотрим эти слова</div>}
      {selecting ? (
        <div className="listen-report-save">
          <button className="listen-btn" type="button" disabled={picked.length === 0} onClick={saveReport}>
            Сохранить {picked.length ? `(${picked.length})` : ""}
          </button>
        </div>
      ) : (
        <button
          className={`listen-fab ${shaking ? "is-shake" : ""}`}
          type="button"
          onClick={onFab}
          aria-label={shaking ? "Открыть отзыв о продукте" : "Отметить ошибку в переводе"}
        />
      )}
    </div>
  );
}

function SelectableLine({
  text,
  phraseIndex,
  enabled,
  picked,
  onToggle,
}: {
  text: string;
  phraseIndex: number;
  enabled: boolean;
  picked: string[];
  onToggle: (key: string) => void;
}) {
  const parts = text.split(/(\s+)/);
  return (
    <p className="listen-target">
      {parts.map((part, index) => {
        if (/^\s+$/.test(part) || part === "") return <span key={`${phraseIndex}-${index}`}>{part}</span>;
        const key = `${phraseIndex}:${index}:${part}`;
        if (!enabled) return <span key={key}>{part}</span>;
        return (
          <button
            key={key}
            className={`listen-word ${picked.includes(key) ? "is-picked" : ""}`}
            type="button"
            onClick={() => onToggle(key)}
          >
            {part}
          </button>
        );
      })}
    </p>
  );
}

function Modal({
  title,
  text,
  primary,
  secondary,
  tertiary,
  onPrimary,
  onSecondary,
  onTertiary,
}: {
  title: string;
  text: string;
  primary: string;
  secondary: string;
  tertiary?: string;
  onPrimary: () => void;
  onSecondary: () => void;
  onTertiary?: () => void;
}) {
  return (
    <div className="listen-overlay">
      <div className="listen-sheet">
        <h2>{title}</h2>
        <p className="listen-text">{text}</p>
        <button className="listen-btn" type="button" onClick={onPrimary}>{primary}</button>
        <button className="listen-btn secondary" type="button" onClick={onSecondary}>{secondary}</button>
        {tertiary && onTertiary ? <button className="listen-btn ghost" type="button" onClick={onTertiary}>{tertiary}</button> : null}
      </div>
    </div>
  );
}

function RateScreen({ stars, setStars, onSend, onBack }: { stars: number; setStars: (value: number) => void; onSend: () => void; onBack: () => void }) {
  return (
    <div className="listen-overlay">
      <div className="listen-sheet">
        <h2>Поставьте оценку</h2>
        <p className="listen-text">Как перевод помог понять доклад.</p>
        <div className="listen-stars">
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} className={`listen-star ${stars >= value ? "active" : ""}`} type="button" onClick={() => setStars(value)}>★</button>
          ))}
        </div>
        <textarea className="listen-area" placeholder="Комментарий, необязательно" />
        <button className="listen-btn" type="button" onClick={onSend}>Отправить</button>
        <button className="listen-btn ghost" type="button" onClick={onBack}>Пропустить</button>
      </div>
    </div>
  );
}

function FailScreen({ title, text, action, onAction }: { title: string; text: string; action: string; onAction: () => void }) {
  return (
    <div className="listen-screen">
      <div className="listen-top"><span className="listen-brand"><img src={`${ASSET}/favicon.svg`} alt="" />Билингво</span></div>
      <p className="listen-kicker">Нужен другой путь</p>
      <h1 className="listen-title">{title}</h1>
      <p className="listen-text">{text}</p>
      <label className="listen-label">Код комнаты<input className="listen-field" placeholder="BT63" /></label>
      <div className="listen-spacer" />
      <button className="listen-btn" type="button" onClick={onAction}>{action}</button>
    </div>
  );
}
