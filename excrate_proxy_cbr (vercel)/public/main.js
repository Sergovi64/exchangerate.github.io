const cbrUrl = '/api/cbr';
const supportedCurrencies = [
    'RUB', 'USD', 'EUR', 'UAH', 'BYN', 'KZT', 'CNY', 'JPY', 'TRY', 'GBP'
];
const currencyNames = {
    'RUB': 'Российский рубль',
    'USD': 'Доллар США',
    'EUR': 'Евро',
    'UAH': 'Гривна',
    'BYN': 'Белорусский рубль',
    'KZT': 'Казахский тенге',
    'CNY': 'Китайский юань',
    'JPY': 'Японская иена',
    'TRY': 'Турецкая лира',
    'GBP': 'Британский фунт'
};
const defaultFrom = 'USD';
const defaultTo = 'RUB';

let rates = {
    'RUB': { Value: 1, Nominal: 1, Name: 'Российский рубль' }
};

async function fetchCBRRates() {
    const resp = await fetch(cbrUrl);
    if (!resp.ok) throw new Error("Ошибка загрузки курсов ЦБ РФ");
    const xml = await resp.text();

    const parser = new DOMParser();
    const doc = parser.parseFromString(xml, 'text/xml');
    const vals = doc.querySelectorAll('Valute');
    vals.forEach(el => {
        const charCode = el.querySelector('CharCode').textContent;
        if (supportedCurrencies.includes(charCode)) {
            rates[charCode] = {
                Value: parseFloat(el.querySelector('Value').textContent.replace(',', '.')),
                Nominal: parseInt(el.querySelector('Nominal').textContent),
                Name: el.querySelector('Name').textContent
            };
        }
    });
}

function populateCurrencySelectors() {
    const fromSelect = document.getElementById('fromCurrency');
    const toSelect = document.getElementById('toCurrency');
    fromSelect.innerHTML = '';
    toSelect.innerHTML = '';
    supportedCurrencies.forEach(code => {
        if (rates[code]) {
            const opt1 = document.createElement('option');
            opt1.value = code;
            opt1.textContent = code + ' — ' + currencyNames[code];
            if (code === defaultFrom) opt1.selected = true;
            fromSelect.appendChild(opt1);

            const opt2 = document.createElement('option');
            opt2.value = code;
            opt2.textContent = code + ' — ' + currencyNames[code];
            if (code === defaultTo) opt2.selected = true;
            toSelect.appendChild(opt2);
        }
    });
}

function convert() {
    const amount = parseFloat(document.getElementById('amount').value.replace(',', '.'));
    const from = document.getElementById('fromCurrency').value;
    const to = document.getElementById('toCurrency').value;
    const resultDiv = document.getElementById('result');
    if (isNaN(amount) || amount <= 0) {
        resultDiv.textContent = 'Введите корректную сумму';
        return;
    }
    let rubles;
    if (from === 'RUB') {
        rubles = amount;
    } else {
        rubles = amount * rates[from].Value / rates[from].Nominal;
    }
    let result;
    if (to === 'RUB') {
        result = rubles;
    } else {
        result = rubles * rates[to].Nominal / rates[to].Value;
    }
    resultDiv.textContent = `${amount} ${from} ≈ ${result.toFixed(2)} ${to}`;
}

document.addEventListener('DOMContentLoaded', async () => {
    const resultDiv = document.getElementById('result');
    try {
        await fetchCBRRates();
        populateCurrencySelectors();
        document.getElementById('convertBtn').addEventListener('click', convert);
    } catch (e) {
        resultDiv.textContent = 'Ошибка загрузки курсов валют ЦБ РФ';
    }
});