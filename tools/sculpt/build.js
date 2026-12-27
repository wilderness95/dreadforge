// Modellek készítése: npm run models [név…]   Név nélkül mindet újra faragja, egyszerre annyit, ahány processzormag van.
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { MODELS } from './models.js';
import { writeMesh } from './sculpt.js';
import { thin } from './thin.js';

const KEEP = 0.25; // a háromszögek ekkora része marad meg; nyolcadnál már elmosódik a rab csíkos nadrágja

const [first, ...rest] = process.argv.slice(2);

if (first === '--one') {
  const [name] = rest;
  writeMesh(fileURLToPath(new URL(`../../content/models/${name}.mesh`, import.meta.url)), thin(MODELS[name](), KEEP));
} else {
  const wanted = first ? [first, ...rest] : [''];
  const queue = Object.keys(MODELS).filter((name) => wanted.some((w) => name.includes(w)));
  const next = () => {
    const name = queue.shift();
    if (!name) return;
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), '--one', name], { stdio: 'inherit' });
    child.on('exit', (code) => {
      if (code) process.exitCode = 1;
      next();
    });
  };
  for (let i = 0; i < availableParallelism(); i++) next();
}
