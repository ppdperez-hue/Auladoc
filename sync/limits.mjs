// Reservas de este perfil, no telemetría ni facturación del proveedor.
const pacific = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
export function budget(saved = {}, now = Date.now()) {
  const { year, month, day } = Object.fromEntries(
    pacific.formatToParts(now).map((p) => [p.type, p.value]),
  );
  const date = [year, month, day].join('-');
  const b = { date, reads: 0, writes: 0, bytes: 0, exhausted: false };
  if (saved.date === date) Object.assign(b, saved);
  else if (saved.date?.slice(0, 7) === date.slice(0, 7)) b.bytes = saved.bytes;
  return b;
}
export function percent(b) {
  return Math.max(b.reads / 50000, b.writes / 20000, b.bytes / (10 * 1024 ** 3)) * 100;
}
export function level(b) {
  const n = percent(b);
  return b.exhausted || n >= 95 ? 95 : n >= 85 ? 85 : n >= 70 ? 70 : 0;
}
export function reserve(saved, action, n = 1, now = Date.now()) {
  const b = budget(saved, now);
  if (!['send', 'pull', 'get'].includes(action) || !Number.isInteger(n) || n < 1 || n > 25)
    throw Error('Reserva inválida');
  // Valores de planificación. Incluyen lecturas auxiliares, reintentos y margen por documento.
  b.reads += action === 'send' ? 18 : action === 'get' ? 4 : n + 1;
  if (action === 'send') b.writes += 3;
  // Estimación de sobres normales. El tamaño observado se agrega al recibir.
  b.bytes += action === 'send' ? 8192 : action === 'get' ? 2048 : n * 1024;
  if (level(b) === 95)
    throw Object.assign(Error('Límite preventivo de este dispositivo'), { code: 'local-limit' });
  return b;
}
