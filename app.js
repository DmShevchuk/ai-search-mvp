/* ============================================================
   Инвестиции — Прототип мобильного приложения
   JavaScript: навигация, чат с ИИ, NLP, Rich UI, Покупка
   ============================================================ */

// === DOM-элементы ===
const screenPortfolio = document.getElementById('screen-portfolio');
const screenMain = document.getElementById('screen-main');
const screenChat = document.getElementById('screen-chat');
const screenBuy = document.getElementById('screen-buy');
const aiButton = document.getElementById('ai-button');
const backButton = document.getElementById('back-button');
const buyBackButton = document.getElementById('buy-back-button');
const chatBody = document.getElementById('chat-body');
const chatInput = document.getElementById('chat-input');
const sendButton = document.getElementById('send-button');
const typingIndicator = document.getElementById('typing-indicator');
const buyAssetName = document.getElementById('buy-asset-name');
const buyAssetPriceLabel = document.getElementById('buy-asset-price-label');
const buyAssetIcon = document.getElementById('buy-asset-icon');
const buyLastPrice = document.getElementById('buy-last-price');
const buyAmountInput = document.getElementById('buy-amount-input');
const buySubmitBtn = document.getElementById('buy-submit-btn');
const buySuccessOverlay = document.getElementById('buy-success-overlay');
const buySuccessText = document.getElementById('buy-success-text');

// === Состояние ===
let welcomeShown = false;
let currentScreen = 'portfolio'; // Текущий активный экран
let previousScreen = 'portfolio'; // Для возврата из чата

// ============================================================
// НАВИГАЦИЯ МЕЖДУ ЭКРАНАМИ
// ============================================================

/**
 * Получить DOM-элемент экрана по ID
 */
function getScreen(id) {
    switch (id) {
        case 'portfolio': return screenPortfolio;
        case 'main': return screenMain;
        case 'chat': return screenChat;
        case 'buy': return screenBuy;
        default: return null;
    }
}

/**
 * Мгновенное переключение между основными экранами (Портфель / Что купить)
 */
function switchScreen(targetId) {
    if (targetId === currentScreen) return;

    const allScreens = [screenPortfolio, screenMain];
    const target = getScreen(targetId);
    if (!target) return;

    allScreens.forEach(s => {
        s.classList.remove('active', 'slide-left', 'slide-right', 'hidden');
        s.classList.add('hidden');
    });

    target.classList.remove('hidden');
    target.classList.add('active', 'instant-switch');

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            target.classList.remove('instant-switch');
        });
    });

    currentScreen = targetId;
    updateBottomNav(targetId);
}

/**
 * Открыть экран чата (slide from right)
 */
function showChatScreen() {
    previousScreen = currentScreen;

    const current = getScreen(currentScreen);
    current.classList.remove('active');
    current.classList.add('slide-left');

    screenChat.classList.remove('slide-right', 'hidden');
    screenChat.classList.add('active');

    currentScreen = 'chat';

    if (!welcomeShown) {
        addMessage(welcomeMessage, 'ai');
        welcomeShown = true;
    }

    setTimeout(() => chatInput.focus(), 400);
}

/**
 * Вернуться на предыдущий экран из чата
 */
function hideChatScreen() {
    const prev = getScreen(previousScreen);

    screenChat.classList.remove('active');
    screenChat.classList.add('slide-right');

    prev.classList.remove('slide-left', 'hidden');
    prev.classList.add('active');

    currentScreen = previousScreen;
    updateBottomNav(previousScreen);
}

/**
 * Открыть экран покупки (из чата, slide from right)
 * @param {string} assetName — название актива
 * @param {string} assetPrice — цена актива
 * @param {string} assetLogo — путь к логотипу
 */
function showBuyScreen(assetName, assetPrice, assetLogo) {
    // Обновить данные на экране покупки
    buyAssetName.textContent = assetName;
    buyAssetPriceLabel.textContent = 'Продают по ' + assetPrice + ' ₽';
    buyLastPrice.textContent = assetPrice;
    buyAssetIcon.querySelector('img').src = assetLogo;
    buyAssetIcon.querySelector('img').alt = assetName;

    // Сбросить инпут
    buyAmountInput.value = '';
    buySubmitBtn.disabled = true;

    // Анимация: чат уходит влево, покупка приезжает справа
    screenChat.classList.remove('active');
    screenChat.classList.add('slide-left');

    screenBuy.classList.remove('slide-right', 'hidden');
    screenBuy.classList.add('active');

    currentScreen = 'buy';
}

/**
 * Вернуться из экрана покупки в чат
 */
function hideBuyScreen() {
    screenBuy.classList.remove('active');
    screenBuy.classList.add('slide-right');

    screenChat.classList.remove('slide-left', 'hidden');
    screenChat.classList.add('active');

    currentScreen = 'chat';
}

/**
 * Обновить активную кнопку в Bottom Nav
 */
function updateBottomNav(activeScreen) {
    document.querySelectorAll('.bottom-nav').forEach(nav => {
        nav.querySelectorAll('.nav-item').forEach(item => {
            const screen = item.dataset.screen;
            if (screen === activeScreen) {
                item.classList.add('active');
                item.querySelectorAll('svg *').forEach(el => {
                    if (el.getAttribute('stroke')) {
                        el.setAttribute('stroke', '#007AFF');
                    }
                });
            } else {
                item.classList.remove('active');
                item.querySelectorAll('svg *').forEach(el => {
                    if (el.getAttribute('stroke') && el.getAttribute('stroke') !== '#8E8E93') {
                        el.setAttribute('stroke', '#8E8E93');
                    }
                });
            }
        });
    });
}

// === Обработчики навигации ===

aiButton.addEventListener('click', showChatScreen);
backButton.addEventListener('click', hideChatScreen);
buyBackButton.addEventListener('click', hideBuyScreen);

// Bottom Nav — делегирование событий
document.querySelectorAll('.bottom-nav').forEach(nav => {
    nav.addEventListener('click', (e) => {
        const item = e.target.closest('.nav-item');
        if (!item) return;
        const targetScreen = item.dataset.screen;
        if (targetScreen === 'portfolio' || targetScreen === 'main') {
            switchScreen(targetScreen);
        }
    });
});

// Активация/деактивация кнопки «Отправить заявку»
buyAmountInput.addEventListener('input', () => {
    const val = buyAmountInput.value.trim();
    buySubmitBtn.disabled = !val || val === '0';
});

// Отправка заявки — показать оверлей успеха, затем вернуться в чат
buySubmitBtn.addEventListener('click', () => {
    if (buySubmitBtn.disabled) return;

    const assetName = buyAssetName.textContent;

    // Обновить текст успеха
    buySuccessText.textContent = 'Заявка на покупку «' + assetName + '» создана';

    // Показать оверлей
    buySuccessOverlay.classList.add('visible');

    // Через 2 секунды — скрыть оверлей и вернуться в чат
    setTimeout(() => {
        buySuccessOverlay.classList.remove('visible');

        // Вернуться в чат
        hideBuyScreen();

        // Добавить подтверждение от ИИ в чат
        setTimeout(() => {
            addMessage('✅ Ваша заявка на покупку «' + assetName + '» успешно отправлена! Статус исполнения можно отследить в разделе «Заявки» на главном экране портфеля.', 'ai');
        }, 400);
    }, 2200);
});

// ============================================================
// ДЕЛЕГИРОВАНИЕ КЛИКОВ В ЧАТЕ — кнопки «Купить»
// ============================================================

chatBody.addEventListener('click', (e) => {
    const btn = e.target.closest('.chat-card-btn');
    if (!btn) return;

    const assetName = btn.dataset.asset || 'Актив';
    const assetPrice = btn.dataset.price || '0';
    const assetLogo = btn.dataset.logo || 'images/novatek.png';

    showBuyScreen(assetName, assetPrice, assetLogo);
});

// ============================================================
// МОК-ДАННЫЕ: Приветственное сообщение
// ============================================================
const welcomeMessage = 'Привет! Я ваш инвестиционный ИИ-помощник. Ищете надежные облигации или акции под дивиденды? Напишите, что вам интересно.';

// ============================================================
// NLP: ПРОДВИНУТАЯ ЛОГИКА РАСПОЗНАВАНИЯ ИНТЕНТОВ
// ============================================================

const chatResponses = [

    // --- 1. Высокодоходные облигации ---
    {
        match: (msg) => {
            const hasBond = /облигац|бонд|bond/i.test(msg);
            const hasYield = /доходност|процент|высок|лучш|надежн|вдо/i.test(msg);
            return hasBond && hasYield;
        },
        response: {
            text: 'Вот облигации с высокой доходностью, на которые стоит обратить внимание:',
            rich: 'bonds-carousel'
        }
    },

    // --- 2. Облигации (простой запрос) ---
    {
        match: (msg) => /облигац|бонд|bond/i.test(msg),
        response: {
            text: 'Вот какие облигации сейчас популярны у клиентов:',
            rich: 'bonds-carousel'
        }
    },

    // --- 3. Дивидендные аристократы (составной запрос) ---
    {
        match: (msg) => {
            const hasStock = /акци|компан|share/i.test(msg);
            const hasDiv = /дивиденд|выплат|прошл|аристократ|стабильн/i.test(msg);
            return hasStock && hasDiv;
        },
        response: {
            text: 'Вот топ компаний, которые стабильно платили дивиденды в прошлом году и планируют выплаты в этом:',
            rich: 'dividend-carousel'
        }
    },

    // --- 4. Акции (простой запрос) ---
    {
        match: (msg) => /акци|акция|share/i.test(msg),
        response: {
            text: 'Под дивидендный сезон клиенты часто берут Сбербанк (SBER) или Лукойл (LKOH). Если смотрите на долгосрок, можно рассмотреть Новатэк (NVTK) — он сейчас в просадке на 1,2%, хорошая точка входа.',
            rich: 'dividend-carousel'
        }
    },

    // --- 5. Дивиденды ---
    {
        match: (msg) => /дивиденд|выплат/i.test(msg),
        response: {
            text: 'Вот топ компаний, которые стабильно платили дивиденды в прошлом году и планируют выплаты в этом:',
            rich: 'dividend-carousel'
        }
    },

    // --- 6. IT-сектор (составной) ---
    {
        match: (msg) => {
            const hasIT = /айти|it\b|технолог|сектор|tech/i.test(msg);
            const hasGrowth = /рост|раст|интерес|купит|рекоменд/i.test(msg);
            return hasIT && hasGrowth;
        },
        response: {
            text: 'Сектор технологий показывает уверенный рост. Обратите внимание на:',
            rich: 'it-feature'
        }
    },

    // --- 7. IT (простой запрос) ---
    {
        match: (msg) => /айти|it\b|технолог|tech|яндекс|data|аренадат/i.test(msg),
        response: {
            text: 'В российском IT-секторе сейчас интересны Яндекс (YDEX) и недавнее IPO Аренадата (DATA). Бумаги Аренадаты есть у вас в портфеле, сейчас они торгуются по 96,08 ₽.',
            rich: null
        }
    },

    // --- 8. Портфель / мои активы ---
    {
        match: (msg) => /портфель|актив|мо[иё] |сколько|баланс|счит/i.test(msg),
        response: {
            text: 'Ваш портфель сейчас стоит 6 630,82 ₽. Просадка 27,16% за всё время. Основные активы:\n\n• Аренадата — 9 шт., -23,72%\n• НЛМК — 20 шт., -28,82%\n\nХотите, порекомендую стратегии для выхода в плюс?',
            rich: null
        }
    },

    // --- 9. Голубые фишки ---
    {
        match: (msg) => /голуб.*фиш|blue.?chip|фишк/i.test(msg),
        response: {
            text: 'Голубые фишки — самые ликвидные и надёжные акции на рынке. Вот лидеры:',
            rich: 'bluechips-carousel'
        }
    },

    // --- 10. Купить / рекомендация ---
    {
        match: (msg) => /купить|рекоменд|посовет|что.*взять|во.*что.*влож/i.test(msg),
        response: {
            text: 'Исходя из вашего портфеля, рекомендую диверсификацию. Вот что подходит:',
            rich: 'recommend-carousel'
        }
    }
];

const defaultResponse = {
    text: 'Пока не могу найти точную информацию по вашему запросу. Попробуйте спросить меня про облигации с высокой доходностью или дивидендные акции.',
    rich: null
};

// ============================================================
// RICH UI: ШАБЛОНЫ КАРТОЧЕК И КАРУСЕЛЕЙ
// Кнопки «Купить» содержат data-атрибуты:
//   data-asset — название актива
//   data-price — цена
//   data-logo  — путь к логотипу
// ============================================================

function generateRichContent(type) {
    switch (type) {

        // --- Карусель облигаций ---
        case 'bonds-carousel':
            return `
                <div class="chat-carousel">
                    <div class="chat-card">
                        <div class="chat-card-logo purple"><img src="images/sovcombak_factoring.png" alt="Совкомбанк Факторинг"></div>
                        <div class="chat-card-name">Совкомбанк Факторинг 2Р-06</div>
                        <div class="chat-card-info">Доходность 13,86%</div>
                        <button class="chat-card-btn" data-asset="Совкомбанк Факторинг 2Р-06" data-price="980" data-logo="images/sovcombak_factoring.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo blue"><img src="images/kontrada_capital.png" alt="Контрада Капитал"></div>
                        <div class="chat-card-name">Контрада Капитал</div>
                        <div class="chat-card-info">ВДО, доходность 15,2%</div>
                        <button class="chat-card-btn" data-asset="Контрада Капитал" data-price="1 012,5" data-logo="images/kontrada_capital.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo green"><img src="images/sber.png" alt="Сбербанк"></div>
                        <div class="chat-card-name">Сбербанк 28.04.27</div>
                        <div class="chat-card-info">Доходность 11,4%</div>
                        <button class="chat-card-btn" data-asset="Сбербанк 28.04.27" data-price="985" data-logo="images/sber.png">Купить</button>
                    </div>
                </div>
            `;

        // --- Карусель дивидендных акций ---
        case 'dividend-carousel':
            return `
                <div class="chat-carousel">
                    <div class="chat-card">
                        <div class="chat-card-logo green"><img src="images/sber.png" alt="Сбербанк"></div>
                        <div class="chat-card-name">Сбербанк</div>
                        <div class="chat-card-info">Прогноз: 12%</div>
                        <button class="chat-card-btn" data-asset="Сбербанк" data-price="305,5" data-logo="images/sber.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo red"><img src="images/lukoil.png" alt="Лукойл"></div>
                        <div class="chat-card-name">Лукойл</div>
                        <div class="chat-card-info">Прогноз: 14%</div>
                        <button class="chat-card-btn" data-asset="Лукойл" data-price="7 850" data-logo="images/lukoil.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo blue"><img src="images/novatek.png" alt="Новатэк"></div>
                        <div class="chat-card-name">Новатэк</div>
                        <div class="chat-card-info">Прогноз: 9%</div>
                        <button class="chat-card-btn" data-asset="Новатэк" data-price="1 284,0" data-logo="images/novatek.png">Купить</button>
                    </div>
                </div>
            `;

        // --- Большая карточка IT-сектора ---
        case 'it-feature':
            return `
                <div class="chat-feature-card">
                    <div class="chat-feature-title">Яндекс (YDEX) — лидер рынка</div>
                    <div class="chat-feature-subtitle">Рост +18,5% за последние 3 месяца</div>
                    <div class="chat-mini-chart">
                        <div class="bar green" style="height: 40%"></div>
                        <div class="bar green" style="height: 55%"></div>
                        <div class="bar red" style="height: 35%"></div>
                        <div class="bar green" style="height: 60%"></div>
                        <div class="bar green" style="height: 50%"></div>
                        <div class="bar green" style="height: 70%"></div>
                        <div class="bar green" style="height: 65%"></div>
                        <div class="bar green" style="height: 80%"></div>
                        <div class="bar green" style="height: 75%"></div>
                        <div class="bar green" style="height: 90%"></div>
                    </div>
                    <button class="chat-feature-btn">📊 Аналитика</button>
                </div>
            `;

        // --- Карусель рекомендаций ---
        case 'recommend-carousel':
            return `
                <div class="chat-carousel">
                    <div class="chat-card">
                        <div class="chat-card-logo purple"><img src="images/sovcombak_factoring.png" alt="Совкомбанк Факторинг"></div>
                        <div class="chat-card-name">Совкомбанк Факторинг</div>
                        <div class="chat-card-info">Надёжность + доход</div>
                        <button class="chat-card-btn" data-asset="Совкомбанк Факторинг" data-price="980" data-logo="images/sovcombak_factoring.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo green"><img src="images/sber.png" alt="Сбербанк"></div>
                        <div class="chat-card-name">Сбербанк</div>
                        <div class="chat-card-info">Дивиденды 12%</div>
                        <button class="chat-card-btn" data-asset="Сбербанк" data-price="305,5" data-logo="images/sber.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo blue"><img src="images/novatek.png" alt="Новатэк"></div>
                        <div class="chat-card-name">Новатэк</div>
                        <div class="chat-card-info">Просадка, точка входа</div>
                        <button class="chat-card-btn" data-asset="Новатэк" data-price="1 284,0" data-logo="images/novatek.png">Купить</button>
                    </div>
                </div>
            `;

        // --- Карусель голубых фишек ---
        case 'bluechips-carousel':
            return `
                <div class="chat-carousel">
                    <div class="chat-card">
                        <div class="chat-card-logo green"><img src="images/sber.png" alt="Сбербанк"></div>
                        <div class="chat-card-name">Сбербанк</div>
                        <div class="chat-card-info">SBER · 305,5 ₽</div>
                        <button class="chat-card-btn" data-asset="Сбербанк" data-price="305,5" data-logo="images/sber.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo yellow"><img src="images/yandex.png" alt="Яндекс"></div>
                        <div class="chat-card-name">Яндекс</div>
                        <div class="chat-card-info">YDEX · 4 120 ₽</div>
                        <button class="chat-card-btn" data-asset="Яндекс" data-price="4 120" data-logo="images/yandex.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo blue"><img src="images/gazprom.png" alt="Газпром"></div>
                        <div class="chat-card-name">Газпром</div>
                        <div class="chat-card-info">GAZP · 168,2 ₽</div>
                        <button class="chat-card-btn" data-asset="Газпром" data-price="168,2" data-logo="images/gazprom.png">Купить</button>
                    </div>
                    <div class="chat-card">
                        <div class="chat-card-logo red"><img src="images/lukoil.png" alt="Лукойл"></div>
                        <div class="chat-card-name">Лукойл</div>
                        <div class="chat-card-info">LKOH · 7 850 ₽</div>
                        <button class="chat-card-btn" data-asset="Лукойл" data-price="7 850" data-logo="images/lukoil.png">Купить</button>
                    </div>
                </div>
            `;

        default:
            return '';
    }
}

// ============================================================
// ЛОГИКА ЧАТА
// ============================================================

function addMessage(text, sender, richType) {
    const messageEl = document.createElement('div');
    messageEl.classList.add('message', sender);

    if (sender === 'ai' && richType) {
        messageEl.classList.add('has-rich');
        const textDiv = document.createElement('div');
        textDiv.classList.add('rich-text');
        textDiv.textContent = text;
        messageEl.appendChild(textDiv);

        const richDiv = document.createElement('div');
        richDiv.classList.add('rich-content');
        richDiv.innerHTML = generateRichContent(richType);
        messageEl.appendChild(richDiv);

        setTimeout(() => {
            messageEl.querySelectorAll('.chat-carousel').forEach(initDragScroll);
        }, 50);
    } else {
        messageEl.textContent = text;
    }

    chatBody.appendChild(messageEl);
    scrollToBottom();
}

function scrollToBottom() {
    setTimeout(() => {
        chatBody.scrollTop = chatBody.scrollHeight;
    }, 50);
}

function setTypingIndicator(show) {
    if (show) {
        typingIndicator.classList.add('visible');
    } else {
        typingIndicator.classList.remove('visible');
    }
    scrollToBottom();
}

function findResponse(userMessage) {
    const msg = userMessage.toLowerCase().trim();
    for (const item of chatResponses) {
        if (item.match(msg)) {
            return item.response;
        }
    }
    return defaultResponse;
}

function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatInput.value = '';
    setTypingIndicator(true);

    const delay = 1000 + Math.random() * 500;
    setTimeout(() => {
        setTypingIndicator(false);
        const response = findResponse(text);
        addMessage(response.text, 'ai', response.rich);
    }, delay);
}

// === Обработчики отправки ===
sendButton.addEventListener('click', sendMessage);

chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
    }
});

// ============================================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================================

screenPortfolio.classList.add('active');
screenMain.classList.add('hidden');
screenChat.classList.add('slide-right');
screenBuy.classList.add('slide-right');

updateBottomNav('portfolio');

// ============================================================
// DRAG-СКРОЛЛ ДЛЯ КАРУСЕЛЕЙ
// ============================================================

function initDragScroll(carousel) {
    let isDown = false;
    let startX;
    let scrollLeft;

    carousel.addEventListener('mousedown', (e) => {
        isDown = true;
        carousel.style.cursor = 'grabbing';
        startX = e.pageX - carousel.offsetLeft;
        scrollLeft = carousel.scrollLeft;
    });

    carousel.addEventListener('mouseleave', () => {
        isDown = false;
        carousel.style.cursor = 'grab';
    });

    carousel.addEventListener('mouseup', () => {
        isDown = false;
        carousel.style.cursor = 'grab';
    });

    carousel.addEventListener('mousemove', (e) => {
        if (!isDown) return;
        e.preventDefault();
        const x = e.pageX - carousel.offsetLeft;
        const walk = (x - startX) * 1.5;
        carousel.scrollLeft = scrollLeft - walk;
    });

    carousel.style.cursor = 'grab';
}

document.querySelectorAll('.cards-scroll, .banners-scroll, .overview-carousel').forEach(initDragScroll);
