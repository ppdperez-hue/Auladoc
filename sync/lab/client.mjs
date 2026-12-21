export function loopback() {
  if (location.hostname !== '127.0.0.1' || !document.querySelector('meta[name="auladoc-lab"]'))
    throw Error('Sólo laboratorio');
  const call =
    (method) =>
    async (...args) => {
      let r;
      try {
        r = await fetch('/Auladoc/lab-api', {
          method: 'POST',
          redirect: 'error',
          credentials: 'omit',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ method, args }),
          signal: AbortSignal.timeout(15000),
        });
      } catch {
        throw Object.assign(Error('Transporte no disponible'), { code: 'unavailable' });
      }
      if (!r.ok) throw Error('Solicitud rechazada por el simulador');
      return r.json();
    };
  return {
    owner: 'demo-docente',
    claimProfile: call('claimProfile'),
    compareAndSet: call('compareAndSet'),
    get: call('get'),
    pull: call('pull'),
  };
}
