// A térkép ellenőrző összege: ebből derül ki, ha a pályát a mentés vagy a játéknapló készülte óta átírták.
export function mapSum({ map }) {
  let sum = 0;
  for (const sign of map.replace(/\s/g, '')) sum = (sum * 31 + sign.charCodeAt(0)) | 0;
  return sum;
}
