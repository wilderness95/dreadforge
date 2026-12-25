// Elemek építése: h('button', { class: 'x', onclick }, 'szöveg', másikElem). Az svg ugyanez rajzelemekhez.
const build = (element, props, children) => {
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith('on')) element.addEventListener(key.slice(2), value);
    else element.setAttribute(key, value === true ? '' : value);
  }
  element.append(
    ...children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false),
  );
  return element;
};

export const h = (tag, props = {}, ...children) => build(document.createElement(tag), props, children);
export const svg = (tag, props = {}, ...children) =>
  build(document.createElementNS('http://www.w3.org/2000/svg', tag), props, children);
export const $ = (id) => document.getElementById(id);

// Újrarajzolás úgy, hogy a fókusz és a kinyitott részek a helyükön maradjanak. Az azonosítójukról ismeri meg őket.
export function redraw(draw) {
  const focused = document.activeElement?.id,
    unfolded = [...document.querySelectorAll('details[open]')].map(({ id }) => id);
  $('tip').hidden = true;
  draw();
  for (const id of unfolded) $(id)?.setAttribute('open', '');
  if (focused) $(focused)?.focus({ preventScroll: true });
}

/* ---------- buborék a mutató vagy a fókusz mellett ---------- */

// lines: [[érték, mi az], …]; az első sor a címe
export function tipFor(element, title, lines) {
  const show = (x, y) => {
    const tip = $('tip');
    tip.replaceChildren(
      h('b', {}, title),
      ...lines().map(([value, what]) => h('div', {}, h('strong', {}, value), ' ', what)),
    );
    tip.hidden = false;
    const { width, height } = tip.getBoundingClientRect();
    tip.style.left = `${Math.min(x + 14, innerWidth - width - 8)}px`;
    tip.style.top = `${y + 18 + height > innerHeight ? y - height - 10 : y + 18}px`;
  };
  const hide = () => ($('tip').hidden = true);
  element.addEventListener('pointermove', (e) => show(e.clientX, e.clientY));
  element.addEventListener('pointerleave', hide);
  element.addEventListener('focus', () => {
    if (!element.matches(':focus-visible')) return; // kattintásra a mutatónál jelenik meg
    const { left, bottom } = element.getBoundingClientRect();
    show(left, bottom - 14);
  });
  element.addEventListener('blur', hide);
  return element;
}
