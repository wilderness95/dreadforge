// A content/levels/index.js olvasása és írása: melyik pálya, milyen sorrendben kerül a játékba.
export const LEVEL_FILE = /^\d\d-[a-z0-9]+(-[a-z0-9]+)*\.js$/;

export function readOrder(text) {
  const files = Object.fromEntries(
    [...text.matchAll(/import\s+(\w+)\s+from\s+'\.\/([^']+)'/g)].map(([, name, file]) => [name, file]),
  );
  const list = /LEVELS\s*=\s*\[([^\]]*)\]/.exec(text)?.[1] ?? '';
  return list
    .split(',')
    .map((name) => files[name.trim()])
    .filter(Boolean);
}

export function orderText(files) {
  const names = files.map(nameOf);
  names.forEach((name, i) => {
    if (names.indexOf(name) < i) names[i] = name + (i + 1);
  });
  const list = `export const LEVELS = [${names.join(', ')}];`;
  return [
    '// A pályák sorrendje. Új pálya: új fájl ide, és egy sor a listába.',
    ...files.map((file, i) => `import ${names[i]} from './${file}';`),
    '',
    list.length > 120 ? `export const LEVELS = [\n${names.map((name) => `  ${name},`).join('\n')}\n];` : list,
    '',
  ].join('\n');
}

// '02-regi-tarna.js' -> regiTarna
function nameOf(file) {
  const words = file.replace(/^\d\d-|\.js$/g, '').split('-');
  const name = words.map((word, i) => (i ? word[0].toUpperCase() + word.slice(1) : word)).join('');
  return /^[a-z]/.test(name) && !RESERVED.has(name) ? name : 'palya' + name[0].toUpperCase() + name.slice(1);
}

const RESERVED = new Set(
  'break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof let new null return static super switch this throw true try typeof var void while with yield await'.split(
    ' ',
  ),
);

// 'Az új tárna' -> '04-az-uj-tarna.js'
export function fileNameFor(name, taken) {
  const slug =
    name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/^[ivxl]+\.\s*/, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40)
      .replace(/-$/, '') || 'palya';
  const next = Math.min(99, Math.max(0, ...taken.map((file) => parseInt(file) || 0)) + 1);
  const number = String(next).padStart(2, '0');
  for (let i = 1; ; i++) {
    const file = `${number}-${slug}${i > 1 ? '-' + i : ''}.js`;
    if (!taken.includes(file)) return file;
  }
}
