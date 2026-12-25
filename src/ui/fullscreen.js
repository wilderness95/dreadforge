// Teljes képernyő. Ahol lehet, az Esc ilyenkor is a szünetmenüt nyitja; kilépni az Esc nyomva tartásával lehet.
import { refreshMenu } from './menu.js';

export const isFullscreen = () => !!document.fullscreenElement;

export async function toggleFullscreen() {
  try {
    if (isFullscreen()) return await document.exitFullscreen();
    await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await navigator.keyboard?.lock?.(['Escape']);
  } catch {}
}

addEventListener('fullscreenchange', refreshMenu);
