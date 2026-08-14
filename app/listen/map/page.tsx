import type { ReactNode } from "react";
import "./map.css";

type Doc = {
  id: string;
  title: string;
  route: string;
  trigger: string;
  sees: string;
  does: string[];
  states: string[];
  event: string;
};

const docs: Record<string, Doc[]> = {
  "1. Попасть в перевод": [
    {
      id: "S1",
      title: "Камера / скан QR",
      route: "камера ОС → bilingvo.app/j/{code}",
      trigger: "Человек навёл камеру на QR на слайде, плакате или ноутбуке.",
      sees: "Видоискатель. Подсказка: код комнаты подставится сам, приложение ставить не нужно.",
      does: ["QR прочитан → S3a вход с кодом из ссылки", "Камера запрещена / QR не читается → S1b", "Ссылка без QR открыта в браузере → S2"],
      states: ["ожидание кадра", "QR в рамке", "ошибка камеры"],
      event: "first_hit source=qr",
    },
    {
      id: "S1b",
      title: "Камера недоступна",
      route: "/join",
      trigger: "Отказ в доступе к камере, блик, далеко, чужой QR.",
      sees: "Короткий текст и поле «код с экрана докладчика».",
      does: ["Ввёл BT63 → S3b", "Код неверный → S3c"],
      states: ["пустое поле", "ввод"],
      event: "join_fallback camera_denied",
    },
    {
      id: "S2",
      title: "Лендинг на конференции",
      route: "/l/:event",
      trigger: "Первый заход по ссылке или QR, который открыл лендинг. Потом возврат из попапа «Узнать больше» или Назад.",
      sees: "Короткий hero и кнопка «Открыть перевод» без скролла. Ниже — чуть информации о продукте. Формы нет. Если человек вернулся с перевода — кнопка «К переводу».",
      does: ["Первый заход: CTA → шаг 3 (вход), код из URL если был", "Возврат: К переводу → лента без нового кода", "QR из зала может сразу открыть шаг 3, минуя лендинг"],
      states: ["первый заход", "возврат с перевода"],
      event: "landing_view / landing_cta_to_join",
    },
  ],
  "2. Войти в комнату": [
    {
      id: "S3a",
      title: "Вход — уже есть в UniLecture",
      route: "uni-lecture.ru /join?code=DTKS",
      trigger: "QR на конференции открывает этот же экран с кодом. Не новый макет.",
      sees: "Логотип UniLecture. Заголовок «Открыть перевод» (вместо «Войти в комнату»). Код, имя, язык, кнопка, ссылка преподавателя.",
      does: ["Открыть перевод → живой экран перевода", "Языки ещё грузятся — не пускать вслепую", "Неверный код → ошибка под полем"],
      states: ["готово к входу", "загрузка языков"],
      event: "join_ok from=qr",
    },
    {
      id: "S3b",
      title: "Вход, код вручную",
      route: "/join",
      trigger: "Нет камеры или человек сам знает код.",
      sees: "Редактируемое поле кода, язык, имя необязательно.",
      does: ["Верный код → S4/S5", "Неверный → S3c, язык не сбрасывать"],
      states: ["пусто", "ввод", "отправка"],
      event: "join_submit from=manual",
    },
    {
      id: "S3c",
      title: "Неверный код",
      route: "/join",
      trigger: "join_fail.",
      sees: "Ошибка под полем: проверьте код на слайде, обычно 4 символа.",
      does: ["Исправить → снова S3b", "Назад к подсказке про QR"],
      states: ["ошибка"],
      event: "join_fail",
    },
    {
      id: "S3d",
      title: "Выбор языка, если его нет в QR",
      route: "/join?code=BT63",
      trigger: "В ссылке нет lang. Не отдельный обязательный шаг, если язык уже в QR.",
      sees: "Список языков комнаты. Один экран, не три копии всего флоу.",
      does: ["Выбрал язык → S4 / S5", "Назад → S3a / S3b"],
      states: ["список", "язык комнаты ещё грузится"],
      event: "lang_selected",
    },
  ],
  "3. Слушать перевод": [
    {
      id: "S4",
      title: "Подсказки первого входа",
      route: "/room/BT63 + overlay",
      trigger: "Первый заход в эту комнату на этом устройстве.",
      sees: "Экран перевода затемнён двумя подсказками: где карточки речи/перевода и что делает зелёная кнопка. Кнопка «Понятно».",
      does: ["Понятно → S5a или S5b", "Больше не показывать в этой сессии"],
      states: ["оверлей"],
      event: "onboarding_shown / onboarding_done",
    },
    {
      id: "S5a",
      title: "Ждём речь",
      route: "/room/BT63",
      trigger: "Комната открыта, поток ещё пустой.",
      sees: "Статус «Ждём речь». Текст: перевод появится со следующей фразой. Без продажи.",
      does: ["Пришла фраза → S5b", "Нет сети → S5d", "Крестик → S5e"],
      states: ["пусто честно"],
      event: "room_empty",
    },
    {
      id: "S5b",
      title: "Идёт перевод",
      route: "/room/BT63",
      trigger: "Первая отрисованная фраза на клиенте.",
      sees: "Лента карточек: исходная речь серым, перевод чёрным жирным, время HH:MM:SS справа сверху. Справа снизу зелёный круг без иконки. «О продукте» — тихая ссылка. Крестик сворачивает.",
      does: [
        "Читать дальше, автоскролл",
        "Спокойная зелёная кнопка → S5f отметить ошибку",
        "Когда кнопка дрожит → S5h, тап → S5i попап",
        "Крестик во время доклада → S5e",
        "Конец слота (сигнал организатора) → S6",
        "О продукте → S7",
      ],
      states: ["поток", "автоскролл", "пауза автоскролла", "кнопка спокойная", "кнопка дрожит"],
      event: "first_translation_visible, translation_heartbeat",
    },
    {
      id: "S5f",
      title: "Отметить ошибку в тексте",
      route: "режим на /room/BT63",
      trigger: "Тап по спокойной зелёной кнопке. Смысл кнопки: «Помогите нам стать лучше».",
      sees: "Тот же поток. Шапка: нажмите слова перевода, в которых ошибка. Слова перевода становятся кнопками. Исходная речь не выбирается. Внизу «Сохранить» и «Отмена». Зелёный круг скрыт.",
      does: ["Выбрал слова → Сохранить → тост «Спасибо» → S5b", "Отмена → S5b без отправки", "Пустой выбор: Сохранить неактивно"],
      states: ["ничего не выбрано", "слова выделены", "отправка", "спасибо"],
      event: "translation_error_report",
    },
    {
      id: "S5h",
      title: "Кнопка дрожит",
      route: "состояние FAB на /room/BT63",
      trigger: "Через N минут живого перевода или по сигналу. Не сразу при входе. Текст не перекрывается.",
      sees: "Тот же поток. Зелёный круг двигается или дрожит. Перевод можно читать.",
      does: ["Тап → S5i попап", "Игнор: дрожь останавливается, кнопка снова спокойная (ошибки)", "Пока дрожит, это вход в попап, не в выбор слов"],
      states: ["дрожь", "движение"],
      event: "fab_nudge_shown",
    },
    {
      id: "S5i",
      title: "Попап с дрожащей кнопки",
      route: "модалка поверх /room/BT63",
      trigger: "Тап по дрожащей зелёной кнопке. Не тап по спокойной кнопке ошибок.",
      sees: "Понравился перевод? Запросить демо / Узнать больше о продукте / Продолжить перевод. Лента перевода под затемнением.",
      does: ["Демо → форма / сайт", "Узнать больше → S7 / S2", "Продолжить → S5b, кнопка снова спокойная"],
      states: ["default", "закрыли"],
      event: "aha_popup_shown",
    },
    {
      id: "S5d",
      title: "Нет сети",
      route: "баннер на /room/:code",
      trigger: "Обрыв во время сессии.",
      sees: "Баннер «Нет сети». Уже показанные фразы не стирать. Кнопка «Повторить».",
      does: ["Сеть вернулась → S5b", "Повторить"],
      states: ["офлайн"],
      event: "room_offline",
    },
    {
      id: "S5e",
      title: "Свернуть перевод?",
      route: "модалка поверх /room/:code",
      trigger: "Крестик, пока доклад ещё идёт.",
      sees: "«Доклад ещё идёт. Свернуть перевод?» Не редирект на сайт.",
      does: ["Остаться → S5b", "Свернуть → фон / можно вернуться по вкладке"],
      states: ["подтверждение"],
      event: "room_close_confirm",
    },
  ],
  "4. После сессии": [
    {
      id: "S6",
      title: "Сессия завершена",
      route: "модалка поверх /room/:code",
      trigger: "Сигнал конца слота или организатора. Не таймер посреди доклада.",
      sees: "Оцените перевод / Перейти на сайт / Остаться в переводе.",
      does: ["Оценка → S6.1", "Сайт → S6.2", "Остаться → S5b"],
      states: ["default", "уже закрывали в этой сессии — не показывать снова, кроме явного тапа"],
      event: "session_end_shown",
    },
    {
      id: "S6.1",
      title: "Оценка",
      route: "шаг модалки",
      trigger: "Кнопка «Оцените перевод».",
      sees: "Звёзды, комментарий необязателен, Отправить, Пропустить.",
      does: ["Отправить → S6.thanks", "Пропустить → S6"],
      states: ["нет звёзд", "выбраны звёзды", "ошибка сети"],
      event: "rating_submit",
    },
    {
      id: "S6.thanks",
      title: "Спасибо за отзыв",
      route: "шаг модалки",
      trigger: "Успешная отправка.",
      sees: "Подтверждение. К переводу / На сайт.",
      does: ["Сайт → S6.2", "К переводу → S5b"],
      states: ["успех"],
      event: "rating_success",
    },
    {
      id: "S6.2",
      title: "Уход на сайт Билингво",
      route: "предупреждение + внешний URL",
      trigger: "Кнопка сайта с S6 или после отзыва.",
      sees: "Вы переходите на сайт. Назад в браузере вернёт к переводу.",
      does: ["Продолжить → внешний сайт", "Остаться → S5b"],
      states: ["предупреждение"],
      event: "site_exit",
    },
  ],
  "5. О продукте": [
    {
      id: "S7",
      title: "О продукте из перевода",
      route: "/l/:event?from=room",
      trigger: "Тихая ссылка «О продукте» на экране перевода. Не оверлей поверх живого текста.",
      sees: "Тот же лендинг, что S2. Кнопка «К переводу» возвращает в комнату без повторного ввода кода.",
      does: ["К переводу → S5b", "Оставить заявку → S8", "Перейти к переводу с холодного захода → S3"],
      states: ["из комнаты", "холодный заход"],
      event: "about_from_room",
    },
    {
      id: "S8",
      title: "Заявка на демонстрацию",
      route: "/l/:event#demo",
      trigger: "Человек сам открыл «О продукте» и нажал заявку. Не кнопка на живом переводе.",
      sees: "Имя, организация, почта или телефон, роль (слушатель / организатор). Отправить / Отмена.",
      does: ["Отправить → S8.ok", "Отмена → S7", "Ошибка сети — оставить введённое"],
      states: ["пусто", "заполнено", "отправка", "ошибка"],
      event: "demo_submit",
    },
    {
      id: "S8.ok",
      title: "Заявка отправлена",
      route: "подтверждение на /l/:event",
      trigger: "Успешная отправка.",
      sees: "Спасибо. К переводу, если человек пришёл из комнаты.",
      does: ["К переводу → S5b", "Остаться на сайте"],
      states: ["успех"],
      event: "demo_success",
    },
  ],
};

export default function FlowMapPage() {
  return (
    <div className="map-page">
      <header className="map-bar">
        <h1>Конференция: живые экраны + лендинг, кнопки и попапы</h1>
        <nav>
          <a href="/listen">Кликать по телефону</a>
          <a href="/">Лендинг сайта</a>
        </nav>
      </header>
      <p className="map-intro">
        Это доработка UniLecture под конференцию. База: вход и перевод. Добавить: лендинг (сначала быстро на шаг 3, потом можно вернуться почитать), выбор слов, дрожь круга, попап.
      </p>

      <div className="map-board">
        <div className="map-phases">
          <section className="phase">
            <div className="phase-head"><b>01</b><span>Попасть в перевод</span></div>
            <Mini title="S1 · Скан QR" arrow="QR прочитан → вход S3a">
              <div className="mini-scan mini-body" style={{ height: "100%", padding: 0 }}>
                <div className="vf" />
                <p style={{ padding: 10, color: "#b2cdca" }}>Наведите камеру. Код подставится сам.</p>
                <div className="cta" style={{ margin: "0 10px" }}>QR прочитан</div>
              </div>
            </Mini>
            <Mini title="S1b · Нет камеры" arrow="ввести код → S3b">
              <span className="chip">ошибка входа</span>
              <h3>Камера недоступна</h3>
              <p>Введите код с экрана докладчика.</p>
              <div className="field">BT63</div>
              <div className="cta">Открыть перевод</div>
            </Mini>
            <Mini title="S2 · Лендинг · добавить" arrow="сразу → вход · потом можно вернуться">
              <span className="chip">быстрый проход</span>
              <h3>Речь и слайды на вашем языке</h3>
              <p>Чуть информации. Кнопка видна сразу.</p>
              <div className="cta">Открыть перевод →</div>
            </Mini>
          </section>

          <section className="phase">
            <div className="phase-head"><b>02</b><span>Войти в комнату</span></div>
            <Mini title="S3 · Вход · уже есть" arrow="Открыть перевод → лента">
              <span className="chip">живой экран</span>
              <h3>Открыть перевод</h3>
              <div className="field">DTKS</div>
              <div className="field">Иван</div>
              <div className="field">Загрузка языков...</div>
              <div className="cta">Открыть перевод →</div>
            </Mini>
            <Mini title="S3b · Код вручную" arrow="успех → S4 / S5">
              <h3>Введите код комнаты</h3>
              <div className="field">Код комнаты</div>
              <div className="field">Язык</div>
              <div className="cta">Открыть перевод</div>
            </Mini>
            <Mini title="S3c · Неверный код" arrow="исправить → S3b">
              <span className="chip">ошибка</span>
              <h3>Неверный код</h3>
              <p>Проверьте код на слайде. Обычно четыре символа.</p>
              <div className="field">BT6</div>
              <div className="cta">Исправить</div>
            </Mini>
            <Mini title="S3d · Язык не в QR" arrow="выбрал язык → S4 / S5">
              <span className="chip">если нет lang</span>
              <h3>На каком языке читать</h3>
              <div className="field">English</div>
              <div className="field">中文</div>
              <div className="field">Русский</div>
            </Mini>
          </section>

          <section className="phase">
            <div className="phase-head"><b>03</b><span>Слушать перевод</span></div>
            <Mini title="S4 · Подсказки" arrow="Понятно → S5a / S5b">
              <span className="chip">первый заход</span>
              <p>Тут карточки речи и перевода</p>
              <p>Зелёная кнопка — ошибка в тексте, позже попап</p>
              <div className="cta alt">Понятно</div>
            </Mini>
            <Mini title="S5a · Ждём речь" arrow="первая фраза → S5b">
              <span className="chip">пусто честно</span>
              <h3>Ждём речь докладчика</h3>
              <p>Перевод появится со следующей фразой.</p>
            </Mini>
            <Mini title="S5b · Перевод · уже есть" arrow="зелёный круг уже на экране · доработать поведение">
              <span className="chip">ценность</span>
              <div className="room-card"><small>13:30:11</small><p>Агрометеорология</p><b>Agrometeorology</b></div>
              <div className="room-card"><small>13:30:39</small><p>Заморозок считается…</p><b>Frost is considered…</b></div>
              <span className="mini-fab" />
            </Mini>
            <Mini title="S5f · Выбор слов · добавить" arrow="Сохранить → тост → снова лента">
              <span className="chip">спокойная кнопка</span>
              <p>Нажмите слова, в которых ошибка</p>
              <div className="room-card"><b>Frost is <u>considered</u> particularly…</b></div>
              <div className="cta">Сохранить (1)</div>
            </Mini>
            <Mini title="S5h · Кнопка дрожит · добавить" arrow="тап → попап">
              <span className="chip">зовёт, текст не закрыт</span>
              <div className="room-card"><b>Frost is considered…</b></div>
              <span className="mini-fab shake" />
            </Mini>
            <Mini title="S5i · Попап · добавить" arrow="демо / о продукте / продолжить">
              <h3>Понравился перевод?</h3>
              <p>Заявка или коротко о продукте. Перевод под окном.</p>
              <div className="cta">Запросить демо</div>
              <div className="cta alt">Узнать больше</div>
              <div className="cta alt">Продолжить перевод</div>
            </Mini>
            <Mini title="S5d · Нет сети" arrow="повтор → S5b">
              <span className="chip">сбой</span>
              <h3>Нет сети</h3>
              <p>Текст на экране не стираем.</p>
              <div className="cta alt">Повторить</div>
            </Mini>
            <Mini title="S5e · Свернуть?" arrow="остаться → S5b">
              <h3>Доклад ещё идёт</h3>
              <p>Свернуть перевод? На сайт отсюда нельзя.</p>
              <div className="cta">Остаться</div>
              <div className="cta alt">Свернуть</div>
            </Mini>
          </section>

          <section className="phase">
            <div className="phase-head"><b>04</b><span>После сессии</span></div>
            <Mini title="S6 · Сессия завершена" arrow="оценка → S6.1 · сайт → S6.2">
              <h3>Сессия завершена</h3>
              <div className="cta">Оцените перевод</div>
              <div className="cta alt">Перейти на сайт</div>
              <div className="cta alt">Остаться</div>
            </Mini>
            <Mini title="S6.1 · Оценка" arrow="отправить → спасибо">
              <h3>Поставьте оценку</h3>
              <p>★★★★★</p>
              <div className="field">Комментарий</div>
              <div className="cta">Отправить</div>
            </Mini>
            <Mini title="S6.thanks · Спасибо" arrow="сайт или к переводу">
              <h3>Спасибо за отзыв</h3>
              <div className="cta">На сайт</div>
              <div className="cta alt">К переводу</div>
            </Mini>
            <Mini title="S6.2 · Уход на сайт" arrow="Назад в браузере → S5b">
              <h3>Вы переходите на сайт Билингво</h3>
              <p>Чтобы вернуться, нажмите Назад.</p>
              <div className="cta">Продолжить</div>
            </Mini>
          </section>

          <section className="phase">
            <div className="phase-head"><b>05</b><span>О продукте</span></div>
            <Mini title="S7 · О продукте" arrow="из перевода · к переводу без нового кода">
              <span className="chip">не из зала</span>
              <h3>Речь и слайды на вашем языке</h3>
              <p>Для вузов и конференций. Не оверлей поверх живого текста.</p>
              <div className="cta">К переводу</div>
              <div className="cta alt">Оставить заявку</div>
            </Mini>
            <Mini title="S8 · Заявка на демо" arrow="отправить → S8.ok">
              <h3>Заявка на демонстрацию</h3>
              <div className="field">Организация</div>
              <div className="field">Почта</div>
              <div className="cta">Отправить</div>
            </Mini>
            <Mini title="S8.ok · Заявка ушла" arrow="к переводу → S5b">
              <span className="chip">успех</span>
              <h3>Заявка отправлена</h3>
              <p>Вернёмся к вам. Можно снова открыть перевод.</p>
              <div className="cta">К переводу</div>
            </Mini>
          </section>
        </div>
      </div>

      <section className="map-docs">
        {Object.entries(docs).map(([phase, items]) => (
          <div key={phase}>
            <h2>{phase}</h2>
            <div className="doc-grid">
              {items.map((item) => (
                <article className="doc" key={item.id}>
                  <div className="k">{item.id} · {item.route}</div>
                  <h3>{item.title}</h3>
                  <p><b>Когда открывается.</b> {item.trigger}</p>
                  <p><b>Что на экране.</b> {item.sees}</p>
                  <p><b>Куда уходит.</b></p>
                  <ul>{item.does.map((row) => <li key={row}>{row}</li>)}</ul>
                  <p><b>Состояния.</b> {item.states.join("; ")}</p>
                  <p><b>Событие.</b> {item.event}</p>
                </article>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function Mini({ title, arrow, children }: { title: string; arrow: string; children: ReactNode }) {
  return (
    <div className="screen-block">
      <p className="screen-name">{title}</p>
      <div className="mini">
        <div className="mini-bar"><span>9:41</span><span>LTE</span></div>
        <div className="mini-body">{children}</div>
      </div>
      <p className="arrow">{arrow}</p>
    </div>
  );
}
