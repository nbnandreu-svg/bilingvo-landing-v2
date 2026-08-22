import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the Bilingvo landing page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Билингво — спикер говорит, зал понимает речь и материалы<\/title>/i);
  assert.match(html, /Спикер говорит/);
  assert.match(html, /Каждый участник слышит выступление/);
  assert.match(html, /Для лекции, конференции и делового мероприятия/);
  assert.match(html, /Демонстрация синхронного перевода/);
  assert.match(html, /Показать демо/);
  assert.match(html, /Речь, материалы, текст и голос работают/);
  assert.match(html, /Один зал · несколько языков · любой экран/);
  assert.match(html, /Перевод продолжается/);
  assert.match(html, /Français/);
  assert.match(html, /العربية/);
  assert.match(html, /Фраза в телефоне, материалы на экране/);
  assert.match(html, /Что нужно от вас/);
  assert.match(html, /35%/);
  assert.match(html, /Государственный университет по землеустройству/);
  assert.match(html, /Отзывы и фрагменты использования/);
  assert.match(html, /Билингво/);
  assert.match(html, /Жилаль Абдерразек/);
  assert.match(html, /Краткое изложение видеоотзыва/);
  assert.match(html, /Смотреть выбранный отзыв/);
  assert.match(html, /Сколько это стоит\?/);
  assert.match(html, /100\+/);
  assert.match(html, /в реестре отечественного ПО/);
  assert.match(html, /Синхронный перевод/);
  assert.match(html, /Перевод идёт/);
  assert.match(html, /Что внутри/);
  assert.doesNotMatch(html, /ИИ-синхрон/);
  assert.doesNotMatch(html, /речь и материалы вместе/i);
  assert.match(html, /sales@agropromcifra\.ru/);
  assert.match(html, /\+7 \(495\) 260-14-16/);
  assert.match(html, /src="\/bilingvo-symbol\.png"/);
  assert.doesNotMatch(html, /Показать на лекции/);
  assert.doesNotMatch(html, /one-pager/);
  assert.doesNotMatch(html, /Ответим в рабочий день/);
  assert.doesNotMatch(html, /не счёт и не договор/);
  assert.doesNotMatch(html, /Your site is taking shape|Building your site/);
  assert.doesNotMatch(html, /Nobody Misses a Word/);
  assert.doesNotMatch(html, /Чтобы зал понял эту лекцию/);
  assert.doesNotMatch(html, /ISO 27001/);
  assert.doesNotMatch(html, /150\+/);
  assert.doesNotMatch(html, /РУДН/);
  assert.doesNotMatch(html, /Получить личный демо/);
  assert.doesNotMatch(html, /полностью российские компоненты/i);
  assert.doesNotMatch(html, /Тёплый акцент/);
  assert.doesNotMatch(html, /\+7 \(495\) 120-39-55/);
});

test("keeps lecture feed, roles and lead form in the client experience", async () => {
  const [page, css, layout, listen] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/listen/page.tsx", import.meta.url), "utf8"),
  ]);

  assert.match(page, /className="translation-demo"/);
  assert.match(page, /className="demo-stream"/);
  assert.match(page, /bundle-section/);
  assert.match(page, /bundle-grid/);
  assert.match(page, /audience-grid/);
  assert.match(page, /compare-section/);
  assert.match(page, /language-context-section/);
  assert.match(page, /multidevice-section/);
  assert.match(page, /stories-section/);
  assert.match(page, /stories-logo-stage/);
  assert.match(page, /story-testimonial-slider/);
  assert.match(page, /story-bubble-left-shape/);
  assert.match(page, /story-mock-photo/);
  assert.match(page, /mock-conference-grid\.webp/);
  assert.match(page, /if \(ASSET\)/);
  assert.match(layout, /assetBase.*NEXT_PUBLIC_BASE_PATH/);
  assert.match(layout, /`\$\{assetBase\}\/favicon\.svg`/);
  assert.match(listen, /`\$\{ASSET\}\/favicon\.svg`/);
  assert.match(page, /story-video-backdrop/);
  assert.match(page, /testimonial-jilal-abderrazek\.mp4/);
  assert.match(page, /testimonial-conference-participant\.mp4/);
  assert.match(page, /Имя в ролике не названо/);
  assert.doesNotMatch(page, /Анна Смирнова|Global Tech Forum|TechVision|Nexus Global/);
  assert.match(page, /audio\/demo/);
  assert.match(page, /readiness-section/);
  assert.match(page, /className="demo-modal-backdrop"/);
  assert.match(page, /fetch\("\/api\/lead"/);
  assert.match(page, /Лекция или конференция/);
  assert.match(page, /name="organization"/);
  assert.match(page, /name="contact"/);
  assert.match(page, /name="scenario"/);
  assert.match(page, /name="languages"/);
  assert.match(page, /name="date"/);
  assert.match(page, /name="details"/);
  assert.match(page, /name="consent"/);
  assert.match(page, /sales@agropromcifra\.ru/);
  assert.match(page, /\/materials\/bilingvo-checklist\.html/);
  assert.doesNotMatch(page, /role="button"/);
  assert.doesNotMatch(page, /setDemoFrame/);
  assert.doesNotMatch(page, /demo-hover-cta/);
  assert.doesNotMatch(page, /demo-hit-area/);
  assert.doesNotMatch(page, /theme-toggle/);
  assert.doesNotMatch(page, /Площадка апробации/);
  assert.doesNotMatch(page, /Покажем на вашей площадке/);
  assert.doesNotMatch(page, /единый контур/);
  assert.doesNotMatch(page, /setInterval\(/);
  assert.doesNotMatch(page, /one-pager/);
  assert.doesNotMatch(page, /Показать на лекции/);
  assert.doesNotMatch(page, /ИИ-синхрон/);
  assert.match(css, /\.demo-modal-backdrop/);
  assert.match(css, /\.bundle-grid/);
  assert.match(css, /\.audience-grid/);
  assert.match(css, /\.compare-section/);
  assert.match(css, /\.language-context-section/);
  assert.match(css, /\.multidevice-section/);
  assert.match(css, /\.stories-section/);
  assert.match(css, /\.stories-logo-stage/);
  assert.match(css, /\.story-testimonial-slider/);
  assert.match(css, /clip-path: url\(#story-bubble-left-shape\)/);
  assert.match(css, /\.story-mock-ui/);
  assert.match(css, /\.story-video-backdrop/);
  assert.match(css, /\.readiness-section/);
  assert.match(css, /\.field-proof/);
  assert.match(css, /\.trust-bar/);
  assert.match(css, /\.lead-success/);
  assert.match(css, /Source Serif 4/);
  assert.match(css, /Manrope/);
  assert.doesNotMatch(css, /family=Inter/);
  assert.doesNotMatch(css, /\.interactive-demo:hover/);
  assert.match(layout, /openGraph/);
  assert.match(layout, /\/og\.png/);
  assert.match(layout, /\/favicon\.svg/);

  await access(new URL("../public/bilingvo-symbol.png", import.meta.url));
  await access(new URL("../public/favicon.svg", import.meta.url));
  await access(new URL("../public/og.png", import.meta.url));
  await access(new URL("../public/materials/bilingvo-checklist.html", import.meta.url));
  await access(new URL("../public/materials/bilingvo-sample-ru-zh.txt", import.meta.url));
  for (const language of ["en", "fr", "ar", "zh"]) {
    for (const clock of ["1020", "1021", "1022"]) {
      await access(new URL(`../public/audio/demo/${language}-${clock}.mp3`, import.meta.url));
    }
  }
  for (const asset of [
    "testimonial-jilal-abderrazek.mp4",
    "testimonial-conference-participant.mp4",
    "usage-phone-light.mp4",
    "usage-phone-auditorium.mp4",
    "poster-jilal-abderrazek.webp",
    "poster-conference-participant.webp",
    "poster-phone-light.webp",
    "poster-phone-auditorium.webp",
    "usage-tablet.webp",
    "illustration-language-signal.webp",
    "mock-conference-grid.webp",
    "mock-ui-grid.webp",
  ]) {
    await access(new URL(`../public/media/stories/${asset}`, import.meta.url));
  }
});
