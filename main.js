// --- Настройки
const currencyApi = 'https://api.exchangerate-api.com/v4/latest/'; // Исправьте на другой бесплатный API если этот перестанет работать
const defaultFrom = 'USD';
const defaultTo = 'RUB';
const supportedCurrencies = [
    'USD', 'RUB', 'EUR', 'UAH', 'KZT', 'BYN', 'GBP', 'CNY', 'JPY', 'TRY'
];

// --- Заполнение селекторов валют
function populateCurrencySelectors(rates) {
    const fromSelect = document.getElementById('fromCurrency');
    const toSelect = document.getElementById('toCurrency');
    fromSelect.innerHTML = '';
    toSelect.innerHTML = '';
    supportedCurrencies.forEach(code => {
        if (rates[code]) {
            const opt1 = document.createElement('option');
            opt1.value = code;
            opt1.textContent = code;
            if (code === defaultFrom) opt1.selected = true;
            fromSelect.appendChild(opt1);

            const opt2 = document.createElement('option');
            opt2.value = code;
            opt2.textContent = code;
            if (code === defaultTo) opt2.selected = true;
            toSelect.appendChild(opt2);
        }
    });
}

// --- Получение курсов и конвертация
let currentRates = null;

async function fetchRates(base) {
    const resp = await fetch(`${currencyApi}${base}`);
    if (!resp.ok) throw new Error("Ошибка загрузки курсов");
    const data = await resp.json();
    return data.rates;
}

async function convert() {
    const amount = parseFloat(document.getElementById('amount').value);
    const from = document.getElementById('fromCurrency').value;
    const to = document.getElementById('toCurrency').value;
    const resultDiv = document.getElementById('result');
    if (isNaN(amount) || amount <= 0) {
        resultDiv.textContent = 'Введите корректную сумму';
        return;
    }
    resultDiv.textContent = 'Преобразование...';
    try {
        if (!currentRates || currentRates.base !== from) {
            const rates = await fetchRates(from);
            currentRates = { rates, base: from };
        }
        const rate = currentRates.rates[to];
        if (!rate) {
            resultDiv.textContent = 'Валюта не найдена';
            return;
        }
        const result = rate * amount;
        resultDiv.textContent = `${amount} ${from} = ${result.toFixed(2)} ${to}`;
        // Можно передать результат в Telegram Web App
        if (window.Telegram && Telegram.WebApp) {
            Telegram.WebApp.HapticFeedback.notificationOccurred("success");
            // Можно передать данные в бот: Telegram.WebApp.sendData(`${amount} ${from} = ${result.toFixed(2)} ${to}`);
        }
    } catch (e) {
        resultDiv.textContent = 'Ошибка: ' + e.message;
    }
}

// --- Запуск
document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('convertBtn').addEventListener('click', convert);
    try {
        const rates = await fetchRates(defaultFrom);
        populateCurrencySelectors(rates);
        currentRates = { rates, base: defaultFrom };
    } catch (e) {
        document.getElementById('result').textContent = 'Ошибка загрузки курсов валют';
    }
});