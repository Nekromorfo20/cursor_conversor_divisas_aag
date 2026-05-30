const History = {
  elements: {
    list: null,
    empty: null,
    panel: null,
    toggle: null,
  },

  init(elements) {
    this.elements = elements;
    this.bindToggle();
    this.render();
  },

  bindToggle() {
    const { toggle, panel } = this.elements;
    if (!toggle || !panel) {
      return;
    }

    toggle.addEventListener('click', (event) => {
      event.preventDefault();
      const isOpen = toggle.getAttribute('aria-expanded') === 'true';
      this.setOpen(!isOpen);
    });
  },

  setOpen(open) {
    const { toggle, panel } = this.elements;
    if (!toggle || !panel) {
      return;
    }

    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel.classList.toggle('history__panel--open', open);
    Dom.setHidden(panel, !open);

    if (open) {
      this.render();
    }
  },

  load() {
    try {
      const raw = localStorage.getItem(CONFIG.HISTORY_KEY);
      if (!raw) {
        return [];
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  save(entries) {
    localStorage.setItem(CONFIG.HISTORY_KEY, JSON.stringify(entries));
  },

  add(entry) {
    const items = this.load();
    const last = items[0];

    if (
      last &&
      last.from === entry.from &&
      last.to === entry.to &&
      last.amount === entry.amount &&
      last.result === entry.result
    ) {
      return;
    }

    items.unshift(entry);
    const trimmed = items.slice(0, CONFIG.HISTORY_MAX);
    this.save(trimmed);

    if (this.elements.toggle?.getAttribute('aria-expanded') === 'true') {
      this.render();
    }
  },

  render() {
    const { list, empty } = this.elements;
    if (!list) {
      return;
    }

    const items = this.load();
    Dom.clear(list);

    if (items.length === 0) {
      Dom.setHidden(empty, false);
      return;
    }

    Dom.setHidden(empty, true);

    items.forEach((item) => {
      const li = Dom.create('li', 'history__item');
      const main = Dom.create('p', 'history__item-main');
      const amountText = Converter.formatAmount(item.amount, item.from);
      const resultText = Converter.formatAmount(item.result, item.to);
      Dom.setText(main, `${amountText} → ${resultText}`);

      const date = Dom.create('time', 'history__item-date');
      date.setAttribute('datetime', item.timestamp);
      const formatted = new Intl.DateTimeFormat('es-ES', {
        dateStyle: 'short',
        timeStyle: 'short',
      }).format(new Date(item.timestamp));
      Dom.setText(date, formatted);

      li.appendChild(main);
      li.appendChild(date);
      list.appendChild(li);
    });
  },
};
