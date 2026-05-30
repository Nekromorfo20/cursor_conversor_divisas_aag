const App = {
  elements: {},
  debounceTimer: null,
  selectsPopulated: false,
  lastHistoryKey: '',
  isPopulating: false,

  init() {
    this.cacheElements();
    Api.init({
      loader: this.elements.loader,
      status: this.elements.status,
      meta: this.elements.meta,
    });
    History.init({
      list: this.elements.historyList,
      empty: this.elements.historyEmpty,
      panel: this.elements.historyPanel,
      toggle: this.elements.historyToggle,
    });
    this.bindEvents();
    this.scheduleUpdate();
  },

  cacheElements() {
    this.elements = {
      form: document.getElementById('converter-form'),
      fromSelect: document.getElementById('currency-from'),
      toSelect: document.getElementById('currency-to'),
      amountInput: document.getElementById('amount'),
      swapBtn: document.getElementById('currency-swap'),
      resultValue: document.getElementById('result-value'),
      resultRate: document.getElementById('result-rate'),
      loader: document.getElementById('converter-loader'),
      status: document.getElementById('converter-status'),
      meta: document.getElementById('converter-meta'),
      historyToggle: document.getElementById('history-toggle'),
      historyPanel: document.getElementById('history-panel'),
      historyList: document.getElementById('history-list'),
      historyEmpty: document.getElementById('history-empty'),
    };
  },

  bindEvents() {
    const { form, fromSelect, toSelect, amountInput, swapBtn } = this.elements;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.scheduleUpdate();
    });

    const onFieldChange = () => {
      if (!this.isPopulating) {
        this.scheduleUpdate();
      }
    };

    fromSelect.addEventListener('change', onFieldChange);
    toSelect.addEventListener('change', onFieldChange);
    amountInput.addEventListener('input', () => this.scheduleUpdate());

    swapBtn.addEventListener('click', (event) => {
      event.preventDefault();
      const from = fromSelect.value;
      fromSelect.value = toSelect.value;
      toSelect.value = from;
      this.scheduleUpdate();
    });
  },

  scheduleUpdate() {
    clearTimeout(this.debounceTimer);
    this.debounceTimer = setTimeout(() => {
      this.runUpdate();
    }, CONFIG.DEBOUNCE_MS);
  },

  async runUpdate() {
    try {
      await Api.fetchRates();
    } catch {
      this.clearResult();
      return;
    }

    const rates = Api.state.rates;
    if (!rates) {
      this.clearResult();
      return;
    }

    if (!this.selectsPopulated) {
      this.populateSelects(rates);
      this.selectsPopulated = true;
    }

    this.performConversion(rates);
  },

  populateSelects(rates) {
    const codes = Converter.getCurrencyCodes(rates);
    const { fromSelect, toSelect } = this.elements;

    this.isPopulating = true;

    try {
      this.fillSelect(fromSelect, codes);
      this.fillSelect(toSelect, codes);

      fromSelect.value = codes.includes(CONFIG.DEFAULT_FROM)
        ? CONFIG.DEFAULT_FROM
        : codes[0];
      toSelect.value = codes.includes(CONFIG.DEFAULT_TO)
        ? CONFIG.DEFAULT_TO
        : codes[1] || codes[0];
    } finally {
      this.isPopulating = false;
    }
  },

  fillSelect(select, codes) {
    Dom.clear(select);
    const fragment = document.createDocumentFragment();

    codes.forEach((code) => {
      const option = document.createElement('option');
      option.value = code;
      option.textContent = CurrencyFlags.formatOptionLabel(code);
      fragment.appendChild(option);
    });

    select.appendChild(fragment);
  },

  performConversion(rates) {
    const { fromSelect, toSelect, amountInput, resultValue, resultRate, status } =
      this.elements;

    const from = fromSelect.value;
    const to = toSelect.value;
    const amount = Converter.parseAmount(amountInput.value);

    if (amount === null) {
      Dom.setText(resultValue, '—');
      Dom.setText(resultRate, '');
      status.textContent = 'Introduce una cantidad válida mayor o igual que cero.';
      status.classList.add('converter__status--error');
      status.classList.remove('converter__status--warning');
      Dom.setHidden(status, false);
      return;
    }

    if (from === to) {
      const formatted = Converter.formatAmount(amount, to);
      Dom.setText(resultValue, formatted);
      Dom.setText(resultRate, 'Misma moneda de origen y destino.');
      if (Api.state.source === 'local') {
        Api.setStatus(true);
      } else {
        Api.setStatus(false);
      }
      this.saveHistoryIfNew(from, to, amount, amount);
      return;
    }

    const result = Converter.convert(amount, from, to, rates);

    if (result === null) {
      this.clearResult();
      return;
    }

    Dom.setText(resultValue, Converter.formatAmount(result, to));

    const crossRate = Converter.getCrossRate(from, to, rates);
    Dom.setText(
      resultRate,
      `1 ${from} = ${Converter.formatRate(crossRate)} ${to}`
    );

    if (Api.state.source === 'local') {
      Api.setStatus(true);
    } else {
      Api.setStatus(false);
    }

    this.saveHistoryIfNew(from, to, amount, result);
  },

  saveHistoryIfNew(from, to, amount, result) {
    const key = `${from}|${to}|${amount}|${result}`;
    if (key === this.lastHistoryKey) {
      return;
    }
    this.lastHistoryKey = key;

    History.add({
      from,
      to,
      amount,
      result,
      timestamp: new Date().toISOString(),
    });
  },

  clearResult() {
    Dom.setText(this.elements.resultValue, '—');
    Dom.setText(this.elements.resultRate, '');
  },
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
