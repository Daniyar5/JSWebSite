let currencies = [];

const amountInput = document.querySelector('#amount');
const fromSelect = document.querySelector('#from-currency');
const toSelect = document.querySelector('#to-currency');
const convertButton = document.querySelector('#convert-button');
const swapButton = document.querySelector('#swap-button');
const resultElement = document.querySelector('#result');
const errorElement = document.querySelector('#converter-error');

async function loadCurrencies() {
    const response = await fetch('../minecraft_currency.json');

    if (!response.ok) {
        throw new Error('Не удалось загрузить minecraft_currency.json');
    }

    currencies = await response.json();

    if (!Array.isArray(currencies) || currencies.length < 5) {
        throw new Error('В JSON должно быть не меньше пяти валют.');
    }

    fillCurrencySelects();
    convertCurrency();
}

function fillCurrencySelects() {
    currencies.forEach(currency => {
        const optionFrom = document.createElement('option');
        optionFrom.value = currency.id;
        optionFrom.textContent = currency.name;
        fromSelect.appendChild(optionFrom);

        const optionTo = document.createElement('option');
        optionTo.value = currency.id;
        optionTo.textContent = currency.name;
        toSelect.appendChild(optionTo);
    });

    fromSelect.value = 'diamond';
    toSelect.value = 'emerald';
}

function convertCurrency() {
    errorElement.textContent = '';

    const amount = Number(amountInput.value);
    const fromCurrency = currencies.find(currency => currency.id === fromSelect.value);
    const toCurrency = currencies.find(currency => currency.id === toSelect.value);

    if (!Number.isFinite(amount) || amount < 0) {
        resultElement.textContent = 'Введите корректное количество';
        errorElement.textContent = 'Количество не может быть отрицательным или пустым.';
        return;
    }

    if (!fromCurrency || !toCurrency) {
        resultElement.textContent = 'Не удалось выполнить расчёт';
        errorElement.textContent = 'Проверьте выбранные валюты.';
        return;
    }

    const convertedAmount = amount * fromCurrency.value / toCurrency.value;
    const formattedAmount = new Intl.NumberFormat('ru-RU', {
        maximumFractionDigits: 4
    }).format(convertedAmount);

    resultElement.textContent =
        `${amount} ${fromCurrency.name} = ${formattedAmount} ${toCurrency.name}`;
}

function swapCurrencies() {
    const previousFrom = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = previousFrom;
    convertCurrency();
}

convertButton.addEventListener('click', convertCurrency);
swapButton.addEventListener('click', swapCurrencies);
amountInput.addEventListener('input', convertCurrency);
fromSelect.addEventListener('change', convertCurrency);
toSelect.addEventListener('change', convertCurrency);

loadCurrencies().catch(error => {
    console.error('Ошибка загрузки валют:', error);
    resultElement.textContent = 'Не удалось загрузить валюты';
    errorElement.textContent = error.message + ' Запусти сайт через Live Server.';
});