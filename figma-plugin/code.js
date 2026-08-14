const C = {
  ink: { r: 0.071, g: 0.231, b: 0.22 },
  muted: { r: 0.408, g: 0.463, b: 0.447 },
  paper: { r: 0.969, g: 0.949, b: 0.914 },
  white: { r: 1, g: 0.992, b: 0.973 },
  jade: { r: 0.184, g: 0.584, b: 0.529 },
  mintDark: { r: 0.137, g: 0.537, b: 0.475 },
  line: { r: 0.871, g: 0.847, b: 0.804 },
  night: { r: 0.027, g: 0.247, b: 0.231 },
  scan: { r: 0.016, g: 0.11, b: 0.102 },
  soft: { r: 0.863, g: 0.937, b: 0.914 },
  board: { r: 0.933, g: 0.945, b: 0.941 },
  gold: { r: 0.788, g: 0.635, b: 0.153 },
  whiteAbs: { r: 1, g: 1, b: 1 },
};

const PW = 280;
const PH = 560;
const FONT = { family: "Inter", style: "Regular" };
const FONT_MD = { family: "Inter", style: "Medium" };
const FONT_SB = { family: "Inter", style: "Semi Bold" };
const FONT_BD = { family: "Inter", style: "Bold" };

function paint(color) {
  return [{ type: "SOLID", color }];
}

function auto(direction, props) {
  const p = props || {};
  if (typeof figma.createAutoLayout === "function") {
    return figma.createAutoLayout(direction, p);
  }
  const node = figma.createFrame();
  node.layoutMode = direction;
  node.primaryAxisSizingMode = "AUTO";
  node.counterAxisSizingMode = "AUTO";
  if (p.name) node.name = p.name;
  if (p.itemSpacing != null) node.itemSpacing = p.itemSpacing;
  if (p.paddingLeft != null) node.paddingLeft = p.paddingLeft;
  if (p.paddingRight != null) node.paddingRight = p.paddingRight;
  if (p.paddingTop != null) node.paddingTop = p.paddingTop;
  if (p.paddingBottom != null) node.paddingBottom = p.paddingBottom;
  if (p.primaryAxisAlignItems) node.primaryAxisAlignItems = p.primaryAxisAlignItems;
  if (p.counterAxisAlignItems) node.counterAxisAlignItems = p.counterAxisAlignItems;
  return node;
}

async function txt(parent, characters, opts) {
  const node = figma.createText();
  node.fontName = opts.font || FONT;
  node.characters = characters;
  node.fontSize = opts.size || 12;
  node.fills = paint(opts.color || C.ink);
  if (opts.align) node.textAlignHorizontal = opts.align;
  if (opts.lh) node.lineHeight = { unit: "PIXELS", value: opts.lh };
  parent.appendChild(node);
  if (opts.fill) node.layoutSizingHorizontal = "FILL";
  if (opts.width) {
    node.resize(opts.width, 8);
    node.textAutoResize = "HEIGHT";
  }
  return node;
}

function spacer(parent, h) {
  const node = figma.createFrame();
  node.resize(1, h);
  node.fills = [];
  parent.appendChild(node);
  node.layoutSizingHorizontal = "FILL";
  return node;
}

function btn(parent, label, variant) {
  const node = auto("HORIZONTAL", {
    name: "CTA · " + label,
    primaryAxisAlignItems: "CENTER",
    counterAxisAlignItems: "CENTER",
    paddingLeft: 12,
    paddingRight: 12,
    paddingTop: 10,
    paddingBottom: 10,
  });
  node.cornerRadius = 99;
  if (variant === "alt") {
    node.fills = paint(C.white);
    node.strokes = paint(C.line);
    node.strokeWeight = 1;
  } else if (variant === "ghost") {
    node.fills = [];
  } else {
    node.fills = paint(C.night);
  }
  parent.appendChild(node);
  node.layoutSizingHorizontal = "FILL";
  const color = variant === "alt" || variant === "ghost" ? (variant === "ghost" ? C.jade : C.night) : C.whiteAbs;
  txt(node, label, { font: FONT_BD, size: 12, color, align: "CENTER" });
  return node;
}

function field(parent, label, value) {
  const wrap = auto("VERTICAL", { name: "Field", itemSpacing: 4 });
  parent.appendChild(wrap);
  wrap.layoutSizingHorizontal = "FILL";
  txt(wrap, label, { font: FONT_BD, size: 10, color: C.ink, fill: true });
  const box = auto("HORIZONTAL", {
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 8,
    paddingBottom: 8,
    counterAxisAlignItems: "CENTER",
  });
  box.fills = paint(C.white);
  box.strokes = paint(C.line);
  box.strokeWeight = 1;
  box.cornerRadius = 8;
  wrap.appendChild(box);
  box.layoutSizingHorizontal = "FILL";
  txt(box, value, { size: 12, color: C.muted, fill: true });
  return wrap;
}

function chip(parent, label) {
  const node = auto("HORIZONTAL", {
    paddingLeft: 8,
    paddingRight: 8,
    paddingTop: 3,
    paddingBottom: 3,
  });
  node.fills = paint(C.soft);
  node.cornerRadius = 99;
  parent.appendChild(node);
  txt(node, label, { font: FONT_BD, size: 9, color: C.mintDark });
  return node;
}

function pair(parent, source, target) {
  const card = auto("VERTICAL", {
    name: "Pair",
    itemSpacing: 4,
    paddingLeft: 10,
    paddingRight: 10,
    paddingTop: 8,
    paddingBottom: 8,
  });
  card.fills = paint(C.soft);
  card.cornerRadius = 10;
  parent.appendChild(card);
  card.layoutSizingHorizontal = "FILL";
  txt(card, "Спикер · русский", { size: 9, color: C.muted, fill: true });
  txt(card, source, { size: 11, color: C.ink, fill: true });
  txt(card, "Перевод · English", { size: 9, color: C.muted, fill: true });
  txt(card, target, { font: FONT_BD, size: 13, color: C.ink, fill: true });
  return card;
}

function phone(name, fillBody) {
  const frame = auto("VERTICAL", { name: name, itemSpacing: 0 });
  frame.resize(PW, PH);
  frame.layoutSizingHorizontal = "FIXED";
  frame.layoutSizingVertical = "FIXED";
  frame.fills = paint(C.paper);
  frame.strokes = paint({ r: 0.604, g: 0.659, b: 0.643 });
  frame.strokeWeight = 1;
  frame.cornerRadius = 28;
  frame.clipsContent = true;

  const bar = auto("HORIZONTAL", {
    name: "Status",
    paddingLeft: 16,
    paddingRight: 16,
    paddingTop: 10,
    paddingBottom: 6,
    primaryAxisAlignItems: "SPACE_BETWEEN",
  });
  bar.fills = [];
  frame.appendChild(bar);
  bar.layoutSizingHorizontal = "FILL";
  txt(bar, "9:41", { font: FONT_BD, size: 10 });
  txt(bar, "LTE", { font: FONT_BD, size: 10 });

  const body = auto("VERTICAL", {
    name: "Body",
    itemSpacing: 8,
    paddingLeft: 14,
    paddingRight: 14,
    paddingTop: 6,
    paddingBottom: 18,
  });
  frame.appendChild(body);
  body.layoutSizingHorizontal = "FILL";
  body.layoutSizingVertical = "FILL";
  fillBody(body);
  return frame;
}

function brand(parent, left) {
  const row = auto("HORIZONTAL", { name: "Top", primaryAxisAlignItems: "SPACE_BETWEEN", counterAxisAlignItems: "CENTER" });
  parent.appendChild(row);
  row.layoutSizingHorizontal = "FILL";
  txt(row, left || "Билингво", { font: FONT_BD, size: 13 });
  return row;
}

const PHASES = [
  {
    num: "01",
    title: "Попасть в перевод",
    screens: [
      {
        id: "S1",
        name: "Скан QR",
        arrow: "QR прочитан → вход S3a",
        spec: "Камера ОС → bilingvo.app/j/{code}\nКогда: QR на слайде или плакате.\nКуда: успех → S3a; нет камеры → S1b; ссылка без QR → S2.\nСобытие: first_hit source=qr",
        fill: (b) => {
          b.fills = paint(C.scan);
          b.itemSpacing = 10;
          const vf = figma.createFrame();
          vf.resize(200, 160);
          vf.fills = [];
          vf.strokes = paint({ r: 0.471, g: 0.843, b: 0.792 });
          vf.strokeWeight = 1;
          vf.cornerRadius = 12;
          b.appendChild(vf);
          vf.layoutSizingHorizontal = "FILL";
          txt(b, "Наведите камеру на QR. Код комнаты подставится сам. Приложение ставить не нужно.", {
            size: 11,
            color: { r: 0.698, g: 0.804, b: 0.792 },
            fill: true,
            lh: 15,
          });
          spacer(b, 8);
          btn(b, "QR прочитан");
        },
      },
      {
        id: "S1b",
        name: "Камера недоступна",
        arrow: "ввести код → S3b",
        spec: "Маршрут: /join\nКогда: отказ в камере, блик, чужой QR.\nКуда: BT63 → S3b; неверный код → S3c.\nСобытие: join_fallback camera_denied",
        fill: (b) => {
          chip(b, "ошибка входа");
          brand(b);
          txt(b, "Нужен другой путь", { font: FONT, size: 11, color: C.muted, fill: true });
          txt(b, "Камера недоступна", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Введите код с экрана докладчика.", { size: 11, color: C.muted, fill: true });
          field(b, "Код комнаты", "BT63");
          spacer(b, 12);
          btn(b, "Открыть перевод");
        },
      },
      {
        id: "S2",
        name: "Лендинг",
        arrow: "не из зала · CTA → S3",
        spec: "Маршрут: /l/:event\nКогда: прямая ссылка или «О продукте». Не первый шаг из зала.\nКуда: CTA → S3a если есть code, иначе S3b.\nСобытие: landing_cta_to_join",
        fill: (b) => {
          chip(b, "холодный заход");
          brand(b);
          txt(b, "Синхронный перевод", { size: 11, color: C.muted, fill: true });
          txt(b, "Речь и слайды на вашем языке — во время доклада", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "1. QR   2. Язык   3. Читать перевод", { size: 11, color: C.muted, fill: true });
          spacer(b, 12);
          btn(b, "Перейти к переводу");
        },
      },
    ],
  },
  {
    num: "02",
    title: "Войти в комнату",
    screens: [
      {
        id: "S3a",
        name: "Код из QR",
        arrow: "Открыть перевод → S4 / S5",
        spec: "Маршрут: /join?code=BT63&lang=en\nКогда: успешный скан.\nНа экране: код только чтение, имя необязательно.\nСобытие: join_ok from=qr",
        fill: (b) => {
          chip(b, "основной путь");
          brand(b);
          txt(b, "Комната найдена", { size: 11, color: C.muted, fill: true });
          txt(b, "Открыть перевод", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          field(b, "Код комнаты", "BT63");
          field(b, "Язык перевода", "English");
          field(b, "Имя, необязательно", "Как к вам обращаться");
          spacer(b, 8);
          btn(b, "Открыть перевод");
        },
      },
      {
        id: "S3b",
        name: "Код вручную",
        arrow: "успех → S4 / S5",
        spec: "Маршрут: /join\nКогда: нет камеры или человек знает код.\nКуда: верный → S4/S5; неверный → S3c.\nСобытие: join_submit from=manual",
        fill: (b) => {
          brand(b);
          txt(b, "Введите код комнаты", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          field(b, "Код комнаты", "");
          field(b, "Язык перевода", "English");
          spacer(b, 12);
          btn(b, "Открыть перевод");
        },
      },
      {
        id: "S3c",
        name: "Неверный код",
        arrow: "исправить → S3b",
        spec: "Маршрут: /join\nНа экране: ошибка под полем, обычно 4 символа.\nЯзык не сбрасывать.\nСобытие: join_fail",
        fill: (b) => {
          chip(b, "ошибка");
          brand(b);
          txt(b, "Неверный код", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Проверьте код на слайде. Обычно четыре символа, например BT63.", { size: 11, color: C.muted, fill: true });
          field(b, "Код комнаты", "BT6");
          spacer(b, 12);
          btn(b, "Исправить код");
        },
      },
      {
        id: "S3d",
        name: "Язык не в QR",
        arrow: "выбрал язык → S4 / S5",
        spec: "Маршрут: /join?code=BT63\nКогда: в ссылке нет lang. Один экран, не три копии флоу.\nСобытие: lang_selected",
        fill: (b) => {
          chip(b, "если нет lang");
          brand(b);
          txt(b, "На каком языке читать", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          field(b, "English", "выбрать");
          field(b, "中文", "выбрать");
          field(b, "Русский", "выбрать");
        },
      },
    ],
  },
  {
    num: "03",
    title: "Слушать перевод",
    screens: [
      {
        id: "S4",
        name: "Подсказки",
        arrow: "Понятно → S5a / S5b",
        spec: "Оверлей на /room/BT63, только первый заход.\nНе отдельный шаг в критическом пути.\nСобытие: onboarding_done",
        fill: (b) => {
          const top = brand(b, "BT63");
          txt(top, "Идёт перевод", { font: FONT_BD, size: 10, color: C.jade });
          pair(b, "Новые технологии помогают…", "New technologies help us…");
          const tip1 = auto("HORIZONTAL", { paddingLeft: 8, paddingRight: 8, paddingTop: 6, paddingBottom: 6 });
          tip1.fills = [{ type: "SOLID", color: { r: 1, g: 0.973, b: 0.902 } }];
          tip1.strokes = paint(C.gold);
          tip1.strokeWeight = 1;
          tip1.cornerRadius = 8;
          b.appendChild(tip1);
          txt(tip1, "Тут включить звук перевода", { size: 10, fill: true });
          const tip2 = auto("HORIZONTAL", { paddingLeft: 8, paddingRight: 8, paddingTop: 6, paddingBottom: 6 });
          tip2.fills = [{ type: "SOLID", color: { r: 1, g: 0.973, b: 0.902 } }];
          tip2.strokes = paint(C.gold);
          tip2.strokeWeight = 1;
          tip2.cornerRadius = 8;
          b.appendChild(tip2);
          txt(tip2, "Тут будет перевод речи", { size: 10, fill: true });
          spacer(b, 8);
          btn(b, "Понятно", "alt");
        },
      },
      {
        id: "S5a",
        name: "Ждём речь",
        arrow: "первая фраза → S5b",
        spec: "Маршрут: /room/BT63\nПусто честно, без продажи.\nКуда: фраза → S5b; нет сети → S5d; крестик → S5e.\nСобытие: room_empty",
        fill: (b) => {
          const top = brand(b, "BT63");
          txt(top, "Ждём речь", { font: FONT_BD, size: 10, color: C.jade });
          chip(b, "пусто честно");
          txt(b, "Ждём речь докладчика", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Перевод появится со следующей фразой.", { size: 12, color: C.muted, fill: true });
        },
      },
      {
        id: "S5b",
        name: "Идёт перевод",
        arrow: "конец слота → S6 · крестик → S5e · о продукте → S7",
        spec: "Единственный обязательный экран сессии.\nКрестик сворачивает, не уводит на сайт.\nЗаявку на демо сюда не ставить.\nСобытие: first_translation_visible",
        fill: (b) => {
          const top = brand(b, "BT63");
          txt(top, "Идёт перевод", { font: FONT_BD, size: 10, color: C.jade });
          const lang = auto("HORIZONTAL", { primaryAxisAlignItems: "SPACE_BETWEEN", counterAxisAlignItems: "CENTER" });
          b.appendChild(lang);
          lang.layoutSizingHorizontal = "FILL";
          txt(lang, "English", { font: FONT_BD, size: 12 });
          txt(lang, "О продукте", { font: FONT_BD, size: 11, color: C.jade });
          pair(b, "Новые технологии помогают нам учиться иначе.", "New technologies help us learn differently.");
          pair(b, "Слайды тоже будут на вашем языке.", "Slides will also be in your language.");
          spacer(b, 8);
          const fab = auto("HORIZONTAL", { primaryAxisAlignItems: "CENTER", counterAxisAlignItems: "CENTER" });
          fab.resize(44, 44);
          fab.fills = paint(C.jade);
          fab.cornerRadius = 99;
          b.appendChild(fab);
          txt(fab, "Звук", { font: FONT_BD, size: 10, color: C.whiteAbs });
        },
      },
      {
        id: "S5c",
        name: "Озвучка",
        arrow: "стоп → S5b",
        spec: "Состояние S5, не отдельный маршрут.\nЗелёная кнопка — голос перевода, не микрофон зала.\nСобытие: voice_on / voice_off",
        fill: (b) => {
          const top = brand(b, "BT63");
          txt(top, "Идёт перевод", { font: FONT_BD, size: 10, color: C.jade });
          chip(b, "голос включён");
          pair(b, "Новые технологии помогают нам…", "New technologies help us…");
          spacer(b, 8);
          btn(b, "Стоп");
        },
      },
      {
        id: "S5d",
        name: "Нет сети",
        arrow: "повтор → S5b",
        spec: "Баннер на /room/:code.\nУже показанные фразы не стирать.\nСобытие: room_offline",
        fill: (b) => {
          const top = brand(b, "BT63");
          txt(top, "Нет сети", { font: FONT_BD, size: 10, color: { r: 0.7, g: 0.2, b: 0.2 } });
          pair(b, "Новые технологии помогают нам…", "New technologies help us…");
          txt(b, "Нет сети. Текст на экране не стираем.", { size: 11, color: C.muted, fill: true });
          btn(b, "Повторить", "alt");
        },
      },
      {
        id: "S5e",
        name: "Свернуть?",
        arrow: "остаться → S5b",
        spec: "Крестик во время доклада.\nНе редирект на сайт.\nСобытие: room_close_confirm",
        fill: (b) => {
          const top = brand(b, "BT63");
          txt(top, "Идёт перевод", { font: FONT_BD, size: 10, color: C.jade });
          pair(b, "Новые технологии…", "New technologies…");
          const sheet = auto("VERTICAL", { itemSpacing: 8, paddingLeft: 12, paddingRight: 12, paddingTop: 14, paddingBottom: 14 });
          sheet.fills = paint(C.paper);
          sheet.cornerRadius = 16;
          b.appendChild(sheet);
          sheet.layoutSizingHorizontal = "FILL";
          txt(sheet, "Доклад ещё идёт", { font: FONT_MD, size: 16, fill: true });
          txt(sheet, "Свернуть перевод? На сайт отсюда нельзя.", { size: 11, color: C.muted, fill: true });
          btn(sheet, "Остаться");
          btn(sheet, "Свернуть", "alt");
        },
      },
    ],
  },
  {
    num: "04",
    title: "После сессии",
    screens: [
      {
        id: "S6",
        name: "Сессия завершена",
        arrow: "оценка → S6.1 · сайт → S6.2",
        spec: "Сигнал конца слота, не таймер посреди доклада и не крестик.\nКуда: оценка / сайт / остаться.\nСобытие: session_end_shown",
        fill: (b) => {
          const top = brand(b, "BT63");
          txt(top, "Идёт перевод", { font: FONT_BD, size: 10, color: C.jade });
          pair(b, "Новые технологии…", "New technologies…");
          const sheet = auto("VERTICAL", { itemSpacing: 8, paddingLeft: 12, paddingRight: 12, paddingTop: 14, paddingBottom: 14 });
          sheet.fills = paint(C.paper);
          sheet.cornerRadius = 16;
          b.appendChild(sheet);
          sheet.layoutSizingHorizontal = "FILL";
          txt(sheet, "Сессия завершена", { font: FONT_MD, size: 16, fill: true });
          txt(sheet, "Если перевод был полезен, можно оставить оценку или открыть сайт.", { size: 11, color: C.muted, fill: true });
          btn(sheet, "Оцените перевод");
          btn(sheet, "Перейти на сайт", "alt");
          btn(sheet, "Остаться", "ghost");
        },
      },
      {
        id: "S6.1",
        name: "Оценка",
        arrow: "отправить → спасибо",
        spec: "Звёзды, комментарий необязателен, можно пропустить.\nСобытие: rating_submit",
        fill: (b) => {
          txt(b, "Поставьте оценку", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Как перевод помог понять доклад.", { size: 11, color: C.muted, fill: true });
          const stars = auto("HORIZONTAL", { itemSpacing: 6 });
          b.appendChild(stars);
          for (let i = 0; i < 5; i++) {
            const s = auto("HORIZONTAL", { primaryAxisAlignItems: "CENTER", counterAxisAlignItems: "CENTER" });
            s.resize(28, 28);
            s.fills = paint(C.white);
            s.cornerRadius = 6;
            stars.appendChild(s);
            txt(s, "★", { size: 14, color: C.gold });
          }
          field(b, "Комментарий", "необязательно");
          spacer(b, 8);
          btn(b, "Отправить");
          btn(b, "Пропустить", "ghost");
        },
      },
      {
        id: "S6.thanks",
        name: "Спасибо за отзыв",
        arrow: "сайт или к переводу",
        spec: "После успешной отправки.\nСобытие: rating_success",
        fill: (b) => {
          txt(b, "Спасибо за отзыв", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Можно вернуться к переводу или открыть сайт.", { size: 11, color: C.muted, fill: true });
          spacer(b, 12);
          btn(b, "На сайт");
          btn(b, "К переводу", "alt");
        },
      },
      {
        id: "S6.2",
        name: "Уход на сайт",
        arrow: "Назад в браузере → S5b",
        spec: "Предупреждение перед внешним URL.\nСобытие: site_exit",
        fill: (b) => {
          txt(b, "Вы переходите на сайт Билингво", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Чтобы вернуться к переводу, нажмите Назад в браузере.", { size: 11, color: C.muted, fill: true });
          spacer(b, 12);
          btn(b, "Продолжить");
          btn(b, "Остаться в переводе", "alt");
        },
      },
    ],
  },
  {
    num: "05",
    title: "О продукте",
    screens: [
      {
        id: "S7",
        name: "О продукте",
        arrow: "из перевода · к переводу без нового кода",
        spec: "Тихая ссылка с S5b, не оверлей на живом тексте.\nСобытие: about_from_room",
        fill: (b) => {
          chip(b, "не из зала");
          brand(b);
          txt(b, "Речь и слайды на вашем языке", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Для вузов и конференций. Не оверлей поверх живого текста.", { size: 11, color: C.muted, fill: true });
          spacer(b, 12);
          btn(b, "К переводу");
          btn(b, "Оставить заявку", "alt");
        },
      },
      {
        id: "S8",
        name: "Заявка на демо",
        arrow: "отправить → S8.ok",
        spec: "Только если человек сам открыл «О продукте». Не кнопка на живом переводе.\nСобытие: demo_submit",
        fill: (b) => {
          txt(b, "Заявка на демонстрацию", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          field(b, "Организация", "");
          field(b, "Почта", "");
          spacer(b, 12);
          btn(b, "Отправить");
          btn(b, "Отмена", "ghost");
        },
      },
      {
        id: "S8.ok",
        name: "Заявка ушла",
        arrow: "к переводу → S5b",
        spec: "Успешная отправка.\nСобытие: demo_success",
        fill: (b) => {
          chip(b, "успех");
          txt(b, "Заявка отправлена", { font: FONT_MD, size: 18, fill: true, lh: 22 });
          txt(b, "Вернёмся к вам. Можно снова открыть перевод.", { size: 11, color: C.muted, fill: true });
          spacer(b, 12);
          btn(b, "К переводу");
        },
      },
    ],
  },
];

async function build() {
  await figma.loadFontAsync(FONT);
  await figma.loadFontAsync(FONT_MD);
  await figma.loadFontAsync(FONT_SB);
  await figma.loadFontAsync(FONT_BD);

  const page = figma.createPage();
  page.name = "Карта экранов слушателя";
  await figma.setCurrentPageAsync(page);
  page.backgrounds = paint(C.board);

  const board = auto("VERTICAL", {
    name: "Билингво · карта экранов слушателя",
    itemSpacing: 28,
    paddingLeft: 40,
    paddingRight: 40,
    paddingTop: 32,
    paddingBottom: 48,
  });
  board.fills = paint(C.board);
  page.appendChild(board);

  await txt(board, "Билингво · карта экранов слушателя", { font: FONT_MD, size: 28, fill: true });
  await txt(board, "Как в референсе: этапы слева направо, ветки вниз, стрелка — что нажимает человек. Под каждым телефоном — зачем экран и куда уходит.", {
    size: 13,
    color: C.muted,
    fill: true,
    lh: 18,
  });

  const cols = auto("HORIZONTAL", { name: "Phases", itemSpacing: 0, counterAxisAlignItems: "MIN" });
  board.appendChild(cols);

  for (const phase of PHASES) {
    const col = auto("VERTICAL", {
      name: phase.num + " · " + phase.title,
      itemSpacing: 20,
      paddingLeft: 16,
      paddingRight: 16,
    });
    col.fills = [];
    col.strokes = paint(C.line);
    col.strokeWeight = 1;
    col.dashPattern = [4, 4];
    cols.appendChild(col);

    const head = auto("VERTICAL", { itemSpacing: 4 });
    col.appendChild(head);
    await txt(head, phase.num, { font: FONT_BD, size: 11, color: C.jade, fill: true });
    await txt(head, phase.title, { font: FONT_MD, size: 18, fill: true });

    for (const screen of phase.screens) {
      const block = auto("VERTICAL", { name: screen.id + " · " + screen.name, itemSpacing: 8 });
      col.appendChild(block);

      await txt(block, screen.id + " · " + screen.name, { font: FONT_BD, size: 12, fill: true });
      const ph = phone(screen.id, screen.fill);
      block.appendChild(ph);

      const arrow = auto("HORIZONTAL", { paddingTop: 2, paddingBottom: 2 });
      block.appendChild(arrow);
      await txt(arrow, "→  " + screen.arrow, { font: FONT_BD, size: 11, color: C.jade, fill: true });

      const spec = auto("VERTICAL", {
        name: "Spec " + screen.id,
        paddingLeft: 10,
        paddingRight: 10,
        paddingTop: 10,
        paddingBottom: 10,
        itemSpacing: 0,
      });
      spec.fills = paint(C.paper);
      spec.strokes = paint(C.line);
      spec.strokeWeight = 1;
      spec.cornerRadius = 10;
      spec.resize(PW, 10);
      spec.layoutSizingHorizontal = "FIXED";
      spec.primaryAxisSizingMode = "AUTO";
      block.appendChild(spec);
      await txt(spec, screen.spec, { size: 10, color: C.muted, fill: true, lh: 14 });
    }
  }

  figma.viewport.scrollAndZoomIntoView([board]);
  figma.closePlugin("Карта экранов слушателя нарисована");
}

build().catch((err) => {
  figma.closePlugin(String(err));
});
