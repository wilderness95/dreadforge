// Beviteli mezők, amelyek egy értékhez vannak kötve: { element, sync }. A sync() frissíti a mezőt, ha kívülről változott;
// amit épp gépelnek, ahhoz nem nyúl.
import { h } from '../dom.js';

const isBusy = (input) => document.activeElement === input;
const labeled = (label, ...inputs) => h('label', { class: 'field' }, h('span', {}, label), ...inputs);
const setValue = (input, value) => {
  if (!isBusy(input) && input.value !== String(value)) input.value = value;
};

export function textField(label, get, set, { multiline = false, placeholder = '' } = {}) {
  const input = h(multiline ? 'textarea' : 'input', { placeholder, oninput: () => set(input.value) });
  const sync = () => setValue(input, get());
  sync();
  return { element: labeled(label, input), sync };
}

export function numberField(label, get, set, { min, max, step = 1 }) {
  const read = (input) => {
    const value = parseFloat(input.value);
    if (Number.isFinite(value)) set(value);
    sync();
  };
  const slider = h('input', { type: 'range', min, max, step, oninput: () => read(slider) }),
    box = h('input', { type: 'number', step, oninput: () => read(box), onblur: () => sync() });
  const sync = () => {
    const value = Math.round(get() * 1000) / 1000;
    slider.value = value;
    setValue(box, value);
  };
  sync();
  return { element: labeled(label, h('div', { class: 'pair' }, slider, box)), sync };
}

// Csak szám, csúszka nélkül.
export function smallNumber(label, get, set) {
  const input = h('input', {
    type: 'number',
    step: 1,
    oninput: () => Number.isFinite(input.valueAsNumber) && set(input.valueAsNumber),
  });
  const sync = () => setValue(input, Math.round(get() * 10) / 10);
  sync();
  return { element: labeled(label, input), sync };
}

// options: szövegek; az érték a sorszámuk, vagy { value, name } párok
export function choiceField(label, options, get, set) {
  const list = options.map((option, i) => (typeof option === 'string' ? { value: i, name: option } : option));
  const input = h(
    'select',
    { onchange: () => set(list[input.selectedIndex].value) },
    list.map(({ name }) => h('option', {}, name)),
  );
  const sync = () =>
    (input.selectedIndex = Math.max(
      0,
      list.findIndex(({ value }) => value === get()),
    ));
  sync();
  return { element: labeled(label, input), sync };
}

const toHex = (color) => '#' + color.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');

export function colorField(label, get, set) {
  const input = h('input', {
    type: 'color',
    oninput: () => set([1, 3, 5].map((i) => parseInt(input.value.slice(i, i + 2), 16))),
  });
  const sync = () => (input.value = toHex(get()));
  sync();
  return { element: labeled(label, input), sync };
}

export function checkField(label, get, set) {
  const input = h('input', { type: 'checkbox', onchange: () => set(input.checked) });
  const sync = () => (input.checked = get());
  sync();
  return { element: h('label', { class: 'check' }, input, label), sync };
}

export const button = (label, onclick, props = {}) => ({
  element: h('button', { type: 'button', onclick, ...props }, label),
  sync() {},
});

// Több mező egymás mellett vagy alatt, egyetlen vezérlőként.
export const group = (className, ...controls) => {
  const list = controls.flat().filter(Boolean);
  return {
    element: h(
      'div',
      { class: className },
      list.map(({ element }) => element),
    ),
    sync: () => list.forEach(({ sync }) => sync()),
  };
};
