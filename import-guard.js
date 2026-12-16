'use strict';
// Sólo se inspeccionan metadatos. SheetJS sigue siendo el lector de la planilla.
function inspectWorkbook(buffer) {
  const view = new DataView(buffer);
  const u16 = (pos) => view.getUint16(pos, true);
  const u32 = (pos) => view.getUint32(pos, true);
  const size = buffer.byteLength;
  const bad =
    'El XLSX está incompleto o no es compatible. Guardá una copia nueva desde la planilla original.';
  let end = size - 22;
  const min = Math.max(0, end - 65535);
  for (; end >= min; end--) {
    if (u32(end) === 0x06054b50 && end + 22 + u16(end + 20) === size) break;
  }
  required(end >= min && !u16(end + 4) && !u16(end + 6), bad);
  const count = u16(end + 10),
    directory = u32(end + 16);
  required(
    count > 0 &&
      count === u16(end + 8) &&
      directory + u32(end + 12) === end &&
      u32(0) === 0x04034b50,
    bad,
  );
  required(
    count <= 1024,
    'El XLSX supera las 1.024 entradas internas. Exportá solo la hoja necesaria.',
  );
  const names = new Set(),
    text = new TextDecoder();
  let pos = directory,
    total = 0;
  for (let i = 0; i < count; i++) {
    required(pos + 46 <= end && u32(pos) === 0x02014b50, bad);
    const nameLength = u16(pos + 28),
      next = pos + 46 + nameLength + u16(pos + 30) + u16(pos + 32);
    const offset = u32(pos + 42),
      compressed = u32(pos + 20),
      bytes = u32(pos + 24),
      flags = u16(pos + 8),
      method = u16(pos + 10);
    required(
      next <= end && nameLength > 0 && offset + 30 <= directory && u32(offset) === 0x04034b50,
      bad,
    );
    required(
      !(flags & 1) &&
        (method === 0 || method === 8) &&
        flags === u16(offset + 6) &&
        method === u16(offset + 8),
      bad,
    );
    const payload = offset + 30 + u16(offset + 26) + u16(offset + 28);
    required(nameLength === u16(offset + 26) && payload + compressed <= directory, bad);
    if (!(flags & 8)) required(bytes === u32(offset + 22) && compressed === u32(offset + 18), bad);
    if (method === 0) required(bytes === compressed, bad);
    total += bytes;
    required(
      total <= 50 * 1024 * 1024,
      'El XLSX declara más de 50 MiB descomprimidos. Dividí la planilla.',
    );
    const name = text.decode(new Uint8Array(buffer, pos + 46, nameLength));
    required(
      name === text.decode(new Uint8Array(buffer, offset + 30, nameLength)) && !names.has(name),
      bad,
    );
    names.add(name);
    pos = next;
  }
  required(pos === end && names.has('[Content_Types].xml') && names.has('xl/workbook.xml'), bad);
}
async function readSpreadsheet(file) {
  required(
    file && file.size > 0 && file.size <= 5000000,
    'Archivo vacío, inválido o mayor a 5 MB.',
  );
  const workbook = /\.xlsx$/i.test(file.name);
  required(workbook || /\.csv$/i.test(file.name), 'Seleccioná una planilla XLSX o CSV.');
  const bytes = await file.arrayBuffer();
  if (workbook) inspectWorkbook(bytes);
  else {
    // Limitar el CSV a texto. Conservar la detección de separadores y los ceros a la izquierda.
    const a = new Uint8Array(bytes);
    const enc =
      a[0] === 255 && a[1] === 254
        ? 'utf-16le'
        : a[0] === 254 && a[1] === 255
          ? 'utf-16be'
          : 'utf-8';
    const text = new TextDecoder(enc).decode(a);
    required(
      text.trim() && !/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text),
      'El CSV debe contener texto. Revisá el formato o volvé a exportarlo.',
    );
    return text;
  }
  return bytes;
}
function verifyEnvelope(p) {
  const fail = 'Copia cifrada incompatible o incompleta.';
  required(p?.app === 'AulaDoc-encrypted' && p.version === 1, fail);
  required(
    typeof p.salt === 'string' &&
      p.salt.length === 24 &&
      typeof p.iv === 'string' &&
      p.iv.length === 16,
    fail,
  );
  required(typeof p.data === 'string' && p.data.length >= 24 && p.data.length % 4 === 0, fail);
  try {
    const salt = from64(p.salt),
      iv = from64(p.iv);
    required(
      salt.length === 16 && iv.length === 12 && bytes64(salt) === p.salt && bytes64(iv) === p.iv,
      fail,
    );
    return { salt, iv };
  } catch {
    throw Error(fail);
  }
}
