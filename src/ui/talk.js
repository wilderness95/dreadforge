// A párbeszéd panelje a kép alján: ki beszél, mit mond, van-e folytatás.
import { withKeys } from '../core/bindings.js';
import { $ } from '../core/dom.js';

const panel = $('talk'),
  [name, text, more] = panel.children;

export function showTalk(who, line, hasMore) {
  name.textContent = who;
  text.textContent = withKeys(line);
  more.className = hasMore ? '' : 'last';
  panel.hidden = false;
  $('msg').hidden = true;
}

export const hideTalk = () => (panel.hidden = true);
