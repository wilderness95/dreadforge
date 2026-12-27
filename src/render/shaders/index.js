// Az összes shader: név -> [vertex, fragment]
import { HEADER } from './common.js';
import * as mesh from './mesh.js';
import * as fullscreen from './fullscreen.js';
import * as rock from './rock.js';
import * as decal from './decal.js';
import * as light from './light.js';
import * as sprite from './sprite.js';
import * as bloom from './bloom.js';
import * as rays from './rays.js';
import * as post from './post.js';

const withDefine = (source, line) => source.replace(HEADER, HEADER + '\n' + line + '\n');

export const SHADERS = {
  mesh: [mesh.vertex, mesh.fragment],
  // az elhalványuló szereplőké; a többi modell gyorsabb nélküle, mert a képpontok eldobása lassítja a videokártyát
  meshFade: [mesh.vertex, withDefine(mesh.fragment, '#define FADE')],
  shadow: [mesh.shadowVertex, mesh.shadowFragment],
  rock0: [fullscreen.vertex, withDefine(rock.fragment, '#define BR 0')],
  rock1: [fullscreen.vertex, withDefine(rock.fragment, '#define BR 1')],
  rock2: [fullscreen.vertex, withDefine(rock.fragment, '#define BR 2')],
  rock3: [fullscreen.vertex, withDefine(rock.fragment, '#define BR 3')],
  decal: [decal.vertex, decal.fragment],
  light: [fullscreen.vertex, light.fragment],
  spr: [sprite.vertex, sprite.fragment],
  bloom: [fullscreen.vertex, bloom.fragment],
  rays: [fullscreen.vertex, rays.fragment],
  post: [fullscreen.vertex, post.fragment],
};
