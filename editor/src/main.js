// A pályaszerkesztő belépési pontja.
import { $ } from './dom.js';
import { openFirst } from './files.js';
import { startInspector } from './panels/inspector.js';
import { startPalette } from './panels/palette.js';
import { startTop } from './panels/top.js';
import { startStage } from './view/stage.js';

async function start() {
  startPalette();
  startTop();
  startInspector();
  await startStage((share) => {
    $('loadText').textContent = `Betöltés… ${Math.round(share * 100)}%`;
    $('loadBar').value = share;
  });
  await openFirst();
  $('loading').remove();
}

start().catch((error) => {
  console.error(error);
  $('loading').textContent = 'Nem sikerült elindítani a szerkesztőt: ' + error.message;
});
