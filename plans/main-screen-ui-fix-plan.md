# План: Жёсткое ревью и исправление UI экрана «Что купить»

## Контекст

Экран «Что купить» (`#screen-main` в [`index.html`](index.html:283)) имеет ряд критических отклонений от оригинального дизайн-кода Совкомбанка. Ниже — детальный разбор каждой проблемы и конкретные правки по файлам.

---

## Исправление 1: Строка поиска и кнопка ИИ

### Проблема
Кнопка ИИ — отдельный элемент `.ai-button` рядом с `.search-bar` внутри `.search-row`. Это огромный фиолетовый квадрат 42×42px с градиентом, тенью и пульсирующей анимацией. Он ломает ширину поиска.

### Решение

**HTML** ([`index.html`](index.html:313) — блок `.search-row`):
- Удалить обёртку `.search-row` с `display: flex; gap: 10px`
- Внутри `.search-bar` добавить кнопку ИИ как последний дочерний элемент (после `input`)
- Кнопка ИИ должна быть маленькой: прозрачный фон, только иконка ✨

```html
<!-- ДО -->
<div class="search-row">
    <div class="search-bar">
        <svg class="search-icon">...</svg>
        <input type="text" class="search-input" placeholder="..." readonly>
    </div>
    <button class="ai-button" id="ai-button">✨</button>
</div>

<!-- ПОСЛЕ -->
<div class="search-row">
    <div class="search-bar">
        <svg class="search-icon">...</svg>
        <input type="text" class="search-input" placeholder="..." readonly>
        <button class="ai-button" id="ai-button" title="ИИ-Ассистент">
            <span class="ai-sparkle">✨</span>
        </button>
    </div>
</div>
```

**CSS** ([`styles.css`](styles.css:624) — блок `.search-row` / `.ai-button`):
- `.search-row`: убрать `gap: 10px`, оставить только `padding: 0 16px 12px`
- `.search-bar`: добавить `position: relative` для позиционирования кнопки
- `.ai-button`: 
  - Полностью переписать: `width: 28px; height: 28px; border-radius: 50%; border: none; background: transparent;`
  - Убрать `box-shadow`, `gradient`, `animation: pulse-glow`
  - Позиционировать через `position: absolute; right: 10px; top: 50%; transform: translateY(-50%);`
  - Или проще: через flex внутри search-bar с `margin-left: auto; flex-shrink: 0`
- `.ai-sparkle`: `font-size: 16px; filter: none;`
- Удалить `@keyframes pulse-glow`

---

## Исправление 2: Табы (Подборки, Каталог, Избранное)

### Проблема
Слишком много пустого места, текст мелкий.

### Решение

**CSS** ([`styles.css`](styles.css:709) — блок `.tabs-row` / `.tab`):
- `.tab`: увеличить `font-size` с `14px` → `15px`
- `.tab`: увеличить `padding` с `8px 12px` → `10px 16px`
- `.tab.active`: оставить как есть (белый фон, тень, жирный текст)
- `.tabs-row`: добавить `justify-content: space-between` для равномерного распределения

---

## Исправление 3: Блок «Актуально» — Карточки

### Проблема
Текст выровнен неправильно, нет места под иллюстрацию.

### Решение

**HTML** ([`index.html`](index.html:340) — карточки внутри `.cards-scroll`):
- Переструктурировать карточку: добавить обёрку `.card-body` с `display: flex`
- Левая часть `.card-left` — текст (~60% ширины)
- Правая часть `.card-right` — эмодзи-заглушка (~40% ширины)

```html
<div class="card card-gradient">
    <div class="card-badge">Облигации</div>
    <div class="card-body">
        <div class="card-left">
            <div class="card-text">Совкомбанк Факторинг 2Р-06</div>
            <div class="card-yield">Доходность до <strong>13,86%</strong></div>
        </div>
        <div class="card-right">
            <span class="card-emoji">🧮</span>
        </div>
    </div>
</div>
```

Аналогично для карточек `card-blue` (эмодзи 📈) и `card-green` (эмодзи 🏦).

**CSS** ([`styles.css`](styles.css:765) — блок `.card`):
- `.card-body`: `display: flex; align-items: center;`
- `.card-left`: `flex: 0 0 60%;`
- `.card-right`: `flex: 0 0 40%; text-align: center;`
- `.card-emoji`: `font-size: 48px; opacity: 0.8;`
- `.card-badge`: сделать меньше — `padding: 2px 8px; font-size: 11px;`
- `.card-text`: `font-size: 17px; font-weight: 700;`
- Убрать `::after` псевдоэлемент у `.card` (заменён на эмодзи)

---

## Исправление 4: Блок «Обзор» — КРИТИЧЕСКОЕ изменение сетки

### Проблема
Блок «Обзор» — один вертикальный список на всю ширину. Цены выровнены по правому краю. Это в корне неверно.

### Решение

**HTML** ([`index.html`](index.html:357) — блок Обзор):
- Заменить одиночную `.overview-card` на горизонтальную карусель `.overview-carousel`
- Добавить вторую карточку «Топ продаж» (видна наполовину)
- Внутри каждой карточки: список активов БЕЗ цен справа
- Строка актива: круглая иконка слева → название + изменение цены справа от иконки (в колонке)

```html
<div class="section-header">
    <h2 class="section-title">Обзор</h2>
</div>
<div class="overview-carousel">
    <!-- Карточка 1: Топ покупок -->
    <div class="overview-card">
        <h3 class="overview-title">Топ покупок</h3>
        <div class="asset-list">
            <div class="asset-item">
                <div class="asset-logo"><img src="images/novatek.png" alt="Новатэк"></div>
                <div class="asset-info">
                    <span class="asset-name">Новатэк</span>
                    <span class="asset-change-inline negative">-13,8 ₽ -1,2%</span>
                </div>
            </div>
            <div class="asset-item">
                <div class="asset-logo"><img src="images/sovcombak_factoring.png" alt=""></div>
                <div class="asset-info">
                    <span class="asset-name">Совкомбанк Факторинг 28.04.27</span>
                    <span class="asset-change-inline positive">+0,4%</span>
                </div>
            </div>
            <div class="asset-item">
                <div class="asset-logo"><img src="images/kontrada_capital.png" alt=""></div>
                <div class="asset-info">
                    <span class="asset-name">Контрада Капитал — ВДО</span>
                    <span class="asset-change-inline positive">+0,8%</span>
                </div>
            </div>
        </div>
        <button class="see-all-btn">Смотреть все →</button>
    </div>
    <!-- Карточка 2: Топ продаж (видна наполовину) -->
    <div class="overview-card">
        <h3 class="overview-title">Топ продаж</h3>
        <div class="asset-list">
            <div class="asset-item">
                <div class="asset-logo"><img src="images/sber.png" alt="Сбербанк"></div>
                <div class="asset-info">
                    <span class="asset-name">Сбербанк</span>
                    <span class="asset-change-inline negative">-2,5 ₽ -0,8%</span>
                </div>
            </div>
            <div class="asset-item">
                <div class="asset-logo"><img src="images/lukoil.png" alt="Лукойл"></div>
                <div class="asset-info">
                    <span class="asset-name">Лукойл</span>
                    <span class="asset-change-inline positive">+45,0 ₽ +0,6%</span>
                </div>
            </div>
        </div>
        <button class="see-all-btn">Смотреть все →</button>
    </div>
</div>
```

**CSS** ([`styles.css`](styles.css:826) — блок Обзор):
- Создать `.overview-carousel`:
  ```css
  .overview-carousel {
      display: flex;
      gap: 12px;
      overflow-x: auto;
      scroll-snap-type: x mandatory;
      -webkit-overflow-scrolling: touch;
      padding: 0 0 8px 0;
  }
  ```
- `.overview-card`:
  ```css
  min-width: 280px;
  flex-shrink: 0;
  scroll-snap-align: start;
  /* остальные стили оставить */
  ```
- `.asset-item`: убрать `justify-content: space-between`, оставить только `align-items: center; gap: 10px;`
- Удалить `.asset-price`, `.price-value` из этого контекста
- Добавить `.asset-change-inline`:
  ```css
  .asset-change-inline { font-size: 13px; font-weight: 500; }
  .asset-change-inline.negative { color: #FF3B30; }
  .asset-change-inline.positive { color: #34C759; }
  ```
- `.see-all-btn`: выровнять по правому краю — `text-align: right;`

**JS** ([`app.js`](app.js:601)):
- Добавить `.overview-carousel` в `initDragScroll`:
  ```js
  document.querySelectorAll('.cards-scroll, .banners-scroll, .overview-carousel').forEach(initDragScroll);
  ```

---

## Исправление 5: Bottom Navigation

### Проблема
Нужно убедиться, что активная вкладка «Что купить» подсвечена синим.

### Анализ текущего кода
В [`index.html`](index.html:419) кнопка «Что купить» в `#bottom-nav-main` уже имеет класс `active` и SVG с `stroke="#007AFF"`. Функция [`updateBottomNav()`](app.js:160) корректно переключает цвета.

**Проблема**: при начальной загрузке активен экран «Портфель», и `updateBottomNav('portfolio')` вызывается корректно. При переключении на «Что купить» функция тоже отработает.

**Вердикт**: Bottom Nav работает корректно. Дополнительных изменений не требуется, только верификация.

---

## Сводка изменений по файлам

### [`index.html`](index.html)
1. Строки 313-324: Переструктурировать блок поиска — встроить кнопку ИИ внутрь `.search-bar`
2. Строки 340-355: Переструктурировать карточки «Актуально» — добавить `.card-body` с двумя колонками и эмодзи
3. Строки 357-405: Полностью переписать блок «Обзор» — карусель из двух карточек, новая структура строк активов

### [`styles.css`](styles.css)
1. Строки 624-706: Переписать стили поиска и кнопки ИИ
2. Строки 709-740: Скорректировать стили табов
3. Строки 765-824: Обновить стили карточек «Актуально»
4. Строки 826-939: Полностью переписать стили блока «Обзор» — карусель + новые строки активов

### [`app.js`](app.js)
1. Строка 601: Добавить `.overview-carousel` в `initDragScroll`

---

## Диаграмма структуры экрана «Что купить» (ПОСЛЕ исправлений)

```mermaid
graph TD
    A[screen-main] --> B[status-bar]
    A --> C[page-header: Что купить]
    A --> D[search-row]
    D --> D1[search-bar: инпут + кнопка ИИ внутри]
    A --> E[tabs-row: Подборки - Каталог - Избранное]
    A --> F[content-scroll]
    F --> G[Секция: Актуально]
    G --> G1[cards-scroll: горизонтальная карусель]
    G1 --> G1a[card-gradient: badge + text 60% + emoji 40%]
    G1 --> G1b[card-blue: аналогично]
    G1 --> G1c[card-green: аналогично]
    F --> H[Секция: Обзор]
    H --> H1[overview-carousel: горизонтальная карусель]
    H1 --> H1a[overview-card: Топ покупок]
    H1a --> H1a1[asset-item: logo + name + change-inline]
    H1a --> H1a2[see-all-btn]
    H1 --> H1b[overview-card: Топ продаж - частично видна]
    A --> I[bottom-nav: Что купить активно]
```
