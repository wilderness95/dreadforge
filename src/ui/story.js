// Képes történet a pályák között: egymás után mutatja a képeket a szövegükkel. Szóköz vagy kattintás: tovább, Esc: átugrás.
// A képek és a szövegek: content/story/
import { $ } from '../core/dom.js';
import { focusMenu } from './menu.js';

const box = $('story'),
  images = box.querySelectorAll('img'),
  caption = box.querySelector('p');
const urlOf = (image) => new URL(`../../content/story/${image}`, import.meta.url).href;

let frames = [],
  at = 0,
  timer;

export const isStoryOpen = () => !box.hidden;

export function tellStory(story) {
  if (!story?.length || window.__test) return;
  frames = story;
  $('ov').inert = true; // a mögötte lévő gombokat ne lehessen közben megnyomni
  box.hidden = false;
  images.forEach((image) => image.classList.remove('on'));
  showFrame(0);
}

export function preloadStory(story) {
  for (const { image } of story ?? []) new Image().src = urlOf(image);
}

function closeStory() {
  clearTimeout(timer);
  box.hidden = true;
  $('ov').inert = false;
  focusMenu();
}

function showFrame(i) {
  clearTimeout(timer);
  if (i < 0) return;
  if (i >= frames.length) return closeStory();
  at = i;
  const { image, text, from = [0, 0, 1.02], to = [0, 0, 1.1] } = frames[i],
    [next, last] = i % 2 ? [images[1], images[0]] : [images[0], images[1]];
  next.src = urlOf(image);
  next.classList.add('on');
  last.classList.remove('on');
  // lassú kameramozgás: x, y a kép százalékában, a harmadik a nagyítás
  const place = ([x, y, scale]) => ({ transform: `translate(${x}%, ${y}%) scale(${scale})` });
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
    next.animate([place(from), place(to)], { duration: 14000, fill: 'both', easing: 'ease-out' });
  caption.textContent = text;
  caption.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, delay: 250, fill: 'both' });
  preloadStory(frames.slice(i + 1, i + 2));
  timer = setTimeout(() => showFrame(at + 1), 4500 + text.length * 70);
}

// Igaz, ha a billentyűt a történet elhasználta.
export function storyKey(e) {
  if (!isStoryOpen()) return false;
  e.preventDefault();
  if (e.repeat) return true;
  if (['Space', 'Enter', 'ArrowRight', 'KeyE', 'KeyD'].includes(e.code)) showFrame(at + 1);
  else if (['ArrowLeft', 'KeyA'].includes(e.code)) showFrame(at - 1);
  else if (['Escape', 'KeyP'].includes(e.code)) closeStory();
  return true;
}

box.onclick = () => showFrame(at + 1);
box.querySelector('button').onclick = (e) => {
  e.stopPropagation();
  closeStory();
};
