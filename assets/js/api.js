const Api = {
  state: {
    rates: null,
    base: 'USD',
    ts: null,
    source: null,
  },

  elements: {
    loader: null,
    status: null,
    meta: null,
  },

  fetchInFlight: null,
  loaderCount: 0,

  init(elements) {
    this.elements = elements;
  },

  async fetchRates() {
    if (this.fetchInFlight) {
      return this.fetchInFlight;
    }

    this.showLoader(true);

    this.fetchInFlight = this.fetchRatesInternal().finally(() => {
      this.showLoader(false);
      this.fetchInFlight = null;
    });

    return this.fetchInFlight;
  },

  async fetchRatesInternal() {
    try {
      const data = await this.fetchWithTimeout(CONFIG.API_URL);
      this.applyData(data, 'api');
      this.setStatus(false);
      return this.state;
    } catch {
      try {
        const data = await this.fetchWithTimeout(CONFIG.FALLBACK_URL);
        this.applyData(data, 'local');
        this.setStatus(true);
        return this.state;
      } catch {
        this.setStatus(true, 'No se pudieron cargar las tasas de cambio. Comprueba tu conexión.');
        throw new Error('rates_unavailable');
      }
    }
  },

  async fetchWithTimeout(url) {
    const controller = new AbortController();

    const fetchTask = (async () => {
      const response = await fetch(url, { signal: controller.signal });

      if (!response.ok) {
        throw new Error(`http_${response.status}`);
      }

      const data = await response.json();

      if (!data || !data.rates || typeof data.rates !== 'object') {
        throw new Error('invalid_json');
      }

      return data;
    })();

    const timeoutTask = new Promise((_, reject) => {
      setTimeout(() => {
        controller.abort();
        reject(new Error('timeout'));
      }, CONFIG.FETCH_TIMEOUT_MS);
    });

    return Promise.race([fetchTask, timeoutTask]);
  },

  applyData(data, source) {
    this.state.rates = data.rates;
    this.state.base = data.base || 'USD';
    this.state.ts = data.ts || null;
    this.state.source = source;
    this.updateMeta();
  },

  updateMeta() {
    const { meta } = this.elements;
    if (!meta || !this.state.ts) {
      return;
    }

    const date = new Date(this.state.ts);
    const formatted = new Intl.DateTimeFormat('es-ES', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);

    const sourceLabel = this.state.source === 'api' ? 'en línea' : 'guardadas';
    Dom.setText(meta, `Última actualización (${sourceLabel}): ${formatted}`);
  },

  showLoader(visible) {
    if (visible) {
      this.loaderCount += 1;
    } else {
      this.loaderCount = Math.max(0, this.loaderCount - 1);
    }

    const show = this.loaderCount > 0;
    const { loader } = this.elements;
    const form = document.getElementById('converter-form');

    if (!loader) {
      return;
    }

    Dom.setHidden(loader, !show);
    loader.setAttribute('aria-busy', show ? 'true' : 'false');

    if (form) {
      form.classList.toggle('converter__form--loading', show);
    }
  },

  setStatus(isFallback, customMessage) {
    const { status } = this.elements;
    if (!status) {
      return;
    }

    if (customMessage) {
      status.textContent = customMessage;
      status.classList.add('converter__status--error');
      Dom.setHidden(status, false);
      return;
    }

    if (isFallback) {
      status.textContent =
        'Usando tasas guardadas. Sin conexión o el servicio no está disponible.';
      status.classList.add('converter__status--warning');
      status.classList.remove('converter__status--error');
      Dom.setHidden(status, false);
      return;
    }

    status.textContent = '';
    status.classList.remove('converter__status--warning', 'converter__status--error');
    Dom.setHidden(status, true);
  },
};
