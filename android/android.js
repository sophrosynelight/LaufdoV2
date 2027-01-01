// Nur im APK: verbindet die Web-App mit Android (Speichern unter, geteilte Dateien)
(() => {
  const A = window.LaufdoAndroid; if (!A) return; let warte = null, fn = null;
  window.laufdoZiel = ok => { const w = warte; warte = null; w?.(ok); };
  window.showSaveFilePicker = o => new Promise((a, b) => {
    warte = ok => ok ? a({ createWritable: async () => ({
      write: async blob => { const T = 300000; for (let i = 0; i < blob.size; i += T) { const u = new Uint8Array(await blob.slice(i, i + T).arrayBuffer()); let s = ''; for (let j = 0; j < u.length; j += 8192) s += String.fromCharCode(...u.subarray(j, j + 8192)); if (!A.schreibe(btoa(s))) throw new Error('Die Datei konnte nicht geschrieben werden.'); } },
      close: async () => { if (!A.fertig()) throw new Error('Die Datei konnte nicht abgeschlossen werden.'); } }) }) : b(new DOMException('Abgebrochen', 'AbortError'));
    A.speichern(o.suggestedName, Object.keys(o.types?.[0]?.accept || {})[0] || 'application/octet-stream');
  });
  Object.defineProperty(navigator, 'wakeLock', { configurable: true, value: { request: async () => { A.wach(true); return { release: async () => A.wach(false) }; } } });
  const hole = () => { if (!fn) return; const l = JSON.parse(A.eingang()); if (l.length) fn({ files: l.map(x => ({ getFile: async () => { const r = await fetch('/eingang/' + x.n); return new File([r.ok ? await r.blob() : ''], x.name); } })) }); };
  Object.defineProperty(window, 'launchQueue', { configurable: true, value: { setConsumer: f => { fn = f; hole(); } } }); addEventListener('laufdo-eingang', hole);
})();
