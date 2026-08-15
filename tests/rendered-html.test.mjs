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
  assert.match(html, /<title>Билингво — спикер говорит, слушатели понимают<\/title>/i);
  assert.match(html, /Спикер говорит/);
  assert.match(html, /Слушатели понимают/);
  assert.match(html, /Для лекций, конференций и деловых мероприятий/);
  assert.match(html, /Демонстрация синхронного перевода/);
  assert.match(html, /Заказать звонок/);
  assert.match(html, /Речь, слайды, текст и голос работают вместе/);
  assert.match(html, /Слушатель сам собирает смысл из речи, терминов и слайдов/);
  assert.match(html, /Что понадобится от организации/);
  assert.match(html, /Получите пример комплекта для многоязычной сессии/);
  assert.match(html, /35%/);
  assert.match(html, /Государственный университет по землеустройству/);
  assert.match(html, /Сколько это стоит\?/);
  assert.match(html, /src="\/bilingvo-symbol\.png"/);
  assert.doesNotMatch(html, /Your site is taking shape|Building your site/);
  assert.doesNotMatch(html, /Nobody Misses a Word/);
  assert.doesNotMatch(html, /Чтобы зал понял эту лекцию/);
  assert.doesNotMatch(html, /ISO 27001/);
  assert.doesNotMatch(html, /150\+/);
  assert.doesNotMatch(html, /РУДН/);
  assert.doesNotMatch(html, /Получить личный демо/);
  assert.doesNotMatch(html, /полностью российские компоненты/i);
});

test("keeps themes, lecture feed and lead form in the client experience", async () => {
  const [page, css] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
  ]);

  assert.match(page, /useState<"living" \| "copper">/);
  assert.match(page, /setInterval\(/);
  assert.match(page, /className="translation-demo"/);
  assert.match(page, /className="demo-hit-area"/);
  assert.match(page, /className="demo-stream"/);
  assert.match(page, /className="wave active-wave"/);
  assert.match(page, /bundle-section/);
  assert.match(page, /audience-grid/);
  assert.match(page, /contrast-section/);
  assert.match(page, /language-context-section/);
  assert.match(page, /roleJobs/);
  assert.match(page, /readiness-section/);
  assert.match(page, /lead-magnet-section/);
  assert.match(page, /className="demo-modal-backdrop"/);
  assert.match(page, /Лекция или конференция/);
  assert.match(page, /name="organization"/);
  assert.match(page, /name="contact"/);
  assert.match(page, /name="scenario"/);
  assert.match(page, /name="languages"/);
  assert.match(page, /name="date"/);
  assert.match(page, /name="details"/);
  assert.match(page, /name="consent"/);
  assert.doesNotMatch(page, /role="button"/);
  assert.doesNotMatch(page, /setDemoFrame/);
  assert.doesNotMatch(page, /demo-hover-cta/);
  assert.doesNotMatch(page, /Площадка апробации/);
  assert.doesNotMatch(page, /Покажем на вашей площадке/);
  assert.doesNotMatch(page, /единый контур/);
  assert.match(css, /html\[data-theme="copper"\]/);
  assert.match(css, /\.active-wave span/);
  assert.match(css, /\.demo-modal-backdrop/);
  assert.match(css, /\.bundle-tabs/);
  assert.match(css, /\.audience-grid/);
  assert.match(css, /\.contrast-section/);
  assert.match(css, /\.language-context-section/);
  assert.match(css, /\.role-tabs/);
  assert.match(css, /\.readiness-section/);
  assert.match(css, /\.field-proof/);
  assert.match(css, /\.lead-magnet-section/);
  assert.match(css, /\.trust-bar/);
  assert.doesNotMatch(css, /\.interactive-demo:hover/);

  await access(new URL("../public/bilingvo-symbol.png", import.meta.url));
});
