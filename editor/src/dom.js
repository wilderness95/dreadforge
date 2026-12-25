// Rövidítés HTML-elemek építéséhez: h('button', { class: 'x', onclick }, 'szöveg', másikElem)
export function h(tag, props = {}, ...children) {
  const element = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith('on')) element.addEventListener(key.slice(2), value);
    else if (key in element && key !== 'list') element[key] = value;
    else element.setAttribute(key === 'class' ? 'class' : key, value);
  }
  if (props.class) element.className = props.class;
  element.append(...children.flat().filter((child) => child !== null && child !== undefined && child !== false));
  return element;
}

export const $ = (id) => document.getElementById(id);

const ICONS = {
  select: '<path d="M5 3l14 9-6 1.4L10 20z"/>',
  brush: '<path d="M20 4c-3-1-9 5-11 8l3 3c3-2 9-8 8-11zM8 13c-3 0-3 4-6 5 3 3 9 2 9-2z"/>',
  eraser: '<path d="M14 4l6 6-9 9H7l-4-4zM12 21h9v-2h-7z"/>',
  rect: '<path d="M4 5h16v14H4zM6 7v10h12V7z" fill-rule="evenodd"/>',
  fill: '<path d="M10 3l9 9-8 8-8-8 6-6-1-1zM20 15c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .500-2 2-4z"/>',
  picker: '<path d="M20 4a3 3 0 0 0-4 0l-3 3-1-1-2 2 6 6 2-2-1-1 3-3a3 3 0 0 0 0-4zM11 10l-7 7v3h3l7-7z"/>',
  hand: '<path d="M8 12V5a1.5 1.5 0 0 1 3 0v5-6a1.5 1.5 0 0 1 3 0v6-5a1.5 1.5 0 0 1 3 0v6-3a1.5 1.5 0 0 1 3 0v7c0 4-3 6-6 6-4 0-5-2-9-8 1-2 2-1 3 1z"/>',
  trial: '<path d="M5 3v18l15-9z"/>',
  undo: '<path d="M9 5L3 10l6 5v-3h5a3.5 3.5 0 0 1 0 7H8v2h6a5.5 5.5 0 0 0 0-13H9z"/>',
  redo: '<path d="M15 5l6 5-6 5v-3h-5a3.5 3.5 0 0 0 0 7h6v2h-6a5.5 5.5 0 0 1 0-13h5z"/>',
  light: '<path d="M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2zM9 19h6v2H9z"/>',
  grid: '<path d="M3 3h18v18H3zM5 5v4h4V5zm6 0v4h4V5zm6 0v4h2V5zM5 11v4h4v-4zm6 0v4h4v-4zm6 0v4h2v-4zM5 17v2h4v-2zm6 0v2h4v-2zm6 0v2h2v-2z" fill-rule="evenodd"/>',
  signs: '<path d="M5 4h14v4h-2V6h-4v12h2v2H9v-2h2V6H7v2H5z"/>',
  links:
    '<path d="M10 7H7a5 5 0 0 0 0 10h3v-2H7a3 3 0 0 1 0-6h3zM14 7h3a5 5 0 0 1 0 10h-3v-2h3a3 3 0 0 0 0-6h-3zM8 11h8v2H8z"/>',
  problems: '<path d="M12 3l10 18H2zM11 9v6h2V9zm0 7.500v2h2v-2z" fill-rule="evenodd"/>',
  fit: '<path d="M3 3h7v2H5v5H3zM14 3h7v7h-2V5h-5zM3 14h2v5h5v2H3zM19 14h2v7h-7v-2h5z"/>',
};

export function icon(name) {
  const box = document.createElement('span');
  box.className = 'icon';
  box.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICONS[name] ?? ''}</svg>`;
  return box;
}

/* ---------- üzenet, kérdés ---------- */

let timer;
export function toast(text, kind = '') {
  const box = $('toast');
  box.textContent = text;
  box.className = kind;
  box.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (box.hidden = true), kind === 'error' ? 8000 : 3000);
}

// Ablak a saját tartalmával. A build(close) adja a tartalmát; az eredmény, amivel a close-t hívták (Esc: null).
export function dialog(title, build) {
  return new Promise((resolve) => {
    const box = h('dialog', { class: 'dialog' });
    let result = null;
    const close = (value = null) => {
      result = value;
      box.close();
    };
    box.append(h('h2', {}, title), ...[build(close)].flat());
    box.addEventListener('close', () => {
      box.remove();
      resolve(result);
    });
    document.body.append(box);
    box.showModal();
    box.scrollTop = 0; // a fókusz a lenti gombra ugrik, a szöveg eleje látsszon
  });
}

// answers: { érték: felirat }, az első az ajánlott
export const ask = (title, text, answers) =>
  dialog(title, (close) => [
    h('p', {}, text),
    h(
      'div',
      { class: 'row end' },
      Object.entries(answers).map(([value, label], i) =>
        h('button', { class: i ? '' : 'main', onclick: () => close(value) }, label),
      ),
    ),
  ]);

export const capital = (text) => text[0].toUpperCase() + text.slice(1);
