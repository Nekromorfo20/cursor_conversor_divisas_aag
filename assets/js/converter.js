const Converter = {
  convert(amount, fromCode, toCode, rates) {
    const fromRate = rates[fromCode];
    const toRate = rates[toCode];

    if (fromRate === undefined || toRate === undefined) {
      return null;
    }

    const usdAmount = amount / fromRate;
    return usdAmount * toRate;
  },

  getCrossRate(fromCode, toCode, rates) {
    const fromRate = rates[fromCode];
    const toRate = rates[toCode];

    if (fromRate === undefined || toRate === undefined) {
      return null;
    }

    return toRate / fromRate;
  },

  formatAmount(value, currencyCode) {
    if (value === null || Number.isNaN(value)) {
      return '—';
    }

    const formatter = new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });

    return `${formatter.format(value)} ${currencyCode}`;
  },

  formatRate(value) {
    if (value === null || Number.isNaN(value)) {
      return '';
    }

    const formatter = new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 4,
      maximumFractionDigits: 6,
    });

    return formatter.format(value);
  },

  parseAmount(raw) {
    const value = parseFloat(String(raw).replace(',', '.'), 10);
    if (Number.isNaN(value) || value < 0) {
      return null;
    }
    return value;
  },

  getCurrencyCodes(rates) {
    return Object.keys(rates).sort((a, b) => a.localeCompare(b, 'es'));
  },
};
