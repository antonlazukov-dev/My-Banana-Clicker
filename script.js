// Переменные игры
let bananas = 0;
let bps = 0;
let totalBananasCollected = 0;

// Элементы DOM (инициализируем после загрузки страницы)
let bananaElement, bpsElement, totalBananasElement, bananaButton,
    shopItemsContainer, depositOptionsContainer, activeDepositsContainer,
    availableForDepositElement, achievementListContainer, tabButtons, tabContents;

// Магазин улучшений
const upgrades = [
    { name: "Банановая плантация", cost: 15, bps: 1, count: 0 },
    { name: "Фабрика бананового сока", cost: 100, bps: 5, count: 0 },
    { name: "Космический банановоз", cost: 500, bps: 25, count: 0 },
    { name: "Банановая империя", cost: 2000, bps: 100, count: 0 },
    { name: "Межгалактический банановый рынок", cost: 7000, bps: 400, count: 0 }
];

// Вклады (часы → процент)
const deposits = [
    { hours: 1, interest: 0.1 },
    { hours: 2, interest: 0.25 },
    { hours: 3, interest: 0.45 },
    { hours: 4, interest: 0.7 },
    { hours: 5, interest: 1.0 },
    { hours: 6, interest: 1.35 }
];

// Достижения
const achievements = [
    { id: "first-click", name: "Первый клик", description: "Собрать первый банан", unlocked: false, condition: () => bananas >= 1 },
    { id: "thousand-bananas", name: "Тысяча бананов", description: "Собрать 1 000 бананов", unlocked: false, condition: () => totalBananasCollected >= 1000 },
    { id: "millionaire", name: "Банановый миллионер", description: "Собрать 1 000 000 бананов", unlocked: false, condition: () => totalBananasCollected >= 1000000 },
    { id: "fast-clicker", name: "Быстрый кликер", description: "Достичь скорости 100 бананов/сек", unlocked: false, condition: () => bps >= 100 }
];

// Активные вклады
let activeDeposits = [];

// Инициализация игры
function init() {
    // Получаем элементы DOM после загрузки страницы
    bananaElement = document.getElementById('bananas');
    bpsElement = document.getElementById('bps');
    totalBananasElement = document.getElementById('total-bananas');
    bananaButton = document.getElementById('banana-btn');
    shopItemsContainer = document.getElementById('shop-items');
    depositOptionsContainer = document.getElementById('deposit-options');
    activeDepositsContainer = document.getElementById('active-deposits');
    availableForDepositElement = document.getElementById('available-for-deposit');
    achievementListContainer = document.getElementById('achievement-list');
    tabButtons = document.querySelectorAll('.tab-btn');
    tabContents = document.querySelectorAll('.tab-content');

    // Загружаем прогресс
    loadGame();

    // Добавляем обработчики событий
    bananaButton.addEventListener('click', handleClick);

    // Инициализируем вкладки
    initTabs();

    // Инициализируем интерфейс
    initShop();
    initDeposits();
    initAchievements();

    // Запускаем автоматическое начисление
    startAutoBPS();

    // Периодически сохраняем прогресс
    setInterval(saveGame, 30000); // Каждые 30 секунд
}

// Обработчик клика
function handleClick() {
    bananas++;
    totalBananasCollected++;
    updateDisplay();
}

// Обновление интерфейса
function updateDisplay() {
    if (bananaElement) bananaElement.textContent = Math.floor(bananas);
    if (bpsElement) bpsElement.textContent = bps.toFixed(1);
    if (totalBananasElement) totalBananasElement.textContent = totalBananasCollected;
    if (availableForDepositElement) availableForDepositElement.textContent = Math.floor(bananas);

    // Обновляем кнопки магазина
    upgrades.forEach((upgrade, index) => {
        const button = document.querySelectorAll('.buy-btn')[index];
        if (button) {
            button.disabled = bananas < upgrade.cost;
        }
    });

    // Обновляем достижения
    checkAchievements();
}

// Покупка улучшения
function buyUpgrade(index) {
    const upgrade = upgrades[index];
    if (bananas >= upgrade.cost) {
        bananas -= upgrade.cost;
        upgrade.count++;
        bps += upgrade.bps;
        // Увеличиваем стоимость следующего улучшения (на 15 %)
        upgrade.cost = Math.floor(upgrade.cost * 1.15);
        updateDisplay();
        saveGame();
    }
}

// Автоматическое начисление бананов (BPS)
function startAutoBPS() {
    setInterval(() => {
        if (bps > 0) {
            bananas += bps / 10; // Начисляем 1/10 от BPS каждую 1/10 секунды
            updateDisplay();
            saveGame();
        }
        // Проверяем завершение вкладов
        checkDepositsCompletion();
    }, 100);
}

//