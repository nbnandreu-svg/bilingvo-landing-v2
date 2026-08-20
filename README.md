# Билингво V2

Превью для показа: <https://nbnandreu-svg.github.io/bilingvo-landing-v2/>

Репозиторий: <https://github.com/nbnandreu-svg/bilingvo-landing-v2>

Отдельная экспериментальная версия лендинга Билингво. Она создана 14 августа 2026 года из рабочей копии сайта, чтобы сравнивать новую структуру с опубликованной версией без риска ее перезаписать.

## Где находятся версии

- Сохраненная исходная версия: `C:\Users\Admin\Documents\су\bilingvo-landing`
- Новая версия: `C:\Users\Admin\Documents\су\bilingvo-landing-v2`
- Опубликованная исходная версия: <https://bilingvo-apc.nbnandreu.chatgpt.site>
- Превью V2 на GitHub Pages: <https://nbnandreu-svg.github.io/bilingvo-landing-v2/>

Новая версия не публиковалась. Активный файл `.openai/hosting.json` в ней отсутствует. Старый конфиг сохранен только как `.openai/hosting.v1-reference.json`.

## Материалы и границы утверждений

- Основной источник: `C:\Users\Admin\Downloads\Telegram Desktop\UniLecture_АПЦ.pdf`
- Дополнительный источник только по синхронному переводу: `C:\Users\Admin\Downloads\Telegram Desktop\Каталог ИТ решений для ЕЭК.pdf`
- Продуктовый бриф: `C:\Users\Admin\Documents\Claude\Projects\Боты-сервисы (идеи)\База знаний\База знаний\Project\Синхронный перевод\Интервью\2026-07-28 — Продуктовый бриф UniLecture.md`
- Исследование Б1 и АСИ сохранено в `research/sources/`.

На странице число языков и задержка помечены как возможности из технических материалов. Проверенными результатами апробаций считаются четыре учебные сессии, два вуза и шесть языков. Формулировка «полностью российские компоненты» не используется, поскольку в продуктовом брифе для нее нет достаточных доказательств.

## Локальный запуск

```bash
npm install
npm run dev
npm run build
```

Локальный адрес V2: <http://127.0.0.1:3002>. Порт `3002` выбран специально, чтобы не занимать порты `3000–3001`, на которых работает исходная версия и ее локальный прокси.

## Заявки

Форма сначала отправляет JSON на `/api/lead`. Если задан `LEADS_WEBHOOK`, заявка уходит туда и посетитель видит экран успеха. Если вебхука нет, открывается письмо на `sales@agropromcifra.ru`.

Контакты на странице: `sales@agropromcifra.ru`, `+7 (495) 260-14-16`. Политика ПДн — с сайта Агропромцифры.

Чек-лист и образец речи лежат в `public/materials/`.

---

## Техническая основа

A clean full-stack starter running on
[vinext](https://github.com/cloudflare/vinext), with optional Cloudflare D1 and
Drizzle support.

## Prerequisites

- Node.js `>=22.13.0`

## Quick Start

```bash
npm install
npm run dev
npm run build
```

This starter does not use `wrangler.jsonc`.

## Included Shape

- edit site code under `app/`
- `.openai/hosting.json` declares optional Sites D1 and R2 bindings
- `vite.config.ts` simulates declared bindings for local development
- `db/schema.ts` starts intentionally empty
- `examples/d1/` contains an optional D1 example surface
- `drizzle.config.ts` supports local migration generation when needed

## Workspace Auth Headers

OpenAI workspace sites can read the current user's email from
`oai-authenticated-user-email`.

SIWC-authenticated workspace sites may also receive
`oai-authenticated-user-full-name` when the user's SIWC profile has a non-empty
`name` claim. The full-name value is percent-encoded UTF-8 and is accompanied by
`oai-authenticated-user-full-name-encoding: percent-encoded-utf-8`.

Treat the full name as optional and fall back to email when it is absent:

```tsx
import { headers } from "next/headers";

export default async function Home() {
  const requestHeaders = await headers();
  const email = requestHeaders.get("oai-authenticated-user-email");
  const encodedFullName = requestHeaders.get("oai-authenticated-user-full-name");
  const fullName =
    encodedFullName &&
    requestHeaders.get("oai-authenticated-user-full-name-encoding") ===
      "percent-encoded-utf-8"
      ? decodeURIComponent(encodedFullName)
      : null;

  const displayName = fullName ?? email;
  // ...
}
```

## Optional Dispatch-Owned ChatGPT Sign-In

Import the ready-to-use helpers from `app/chatgpt-auth.ts` when the site needs
optional or required ChatGPT sign-in:

- Use `getChatGPTUser()` for optional signed-in UI.
- Use `requireChatGPTUser(returnTo)` for server-rendered pages that should send
  anonymous visitors through Sign in with ChatGPT.
- Use `chatGPTSignInPath(returnTo)` and `chatGPTSignOutPath(returnTo)` for
  browser links or actions.
- Pass a same-origin relative `returnTo` path for the destination after sign-in
  or sign-out. The helper validates and safely encodes it.
- Mark protected pages with `export const dynamic = "force-dynamic"` because
  they depend on per-request identity headers.

Dispatch owns `/signin-with-chatgpt`, `/signout-with-chatgpt`, `/callback`, the
OAuth cookies, and identity header injection. Do not implement app routes for
those reserved paths. Routes that do not import and call the helper remain
anonymous-compatible.

SIWC establishes identity only; it does not prove workspace membership. Use the
Sites hosting platform's access policy controls for workspace-wide restrictions,
or enforce explicit server-side membership or allowlist checks.

Use SIWC for account pages, user-specific dashboards, saved records, and write
actions tied to the current ChatGPT user. Leave public content anonymous.

## Useful Commands

- `npm run dev`: start local development
- `npm run build`: verify the vinext build output
- `npm test`: build the starter and verify its rendered loading skeleton
- `npm run db:generate`: generate Drizzle migrations after schema changes

## Learn More

- [vinext Documentation](https://github.com/cloudflare/vinext)
- [Drizzle D1 Guide](https://orm.drizzle.team/docs/get-started/d1-new)
