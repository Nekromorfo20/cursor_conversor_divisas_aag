const Dom = {
  create(tag, className, text) {
    const el = document.createElement(tag);
    if (className) {
      el.className = className;
    }
    if (text !== undefined && text !== null) {
      el.textContent = String(text);
    }
    return el;
  },

  clear(element) {
    while (element.firstChild) {
      element.removeChild(element.firstChild);
    }
  },

  setHidden(element, hidden) {
    if (hidden) {
      element.setAttribute('hidden', '');
    } else {
      element.removeAttribute('hidden');
    }
  },

  setText(element, text) {
    element.textContent = text;
  },
};
