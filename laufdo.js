// Laufdo. Jeder Abschnitt «===== name.js =====» ist ein eigener Programmteil.
'use strict';
(async () => {
const T = {};

// ===== arten.js =====
T.arten = (() => {
// Aktivitätsarten aus den FIT-Feldern sport und sub_sport. Unbekanntes bekommt den Namen des Uhrprofils.
const SPORT = { 0: 'Andere', 1: 'Laufen', 2: 'Radfahren', 3: 'Wechselzone', 4: 'Fitnessgerät', 5: 'Schwimmen', 6: 'Basketball', 7: 'Fussball', 8: 'Tennis', 9: 'American Football', 10: 'Training', 11: 'Gehen', 12: 'Langlauf', 13: 'Ski alpin', 14: 'Snowboard', 15: 'Rudern', 16: 'Bergsteigen', 17: 'Wandern', 18: 'Multisport', 19: 'Paddeln', 20: 'Fliegen', 21: 'E-Bike', 22: 'Motorrad', 23: 'Bootfahren', 24: 'Autofahren', 25: 'Golf', 26: 'Hängegleiten', 27: 'Reiten', 28: 'Jagen', 29: 'Fischen', 30: 'Inlineskating', 31: 'Klettern', 32: 'Segeln', 33: 'Eislaufen', 34: 'Fallschirmspringen', 35: 'Schneeschuhwandern', 36: 'Motorschlitten', 37: 'Stand-up-Paddling', 38: 'Surfen', 39: 'Wakeboard', 40: 'Wasserski', 41: 'Kajak', 42: 'Rafting', 43: 'Windsurfen', 44: 'Kitesurfen', 47: 'Boxen', 48: 'Treppensteigen', 53: 'Tauchen', 62: 'HIIT', 64: 'Racketsport', 67: 'Meditation' };
const SUB = { '1/1': 'Laufband', '1/2': 'Laufen', '1/3': 'Trailrunning', '1/4': 'Bahnlauf', '1/45': 'Indoor-Laufen', '1/58': 'Virtueller Lauf', '1/59': 'Hindernislauf', '1/67': 'Ultralauf', '2/5': 'Spinning', '2/6': 'Indoor-Rad', '2/7': 'Rennrad', '2/8': 'Mountainbike', '2/9': 'Downhill', '2/10': 'Liegerad', '2/11': 'Radquer', '2/13': 'Bahnrad', '2/28': 'E-Bike', '2/29': 'BMX', '2/46': 'Gravelbike', '2/47': 'E-Mountainbike', '2/48': 'Pendeln mit Velo', '2/58': 'Virtuelles Rad', '4/14': 'Rudergerät', '4/15': 'Crosstrainer', '4/16': 'Stepper', '5/17': 'Schwimmen Bahn', '5/18': 'Schwimmen Freiwasser', '10/19': 'Beweglichkeit', '10/20': 'Krafttraining', '10/26': 'Cardio', '10/43': 'Yoga', '10/44': 'Pilates', '10/62': 'Atemübung', '10/70': 'HIIT', '11/27': 'Indoor-Gehen', '11/31': 'Walking', '12/42': 'Langlauf Skating', '13/37': 'Skitour', '14/37': 'Splitboard-Tour', '15/14': 'Rudergerät', '31/68': 'Indoor-Klettern', '31/69': 'Bouldern' };
const FAM = { 1: 'L', 2: 'R', 21: 'R', 5: 'S', 11: 'W', 16: 'W', 17: 'W', 35: 'W' };
// Standardnamen der Uhrprofile: Sie beschreiben dieselbe Art wie der Sport selbst
const NORM = new Set(['laufen', 'lauf', 'run', 'running', 'outdoorlauf', 'strassenlauf', 'straßenlauf', 'radfahren', 'rad', 'velo', 'bike', 'ride', 'cycling', 'radfahrenoutdoor', 'wandern', 'hike', 'hiking', 'wanderung', 'gehen', 'walk', 'walking', 'spazieren', 'schwimmen', 'swim', 'andere', 'other', 'training', 'aktivität', 'activity']);
const glatt = s => s.toLowerCase().replace(/[^a-zäöüß]/g, '');
const MIT_SCHUH = 'LW';
function artAus(sport, sub, profil = '') {
  const fam = FAM[sport] || 'X', fest = SUB[sport + '/' + sub];
  if (fest) return { art: fest, fam };
  const p = profil.trim().slice(0, 40);
  if (p && !NORM.has(glatt(p)) && glatt(p) !== glatt(SPORT[sport] || '')) return { art: p, fam };
  return { art: SPORT[sport] || p || 'Sportart ' + sport, fam };
}
const ALLE_NAMEN = [...new Set([...Object.values(SPORT), ...Object.values(SUB)])].sort((a, b) => a.localeCompare(b, 'de'));
const FN = {}; for (const [k, n] of Object.entries(SPORT)) FN[n] = FAM[k] || 'X'; for (const [k, n] of Object.entries(SUB)) FN[n] = FAM[k.split('/')[0]] || 'X';
const famVon = (name, sonst) => FN[name] || sonst;

return { MIT_SCHUH, artAus, ALLE_NAMEN, famVon };
})();

// ===== fit.js =====
T.fit = (() => {
// FIT-Dateien lesen und auswerten. Keine Abhängigkeiten, läuft vollständig auf dem Gerät.
const { artAus } = T.arten;
const EPOCHE = 631065600;
const REC = new Set([253, 0, 1, 2, 3, 4, 5, 6, 7, 13, 39, 41, 53, 73, 78, 83, 84, 85, 136, 144, 146, 147]);
const WILL = new Set([0, 3, 12, 18, 19, 20, 34, 140]);
const GR = [1, 1, 1, 2, 2, 4, 4, 1, 4, 8, 1, 2, 4, 1, 8, 8, 8];

function wert(dv, p, size, bt, le) {
  const t = bt & 31, g = GR[t] || 1;
  if (t === 7) { let s = []; for (let i = 0; i < size; i++) { const c = dv.getUint8(p + i); if (!c) break; s.push(c); } return new TextDecoder().decode(new Uint8Array(s)); }
  const n = Math.floor(size / g), out = [];
  for (let i = 0; i < n; i++) {
    const q = p + i * g; let v;
    switch (t) {
      case 1: v = dv.getInt8(q); if (v === 127) v = null; break;
      case 3: v = dv.getInt16(q, le); if (v === 32767) v = null; break;
      case 4: case 11: v = dv.getUint16(q, le); if (v === 65535) v = null; break;
      case 5: v = dv.getInt32(q, le); if (v === 2147483647) v = null; break;
      case 6: case 12: v = dv.getUint32(q, le); if (v === 4294967295) v = null; break;
      case 8: v = dv.getFloat32(q, le); if (!Number.isFinite(v)) v = null; break;
      case 9: v = dv.getFloat64(q, le); if (!Number.isFinite(v)) v = null; break;
      case 14: v = Number(dv.getBigInt64(q, le)); break;
      case 15: case 16: v = Number(dv.getBigUint64(q, le)); break;
      default: v = dv.getUint8(q); if (v === 255) v = null;
    }
    out.push(v);
  }
  return n === 1 ? out[0] : n ? out : null;
}

function lies(buf) {
  const dv = new DataView(buf), L = buf.byteLength, M = {}; for (const k of WILL) M[k] = [];
  let p = 0, abgebrochen = false;
  if (L < 14 || dv.getUint32(8, true) !== 0x5449462e) throw new Error('Das ist keine FIT-Datei.');
  while (p + 12 < L && dv.getUint32(p + 8, true) === 0x5449462e) {
    const kopf = dv.getUint8(p), ende = Math.min(L, p + kopf + dv.getUint32(p + 4, true)), soll = p + kopf + dv.getUint32(p + 4, true), defs = []; let ts = null; p += kopf;
    try {
      while (p < ende) {
        const h = dv.getUint8(p++);
        if (!(h & 0x80) && (h & 0x40)) {
          const le = dv.getUint8(p + 1) !== 1, nr = dv.getUint16(p + 2, le), n = dv.getUint8(p + 4), f = []; p += 5; let sz = 0;
          for (let i = 0; i < n; i++, p += 3) { const s = dv.getUint8(p + 1); f.push([dv.getUint8(p), s, dv.getUint8(p + 2), sz]); sz += s; }
          if (h & 0x20) { const m = dv.getUint8(p++); for (let i = 0; i < m; i++, p += 3) sz += dv.getUint8(p + 1); }
          defs[h & 15] = { nr, le, sz, f: nr === 20 ? f.filter(x => REC.has(x[0])) : f, t: f.find(x => x[0] === 253) }; continue;
        }
        const komp = h & 0x80, d = defs[komp ? (h >> 5) & 3 : h & 15]; if (!d) throw new RangeError('Aufbau');
        if (p + d.sz > L) throw new RangeError('Ende');
        if (komp && ts != null) { const o = h & 31; ts = (ts - (ts & 31)) + o + (o < (ts & 31) ? 32 : 0); }
        if (WILL.has(d.nr)) { const o = {}; for (const [k, s, bt, off] of d.f) o[k] = wert(dv, p + off, s, bt, d.le); if (komp && ts != null) o[253] = ts; else if (o[253] != null) ts = o[253]; M[d.nr].push(o); }
        else if (!komp && d.t) { const v = wert(dv, p + d.t[3], d.t[1], d.t[2], d.le); if (v != null) ts = v; }
        p += d.sz;
      }
    } catch (e) { if (!(e instanceof RangeError)) throw e; abgebrochen = true; break; }
    if (soll > L) abgebrochen = true;
    p = ende + 2;
  }
  M.abgebrochen = abgebrochen; return M;
}

const da = v => v != null && !Number.isNaN(v);
const mittel = a => { let s = 0, n = 0; for (const v of a) if (da(v)) { s += v; n++; } return n ? s / n : null; };
const rd = (v, n = 0) => da(v) ? +v.toFixed(n) : null;
const grad = v => v * 180 / 2147483648;
function meter(a, b, c, d) { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); }
const tempo = r => da(r[73]) ? r[73] / 1000 : da(r[6]) ? r[6] / 1000 : null;
const hoehe = r => da(r[78]) ? r[78] / 5 - 500 : da(r[2]) ? r[2] / 5 - 500 : null;
const zwei = n => String(n).padStart(2, '0');

const gpsTempo = q => { let s = 0, z = 0; for (let i = 1; i < q.length; i++) { const a = q[i - 1], b = q[i], dt = b[253] - a[253]; if (!da(a[0]) || !da(b[0]) || dt > 10) continue; s += meter(grad(a[0]), grad(a[1]), grad(b[0]), grad(b[1])); z += dt; } return z ? s / z : null; };

// Liefert pro Sitzung in der Datei eine Aktivität (Multisport-Dateien enthalten mehrere)
function auswerten(M) {
  if (M[0][0] && da(M[0][0][0]) && M[0][0][0] !== 4) throw new Error('Die FIT-Datei enthält keine Aktivität (z. B. Training, Strecke oder Einstellungen).');
  const R = M[20]; let S = M[18].filter(s => s[2] != null);
  if (!S.length) { if (!R.length) throw new Error('Die Datei enthält keine Messwerte.'); const e = R.at(-1); S = [{ 2: R[0][253], 7: (e[253] - R[0][253]) * 1000, 8: (e[253] - R[0][253]) * 1000, 9: e[5], 5: M[12][0]?.[0] ?? 0, 6: M[12][0]?.[1] ?? 0, 253: e[253], notfall: 1 }]; }
  const A = M[34][0], gew = M[3][0]?.[4] ? M[3][0][4] / 10 : null, v2 = M[140].find(x => x[7])?.[7];
  return S.map(s => {
    const t0 = s[2], t1 = t0 + Math.ceil((s[7] || s[8] || 0) / 1000), rs = S.length > 1 ? R.filter(r => r[253] >= t0 && r[253] <= t1) : R, ls = S.length > 1 ? M[19].filter(l => l[2] >= t0 - 1 && l[2] < t1) : M[19];
    const utc = t0 + EPOCHE; let off = A && da(A[5]) && da(A[253]) ? Math.round((A[5] - A[253]) / 900) * 900 : null;
    if (off == null || Math.abs(off) > 50400) off = -new Date(utc * 1000).getTimezoneOffset() * 60;
    const d = new Date((utc + off) * 1000), id = `${d.getUTCFullYear()}${zwei(d.getUTCMonth() + 1)}${zwei(d.getUTCDate())}-${zwei(d.getUTCHours())}${zwei(d.getUTCMinutes())}`;
    const sport = s[5] ?? 0, sub = s[6] ?? 0, profil = [s[110], M[12][0]?.[3]].find(x => typeof x === 'string' && x && !/^\d{4}-\d\d-\d\d/.test(x)) || '';
    const { art, fam } = artAus(sport, sub, profil), kf = fam === 'R' || fam === 'S' ? 1 : 2, hin = [];
    const b = new Map(); for (const r of rs) { const k = Math.floor((r[253] - t0) / 60); if (k < 0) continue; b.has(k) ? b.get(k).push(r) : b.set(k, [r]); }
    const nm = b.size ? Math.max(...b.keys()) + 1 : 0, je = fn => Array.from({ length: nm }, (_, i) => b.has(i) ? fn(b.get(i)) : null);
    // Puls: Zeigt die Uhr etwas anderes als der Brustgurt (Feld 144), gilt der Gurt
    const beide = rs.filter(r => da(r[3]) && da(r[144])), gurt = beide.length > 60 && beide.filter(r => r[3] !== r[144]).length / beide.length > .2, pf = gurt ? 144 : 3;
    if (gurt) hin.push('Die Uhr zeigte den Puls vom Handgelenk. Angezeigt wird hier der Puls vom Brustgurt' + (rs.filter(r => da(r[144])).length < rs.length * .95 ? ', solange er verbunden war.' : '.'));
    const P = rs.map(r => r[pf]).filter(da), km = da(s[9]) ? s[9] / 100000 : rs.length && da(rs.at(-1)[5]) ? rs.at(-1)[5] / 100000 : 0, t = (s[8] ?? s[7] ?? 0) / 60000;
    const o = { id, utc, sport, sub, profil, art0: art, fam, km: km > .005 ? rd(km, 2) : null, t: rd(t, 1), tg: rd((s[7] ?? s[8] ?? 0) / 60000, 1) };
    const setz = (k, v) => { if (da(v)) o[k] = v; };
    setz('p', gurt || !da(s[16]) ? rd(mittel(P)) : s[16]); setz('px', gurt || !da(s[17]) ? (P.length ? P.reduce((a, b) => Math.max(a, b)) : null) : s[17]);
    setz('auf', s[22]); setz('ab', s[23]);
    if (da(s[18]) && s[18] > 0) o.kad = rd((s[18] + (s[92] || 0) / 128) * kf);
    if (fam === 'L') { setz('bk', s[91] ? s[91] / 10 : null); setz('osz', s[89] ? s[89] / 100 : null); setz('vr', s[132] ? s[132] / 100 : null); setz('sl', s[134] ? rd(s[134] / 10000, 2) : null); setz('bal', s[133] ? s[133] / 100 : null); }
    setz('temp', rd(mittel(rs.map(r => r[13])), 1)); setz('te', da(s[24]) && s[24] > 0 ? s[24] / 10 : null); if (v2) o.vo2 = rd(v2 / 18724.571, 1);
    if (km > .05 && t > 0 && fam !== 'R' && fam !== 'X') o.pace = rd(t * 60 / o.km);
    if (s[20] > 0) { o.w = s[20]; if (gew) o.wkg = rd(s[20] / gew, 2); }
    if (fam === 'L' && s[222] > 0) { o.bv = rd(s[222] / 100, 1); o.bvp = rd(s[223] / 100, 2); }
    if (fam === 'L' && s[221] > 0) o.al = rd(s[221] / 1000, 1);
    if (da(s[205]) && da(s[206])) { o.ra = s[205]; o.re = s[206]; } if (da(s[215]) && da(s[216])) { o.ba = s[215]; o.be = s[216]; }
    o.r = ls.map(l => {
      const a = l[2], z = a + (l[7] || 0) / 1000; let pm = l[15], px = l[16];
      if (gurt) { const q = rs.filter(r => r[253] >= a && r[253] < z), h = q.map(r => r[144]).filter(da); pm = h.length > q.length * .8 ? rd(mittel(h)) : null; px = pm ? Math.max(...h) : null; }
      const L = fam === 'L', x = [rd((l[8] || 0) / 1000), rd((l[9] || 0) / 100), pm ?? null, px ?? null, da(l[17]) ? rd((l[17] + (l[80] || 0) / 128) * kf) : null, L && l[79] ? l[79] / 10 : null, L && l[77] ? l[77] / 100 : null, L && l[118] ? l[118] / 100 : null, L && l[120] ? rd(l[120] / 10000, 2) : null, L && l[119] ? l[119] / 100 : null, l[21] ?? null, l[22] ?? null];
      if (o.w) x.push(l[19] || null, l[164] ? rd(l[164] / 100, 1) : null, l[165] ? rd(l[165] / 100, 2) : null); return x;
    });
    if (P.length) o.mp = je(q => rd(mittel(q.map(r => r[pf]))));
    const mh = je(q => rd(mittel(q.map(hoehe)))); if (mh.some(da)) o.mh = mh;
    if (o.pace || fam === 'R') { const mt = je(q => { const v = mittel(q.map(tempo)); return v > .5 ? rd(1000 / v) : null; }); if (mt.some(da)) o.mt = mt; }
    if (o.w && fam === 'L') { const lm = (k, z, n) => je(q => { const v = q.filter(r => r[k] && (r[4] || 0) > 70 && (tempo(r) || 0) > 1.9).map(r => r[k] / z); return v.length >= 20 ? rd(mittel(v), n) : null; }); o.mw = lm(7, 1, 0); if (o.bv) { o.mb = lm(147, 100, 2); o.mk = lm(4, .5, 1); } }
    if (fam === 'L' && o.w && o.bk && !o.bal) hin.push('Die Laufdynamik wurde ohne Brustgurt gemessen und ist nur bedingt vergleichbar.');
    // Distanz gegen die eigene GPS-Spur prüfen
    const g = rs.filter(r => da(r[0]) && da(r[1])); let spur = 0; for (let i = 1; i < g.length; i++) spur += meter(grad(g[i - 1][0]), grad(g[i - 1][1]), grad(g[i][0]), grad(g[i][1]));
    o.gps = g.length > 10; if (o.gps && fam === 'L' && g.length > rs.length * .97 && km > 1) { o.spur = rd(spur / 1000, 2); if (o.km > o.spur * 1.02) { o.zulang = 1; o.mt = je(q => { const v = gpsTempo(q); return v > .5 ? rd(1000 / v) : null; }); } }
    if (M.abgebrochen) hin.push('Die Datei ist unvollständig. Ausgewertet ist nur der lesbare Teil.');
    if (M[0][0]) o.ger = `${M[0][0][1] ?? ''}-${M[0][0][2] ?? ''}-${M[0][0][3] ?? ''}`; if (hin.length) o.hin = hin; return o;
  });
}

// Spur für die Karte: nur Punkte mit Position
function spur(M, utc, dauerMin, ausGps) {
  const t0 = utc - EPOCHE, t1 = t0 + dauerMin * 60 + 90, k = [];
  const gurt = (() => { const b = M[20].filter(r => da(r[3]) && da(r[144])); return b.length > 60 && b.filter(r => r[3] !== r[144]).length / b.length > .2; })();
  for (const r of M[20]) if (da(r[0]) && da(r[1]) && r[253] >= t0 - 2 && r[253] <= t1) k.push({ t: (r[253] - t0) / 60, la: grad(r[0]), lo: grad(r[1]), p: r[gurt ? 144 : 3] ?? null, v: tempo(r), h: hoehe(r), w: r[7] ?? null, x: r });
  if (ausGps) { const a = k.map(p => p.x); k.forEach((p, i) => { p.v = gpsTempo(a.slice(Math.max(0, i - 8), i + 9)); }); }
  for (const p of k) delete p.x; return k;
}

return { lies, meter, auswerten, spur };
})();

// ===== zip.js =====
T.zip = (() => {
// Kleines ZIP-Modul: schreibt und liest ZIP-Dateien ohne fremde Bibliothek
const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc = u => { let c = ~0; for (let i = 0; i < u.length; i++) c = T[(c ^ u[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
const strom = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
const enc = new TextEncoder(), dec = new TextDecoder();

async function packe(dateien, fortschritt) {
  const teile = [], zentral = []; let pos = 0, i = 0; const d = new Date(), zeit = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), tag = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const { name, daten } of dateien) {
    const u = typeof daten === 'string' ? enc.encode(daten) : daten instanceof Uint8Array ? daten : new Uint8Array(daten instanceof Blob ? await daten.arrayBuffer() : daten), n = enc.encode(name), c = crc(u);
    let k = u, m = 0; if (typeof CompressionStream !== 'undefined') try { const z = await strom(u, new CompressionStream('deflate-raw')); if (z.length < u.length) { k = z; m = 8; } } catch { /* unkomprimiert */ }
    const kopf = z => { const b = new DataView(new ArrayBuffer(z ? 46 : 30)); let p = 0; const w2 = v => { b.setUint16(p, v, true); p += 2; }, w4 = v => { b.setUint32(p, v, true); p += 4; }; w4(z ? 0x02014b50 : 0x04034b50); if (z) w2(20); w2(20); w2(0x800); w2(m); w2(zeit); w2(tag); w4(c); w4(k.length); w4(u.length); w2(n.length); w2(0); if (z) { w2(0); w2(0); w2(0); w4(0); w4(pos); } return new Uint8Array(b.buffer); };
    zentral.push(kopf(1), n); teile.push(kopf(0), n, k); pos += 30 + n.length + k.length; fortschritt?.(++i, dateien.length);
  }
  const gr = zentral.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, dateien.length, true); e.setUint16(10, dateien.length, true); e.setUint32(12, gr, true); e.setUint32(16, pos, true);
  return new Blob([...teile, ...zentral, new Uint8Array(e.buffer)], { type: 'application/zip' });
}

async function oeffne(blob) {
  const ab = Math.max(0, blob.size - 65557), s = new DataView(await blob.slice(ab).arrayBuffer()); let p = s.byteLength - 22;
  while (p >= 0 && s.getUint32(p, true) !== 0x06054b50) p--; if (p < 0) throw new Error('Die ZIP-Datei ist beschädigt oder unvollständig.');
  const n = s.getUint16(p + 10, true), gr = s.getUint32(p + 12, true), o = s.getUint32(p + 16, true), z = new DataView(await blob.slice(o, o + gr).arrayBuffer()), r = new Map();
  for (let i = 0, q = 0; i < n; i++) {
    if (z.getUint32(q, true) !== 0x02014b50) throw new Error('Die ZIP-Datei ist beschädigt.');
    const m = z.getUint16(q + 10, true), c = z.getUint32(q + 16, true), k = z.getUint32(q + 20, true), nl = z.getUint16(q + 28, true), off = z.getUint32(q + 42, true), name = dec.decode(new Uint8Array(z.buffer, q + 46, nl));
    q += 46 + nl + z.getUint16(q + 30, true) + z.getUint16(q + 32, true); if (name.endsWith('/')) continue;
    r.set(name, async () => {
      const h = new DataView(await blob.slice(off, off + 30).arrayBuffer()), a = off + 30 + h.getUint16(26, true) + h.getUint16(28, true); let u = new Uint8Array(await blob.slice(a, a + k).arrayBuffer());
      if (m === 8) u = await strom(u, new DecompressionStream('deflate-raw')); else if (m) throw new Error('Diese ZIP-Art wird nicht unterstützt.');
      if (crc(u) !== c) throw new Error(`«${name}» im ZIP ist beschädigt.`); return u;
    });
  }
  return r;
}
const text = u => dec.decode(u);

return { packe, oeffne, text };
})();

// ===== db.js =====
T.db = (() => {
// Lokaler Speicher (IndexedDB): akt = Aktivitäten, fit = Originaldateien, meta = Einstellungen und Schuhe
let db; const v = r => new Promise((a, b) => { r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); });
async function auf() { const r = indexedDB.open('laufdo', 1); r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('akt', { keyPath: 'id' }); d.createObjectStore('fit', { keyPath: 'h' }); d.createObjectStore('meta', { keyPath: 'k' }); }; db = await v(r); db.onversionchange = () => db.close(); }
const tx = (s, m, f) => new Promise((a, b) => { const t = db.transaction(s, m), e = f(t); t.oncomplete = () => a(e); t.onerror = t.onabort = () => b(t.error || new Error('Speichern fehlgeschlagen')); });
const alle = s => v(db.transaction(s).objectStore(s).getAll());
const keys = s => v(db.transaction(s).objectStore(s).getAllKeys());
const hol = (s, k) => v(db.transaction(s).objectStore(s).get(k));
const setze = (s, ...o) => tx(s, 'readwrite', t => { for (const x of o) t.objectStore(s).put(x); });
const weg = (s, ...k) => tx(s, 'readwrite', t => { for (const x of k) t.objectStore(s).delete(x); });
// Alles in einem Zug ersetzen: schlägt etwas fehl, bleibt der alte Stand erhalten
const ersetze = (akt, fit, meta) => tx(['akt', 'fit', 'meta'], 'readwrite', t => { for (const s of ['akt', 'fit', 'meta']) t.objectStore(s).clear(); for (const x of akt) t.objectStore('akt').put(x); for (const x of fit) t.objectStore('fit').put(x); for (const x of meta) t.objectStore('meta').put(x); });

return { auf, alle, keys, hol, setze, weg, ersetze };
})();

// ===== lager.js =====
T.lager = (() => {
// Kartenlager: gespeicherte Kartenbilder, getrennt von den Trainingsdaten. Dazu das Laden aus dem Offline-Archiv von swisstopo (PMTiles 3).
let L; const pv = r => new Promise((a, b) => { r.onsuccess = () => a(r.result); r.onerror = () => b(r.error); });
const offen = () => L ??= (() => { const r = indexedDB.open('laufdo-karte', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); return pv(r); })().catch(e => { L = null; throw e; });
const laden = async m => (await offen()).transaction('k', m).objectStore('k');
const kHol = async k => pv((await laden('readonly')).get(k));
const kAlle = async () => pv((await laden('readonly')).getAllKeys());
const kAnzahl = async () => pv((await laden('readonly')).count());
const kLeer = async () => pv((await laden('readwrite')).clear());
const kSetze = async l => { const t = (await offen()).transaction('k', 'readwrite'), s = t.objectStore('k'); for (const [k, b] of l) s.put({ b, t: Date.now() }, k); return new Promise((a, b) => { t.oncomplete = a; t.onerror = t.onabort = () => b(t.error || new Error('Speichern der Karte fehlgeschlagen')); }); };

// Nummer einer Kachel auf der Hilbert-Kurve
function nummer(z, x, y) { let d = (4 ** z - 1) / 3; for (let s = 2 ** (z - 1); s >= 1; s /= 2) { const rx = x & s ? 1 : 0, ry = y & s ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { x = s - 1 - x; y = s - 1 - y; } [x, y] = [y, x]; } } return d; }
const warte = ms => new Promise(r => setTimeout(r, ms));
async function teil(url, von, n, halt) {
  for (let v = 0; ; v++) {
    const ab = new AbortController(), a = await fetch(url, { headers: { Range: `bytes=${von}-${von + n - 1}` }, credentials: 'omit', cache: 'no-store', signal: ab.signal });
    if (a.status === 206) return new Uint8Array(await a.arrayBuffer()); ab.abort();
    if ((a.status === 429 || a.status >= 500) && v < 4 && !halt?.()) { await warte(1000 * 2 ** v); continue; }
    throw new Error(a.status === 200 ? 'Der Server liefert nur das ganze Archiv.' : `Der Kartenserver antwortet mit Fehler ${a.status}.`);
  }
}
async function verzeichnis(u, art) {
  if (art === 2) u = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); else if (art > 2) throw new Error('Das Kartenarchiv hat ein unbekanntes Format.');
  let p = 0; const zahl = () => { let v = 0, f = 1, b; do { b = u[p++]; v += (b & 127) * f; f *= 128; } while (b > 127); return v; }, n = zahl(), e = Array.from({ length: n }, () => [0, 0, 0, 0]); let id = 0;
  for (const x of e) x[0] = id += zahl(); for (const x of e) x[3] = zahl(); for (const x of e) x[2] = zahl(); e.forEach((x, i) => { const v = zahl(); x[1] = v || !i ? v - 1 : e[i - 1][1] + e[i - 1][2]; }); return e;
}
const suche = (e, id) => { let a = 0, b = e.length - 1, r = null; while (a <= b) { const m = (a + b) >> 1; if (e[m][0] <= id) { r = e[m]; a = m + 1; } else b = m - 1; } return r && (!r[3] || id - r[0] < r[3]) ? r : null; };
// Fundstellen der gewünschten Kacheln: [Schlüssel, Position, Länge]
async function finde(url, wunsch, fort, halt) {
  const k = await teil(url, 0, 16384, halt), d = new DataView(k.buffer); if (String.fromCharCode(...k.slice(0, 7)) !== 'PMTiles' || k[7] !== 3) throw new Error('Das Kartenarchiv hat ein unbekanntes Format.');
  const z = i => Number(d.getBigUint64(i, true)), [wo, wl, blatt, daten] = [z(8), z(16), z(40), z(56)], art = k[97]; const wurzel = await verzeichnis(wo + wl <= k.length ? k.slice(wo, wo + wl) : await teil(url, wo, wl, halt), art);
  let offen = wunsch.map(([s, z, x, y]) => [s, nummer(z, x, y)]), e = [[wurzel, offen]]; const fund = []; let n = 0, g = 1;
  while (e.length) {
    const [v, l] = e.shift(), b = new Map(); for (const w of l) { const t = suche(v, w[1]); if (!t) continue; if (t[3]) fund.push([w[0], daten + t[1], t[2]]); else { if (!b.has(t)) b.set(t, []); b.get(t).push(w); } }
    g += b.size; for (const [t, w] of b) { if (halt?.()) return []; e.push([await verzeichnis(await teil(url, blatt + t[1], t[2], halt), art), w]); fort?.(++n, g); }
  }
  return fund;
}
// Lädt Fundstellen; nahe beieinander liegende in einem Stück
async function hole(url, fund, fort, halt) {
  const l = [...fund].sort((a, b) => a[1] - b[1]), s = []; for (const f of l) { const t = s.at(-1); if (t && f[1] - t.bis < 40000 && f[1] + f[2] - t.von < 1500000) { t.bis = Math.max(t.bis, f[1] + f[2]); t.l.push(f); } else s.push({ von: f[1], bis: f[1] + f[2], l: [f] }); }
  let n = 0; const arbeit = async () => { for (let t; (t = s.shift()) && !halt?.();) { const u = await teil(url, t.von, t.bis - t.von, halt); await kSetze(t.l.map(([k, o, g]) => [k, u.slice(o - t.von, o - t.von + g).buffer])); n += t.l.length; fort?.(n, l.length); } }; await Promise.all([1, 2, 3, 4].map(arbeit)); return n;
}

return { kHol, kAlle, kAnzahl, kLeer, kSetze, nummer, finde, hole };
})();

// ===== karte.js =====
T.karte = (() => {
// Karte mit eingefärbter Route. Ohne Internet bleiben die Route und alle gespeicherten Kartenbilder sichtbar.
const { kHol, kSetze } = T.lager;
const K = 256, CH = s => ({ id: s, max: 18, speichern: 1, url: (z, x, y) => `https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-${s}/default/current/3857/${z}/${x}/${y}.jpeg`, archiv: `https://data.geo.admin.ch/ch.swisstopo.pixelkarte-${s}/pixelkarte-${s}/ch.swisstopo.pixelkarte-${s}_3857_0.5.pmtiles`, quelle: ['https://www.swisstopo.admin.ch', '© swisstopo'] });
const KARTEN = { farbe: CH('farbe'), grau: CH('grau'), osm: { id: 'osm', max: 19, url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`, quelle: ['https://www.openstreetmap.org/copyright', '© OpenStreetMap-Mitwirkende'] } };
const inCH = (la, lo) => la > 45.7 && la < 47.95 && lo > 5.8 && lo < 10.65;
const kachelXY = (la, lo, z) => [Math.floor(wx(lo, z) / K), Math.floor(wy(la, z) / K)];
const wx = (lo, z) => (lo + 180) / 360 * K * 2 ** z, wy = (la, z) => { const s = Math.sin(la * Math.PI / 180); return (.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * K * 2 ** z; };
const STUFEN = [[30, 95, 217], [122, 63, 196], [214, 51, 108], [240, 90, 30]];
const farbe = f => { f = Math.max(0, Math.min(1, f)) * 3; const i = Math.min(2, Math.floor(f)), r = f - i; return `rgb(${STUFEN[i].map((v, k) => Math.round(v + (STUFEN[i + 1][k] - v) * r)).join()})`; };

class Karte {
  constructor(el, punkte, { karte, tipp } = {}) {
    this.el = el; this.P = punkte; this.q0 = KARTEN[karte]; this.grund = ''; this.tipp = tipp; this.bild = new Map(); this.fehler = 0; this.ok = 0; this.mark = null; this.f = punkte.map(() => 'rgb(30,95,217)');
    el.innerHTML = '<canvas tabindex="0" role="img" aria-label="Karte mit der Route. Pfeiltasten verschieben, Plus und Minus zoomen."></canvas><div class="kz"><button type="button" aria-label="Vergrössern">+</button><button type="button" aria-label="Verkleinern">−</button><button type="button" aria-label="Ganze Route zeigen">⤢</button></div><div class="ks" hidden></div>' + (this.q0 ? `<a class="ka" href="${this.q0.quelle[0]}" target="_blank" rel="noopener">${this.q0.quelle[1]}</a>` : '');
    this.c = el.querySelector('canvas'); this.g = this.c.getContext('2d'); this.s = el.querySelector('.ks'); const [a, b, d] = el.querySelectorAll('.kz button');
    a.onclick = () => this.zoom(1); b.onclick = () => this.zoom(-1); d.onclick = () => { this.passe(); this.male(); };
    this.w = punkte.map(p => [wx(p.lo, 0), wy(p.la, 0)]); this.zeiger = new Map(); this.griffe();
    this.ro = new ResizeObserver(() => this.groesse()); this.ro.observe(el);
  }
  zu() { this.ro.disconnect(); this.aus = 1; }
  groesse() { const W = this.el.clientWidth, H = this.el.clientHeight; if (!W || !H) return; const q = window.devicePixelRatio || 1, neu = !this.W; this.W = W; this.H = H; this.q = q; this.c.width = W * q; this.c.height = H * q; if (neu) this.passe(); this.male(); }
  passe() {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of this.w) { a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); }
    const r = 36; this.z = Math.max(2, Math.min(17, Math.log2(Math.min((this.W - 2 * r) / Math.max(c - a, 1e-9), (this.H - 2 * r) / Math.max(d - b, 1e-9))))); this.x = (a + c) / 2; this.y = (b + d) / 2;
  }
  zoom(d, px = this.W / 2, py = this.H / 2) { const z = Math.max(2, Math.min(19, this.z + d)), s = 2 ** this.z, t = 2 ** z; this.x += (px - this.W / 2) * (1 / s - 1 / t); this.y += (py - this.H / 2) * (1 / s - 1 / t); this.z = z; this.male(); }
  griffe() {
    const c = this.c, ort = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }; let weit = 0;
    c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); this.zeiger.set(e.pointerId, ort(e)); if (this.zeiger.size === 1) weit = 0; });
    c.addEventListener('pointermove', e => {
      const n = ort(e), a = this.zeiger.get(e.pointerId); if (!a) { if (e.pointerType === 'mouse') this.nah(n, 14); return; }
      if (this.zeiger.size === 1) { weit += Math.hypot(n[0] - a[0], n[1] - a[1]); this.x -= (n[0] - a[0]) / 2 ** this.z; this.y -= (n[1] - a[1]) / 2 ** this.z; }
      else { const [k, b] = [...this.zeiger].find(([k]) => k !== e.pointerId), d0 = Math.hypot(a[0] - b[0], a[1] - b[1]), d1 = Math.hypot(n[0] - b[0], n[1] - b[1]); weit = 99; this.x -= (n[0] - a[0]) / 2 / 2 ** this.z; this.y -= (n[1] - a[1]) / 2 / 2 ** this.z; if (d0 > 5 && d1 > 5) { this.zeiger.set(e.pointerId, n); this.zoom(Math.log2(d1 / d0), (n[0] + b[0]) / 2, (n[1] + b[1]) / 2); return; } }
      this.zeiger.set(e.pointerId, n); this.male();
    });
    const ab = e => { const a = this.zeiger.get(e.pointerId); this.zeiger.delete(e.pointerId); if (a && e.type === 'pointerup' && weit < 6) this.nah(a, 34); };
    c.addEventListener('pointerup', ab); c.addEventListener('pointercancel', ab);
    c.addEventListener('wheel', e => { e.preventDefault(); this.zoom(-Math.sign(e.deltaY) * Math.min(.5, Math.abs(e.deltaY) / 240), ...ort(e)); }, { passive: false });
    c.addEventListener('dblclick', e => this.zoom(1, ...ort(e)));
    c.addEventListener('keydown', e => { const s = 60 / 2 ** this.z, k = { ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, -s], ArrowDown: [0, s] }[e.key]; if (k) { this.x += k[0]; this.y += k[1]; this.male(); } else if (e.key === '+') this.zoom(1); else if (e.key === '-') this.zoom(-1); else return; e.preventDefault(); });
  }
  px(i) { const s = 2 ** this.z; return [(this.w[i][0] - this.x) * s + this.W / 2, (this.w[i][1] - this.y) * s + this.H / 2]; }
  nah([x, y], r) { let b = -1, d = r; for (let i = 0; i < this.w.length; i++) { const p = this.px(i), q = Math.hypot(p[0] - x, p[1] - y); if (q < d) { d = q; b = i; } } if (b < 0) { if (this.mark != null) { this.mark = null; this.s.hidden = true; this.male(); } return; } this.zeige(b); this.tipp?.(this.P[b]); }
  zeige(i, text) { this.mark = i; const t = text ?? this.beschr?.(this.P[i]); this.s.hidden = !t; if (t) this.s.textContent = t; this.male(); }
  minute(m) { let b = 0, d = 1e9; this.P.forEach((p, i) => { const q = Math.abs(p.t - m); if (q < d) { d = q; b = i; } }); if (d < 1.5) this.zeige(b); }
  faerbe(f) { this.f = f; this.male(); }
  male() { if (this.plan || this.aus || !this.W) return; this.plan = requestAnimationFrame(() => { this.plan = 0; this.zeichne(); }); }
  zeichne() {
    const g = this.g, W = this.W, H = this.H; g.setTransform(this.q, 0, 0, this.q, 0, 0); const st = getComputedStyle(this.el); g.fillStyle = st.backgroundColor; g.fillRect(0, 0, W, H);
    if (this.q0) {
      const z = Math.max(0, Math.min(this.q0.max, Math.round(this.z))), s = 2 ** (this.z - z), k = K * s, n = 2 ** z, x0 = this.x * 2 ** this.z - W / 2, y0 = this.y * 2 ** this.z - H / 2, brauch = new Set();
      for (let i = Math.floor(x0 / k); i * k < x0 + W; i++) for (let j = Math.floor(y0 / k); j * k < y0 + H; j++) {
        if (j < 0 || j >= n) continue; const x = ((i % n) + n) % n, b = this.kachel(z, x, j, 1, brauch), X = Math.round(i * k - x0), Y = Math.round(j * k - y0), G = Math.ceil(k) + 1;
        if (b?.da) { g.drawImage(b.da, X, Y, G, G); continue; }
        // Fehlt das Bild, hilft ein gröberes: vergrössert, aber besser als eine leere Fläche
        for (let h = 1; h <= 7 && z - h >= 0; h++) { const t = 2 ** h, v = this.kachel(z - h, Math.floor(x / t), Math.floor(j / t), 0, brauch, !b?.weg); if (v?.da) { const q = v.da.width / t; g.drawImage(v.da, (x % t) * q, (j % t) * q, q, q, X, Y, G, G); break; } if (v && !v.weg) break; }
      }
      if (this.bild.size > 400) for (const u of this.bild.keys()) { if (!brauch.has(u)) this.bild.delete(u); if (this.bild.size < 300) break; }
    }
    const P = this.P, n = P.length; if (!n) return; g.lineJoin = g.lineCap = 'round'; const s = 2 ** this.z, X = i => (this.w[i][0] - this.x) * s + W / 2, Y = i => (this.w[i][1] - this.y) * s + H / 2;
    g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 8; g.beginPath(); for (let i = 0; i < n; i++) i ? g.lineTo(X(i), Y(i)) : g.moveTo(X(i), Y(i)); g.stroke();
    g.lineWidth = 4.5; for (let i = 1; i < n;) { const c = this.f[i]; g.strokeStyle = c; g.beginPath(); g.moveTo(X(i - 1), Y(i - 1)); while (i < n && this.f[i] === c) { g.lineTo(X(i), Y(i)); i++; } g.stroke(); }
    const pkt = (i, c, t) => { g.beginPath(); g.arc(X(i), Y(i), 9, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#fff'; g.stroke(); if (t) { g.fillStyle = '#fff'; g.font = '600 10px Laufdo,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, X(i), Y(i) + .5); } };
    pkt(n - 1, '#1d1512', 'Z'); pkt(0, '#0f7a5c', 'S'); if (this.mark != null) { g.beginPath(); g.arc(X(this.mark), Y(this.mark), 8, 0, 7); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#1d1512'; g.stroke(); }
  }
  kachel(z, x, y, netz, brauch, nurDa) { const s = this.q0.id + '/' + z + '/' + x + '/' + y; brauch.add(s); let b = this.bild.get(s); if (!b && !nurDa || b && netz && b.lokal) { if (netz && this.grund === 'gesperrt') return; b = { lokal: !netz }; this.bild.set(s, b); this.lade(s, b, z, x, y, netz); } return b; }
  async lade(s, b, z, x, y, netz) {
    const q = this.q0, bild = async d => { b.da = await createImageBitmap(new Blob([d])); this.male(); }; let alt;
    if (q.speichern) { try { alt = await kHol(s); if (alt) { await bild(alt.b); b.lokal = false; if (Date.now() - alt.t < 2592e6 || !netz) { this.ok++; return this.melden(); } } } catch { /* Lager nicht nutzbar: aus dem Netz laden */ } }
    if (!netz || this.aus) { if (!b.da) { b.weg = 1; this.male(); } return; }
    // OpenStreetMap verlangt die Herkunft (Referer) und antwortet sonst mit einem Sperrbild: Status prüfen statt blind anzeigen
    try { const a = await fetch(q.url(z, x, y), { mode: 'cors', credentials: 'omit', referrerPolicy: 'strict-origin-when-cross-origin' }); if (!a.ok) throw a.status; const d = await a.arrayBuffer(); await bild(d); if (q.speichern) kSetze([[s, d]]).catch(() => {}); this.ok++; this.grund = ''; }
    catch (e) {
      // Lässt der Server das Lesen nicht zu, wenigstens anzeigen (dann ohne Speichern)
      if (!b.da && q.speichern && typeof e !== 'number' && navigator.onLine) { const i = new Image(); i.referrerPolicy = 'strict-origin-when-cross-origin'; i.src = q.url(z, x, y); try { await i.decode(); b.da = i; this.ok++; this.male(); return this.melden(); } catch { /* nicht erreichbar */ } }
      if (!b.da) { b.weg = 1; this.fehler++; if (!this.ok) this.grund = e === 403 || e === 429 ? 'gesperrt' : 'netz'; this.male(); }
    }
    this.melden();
  }
  melden() { if (this.ok) this.grund = ''; this.melde?.(); }
}

return { KARTEN, inCH, kachelXY, farbe, Karte };
})();

// ===== sync.js =====
T.sync = (() => {
// Zusammenführen von zwei Ständen. Jede Eingabe (Notiz, Schuh, Art, Löschen) trägt ihren Zeitpunkt: Die neuere gilt.
const NACH = ['fit', 'mh', 'mt', 'sport', 'sub', 'profil', 'ger', 'gps'];
const ergaenze = (alt, neu) => { const o = { ...alt }; for (const k of NACH) if (o[k] == null && neu[k] != null) o[k] = neu[k]; return o; };
const gleich = (a, b) => a.id === b.id && a.sport === b.sport || a.sport === b.sport && Math.abs((a.utc || 0) - (b.utc || 1e12)) < 90;
function vereine(a, b) {
  if (!a) return b; if (!b) return a; const u = { ...a.u };
  for (const k in b.u || {}) if (!u[k] || b.u[k][1] > u[k][1]) u[k] = b.u[k];
  if (u.weg?.[0] === 2) return { id: a.id, utc: a.utc, sport: a.sport, u: { weg: u.weg } };
  let x = a, y = b; if (!a.art0 || (b.art0 && ((b.hand && !a.hand) || (!a.hand && b.fit && !a.fit)))) [x, y] = [b, a];
  return { ...(y.art0 ? ergaenze(x, y) : x), id: a.id, u };
}
function vereineListe(a = [], b = []) { const m = new Map(a.map(x => [x.id, x])); for (const x of b) { const y = m.get(x.id); if (!y || x.ts > y.ts) m.set(x.id, x); } return [...m.values()]; }
function vereineAlias(a = {}, b = {}) { const o = { ...a }; for (const k in b) if (!o[k] || b[k][1] > o[k][1]) o[k] = b[k]; return o; }
// Ganze Stände: liefert die neuen Aktivitäten und was sich geändert hat
function zusammen(lokal, fremd) {
  const m = new Map(lokal.map(x => [x.id, x])), z = { neu: 0, geaendert: 0, geloescht: 0, gleich: 0 }, da = x => x?.art0 && !(x.u?.weg?.[0]);
  for (const f of fremd) { const l = m.get(f.id) && gleich(m.get(f.id), f) ? m.get(f.id) : lokal.find(x => gleich(x, f)); let id = f.id; if (!l) for (let n = 2; m.has(id); n++) id = f.id + '-' + n; const v = vereine(l, l ? f : { ...f, id }); const A = JSON.stringify(l), B = JSON.stringify(v); if (A === B) z.gleich++; else if (!da(l) && da(v)) z.neu++; else if (da(l) && !da(v)) z.geloescht++; else z.geaendert++; m.set(v.id, v); }
  return { akt: [...m.values()], z };
}

return { ergaenze, gleich, vereine, vereineListe, vereineAlias, zusammen };
})();

// ===== diagramm.js =====
T.diagramm = (() => {
// Diagramme als SVG
const NS = 'http://www.w3.org/2000/svg';
const ms = t => { t = Math.round(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
const f0 = v => String(Math.round(v));
const th = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '’');
const E = (n, a, p, t) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (t != null) e.textContent = t; p.append(e); return e; };
const ticks = (a, b, pace) => { const S = pace ? [5, 10, 15, 30, 60, 120, 300, 600, 1200] : [.01, .02, .05, .1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000], s = S.find(s => (b - a) / s <= 5) || S.at(-1), o = []; for (let v = Math.ceil(a / s - 1e-9) * s; v <= b + 1e-9; v += s) o.push(+v.toFixed(4)); return o; };
const setTip = (tip, box, x, html) => { tip.innerHTML = html; tip.hidden = false; const w = tip.offsetWidth, W = box.clientWidth; tip.style.left = Math.max(0, Math.min(W - w, x > W / 2 ? x - w - 12 : x + 12)) + 'px'; };
function stage(el, h) { el.textContent = ''; const svg = E('svg', { height: h, role: 'img', 'aria-label': el.dataset.l || '' }, el), tip = document.createElement('div'); tip.className = 'tip'; tip.hidden = true; el.append(tip); return { svg, tip, W: el.clientWidth }; }
function hover(svg, tip, fn, end) { const go = e => fn(e.clientX - svg.getBoundingClientRect().left, e.clientY - svg.getBoundingClientRect().top, e); svg.addEventListener('pointermove', go); svg.addEventListener('pointerdown', go); svg.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { tip.hidden = true; end && end(); } }); }
const mt = max => { const s = [5, 10, 20, 30, 60, 120, 240].find(s => max / s <= 7) || 480, o = []; for (let v = 0; v <= max; v += s) o.push([v, v ? String(v) : '0 min']); return o; };
function plot(el, o) {
  const { svg, tip, W } = stage(el, o.h || 220), H = o.h || 220, l = 46, r = 12, t = 14, b = 26, m = o.m, ys = o.s.flatMap(s => s.step ? s.step.map(q => q[2]) : s.pts.map(p => p[1])).filter(v => v != null);
  if (!ys.length) { el.innerHTML = '<p class="dim">Für diesen Zeitraum gibt es keine Werte.</p>'; return; }
  let y0 = Math.min(...ys), y1 = Math.max(...ys); if (o.kappe) { const q = [...ys].sort((a, b) => a - b), w = p => q[Math.round(p * (q.length - 1))]; y0 = w(.02); y1 = w(.97); } const pad = (y1 - y0 || 1) * .08; y0 -= pad; y1 += pad;
  const X = v => l + (v - o.x0) / ((o.x1 - o.x0) || 1) * (W - l - r), Y = v => { const f = Math.max(0, Math.min(1, (v - y0) / (y1 - y0))); return m.inv ? t + f * (H - t - b) : H - b - f * (H - t - b); };
  for (const v of ticks(y0, y1, m.f === ms)) { E('line', { x1: l, x2: W - r, y1: Y(v), y2: Y(v), stroke: 'var(--line)' }, svg); E('text', { x: l - 7, y: Y(v) + 4, 'text-anchor': 'end' }, svg, m.f === f0 || m.f === ms ? m.f(v) : String(v)); }
  let lx = -99; for (const [v, n] of o.xt) if (X(v) <= W - r + 1 && X(v) - lx > 36) { lx = X(v); E('text', { x: lx, y: H - 6, 'text-anchor': 'middle' }, svg, n); }
  for (const s of o.s) {
    if (s.step) { let d = ''; s.step.forEach((q, i) => { if (q[2] == null) return; const pr = s.step[i - 1]; d += (pr && pr[2] != null ? `V${Y(q[2])}` : `M${X(q[0])} ${Y(q[2])}`) + `H${X(q[1])}`; }); E('path', { d, fill: 'none', stroke: s.c, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }, svg); continue; }
    if (s.line) {
      let d = '', on = 0; for (const p of s.pts) { if (p[1] == null) { on = 0; continue; } d += (on ? 'L' : 'M') + X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); on = 1; }
      if (s.area) { const q = s.pts.filter(p => p[1] != null); E('path', { d: d.replace(/(?!^)M/g, 'L') + `L${X(q.at(-1)[0])} ${H - b}L${X(q[0][0])} ${H - b}Z`, fill: s.c, opacity: .16 }, svg); }
      E('path', { d, fill: 'none', stroke: s.c, 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
    }
    if (s.dots) for (const p of s.pts) if (p[1] != null) E('circle', { cx: X(p[0]), cy: Y(p[1]), r: 4.5, fill: p[3] || s.c, stroke: 'var(--bg)', 'stroke-width': 1.5, opacity: s.op || 1 }, svg);
  }
  const cr = E('line', { y1: t, y2: H - b, stroke: 'var(--ink)', visibility: 'hidden' }, svg), ring = E('circle', { r: 7, fill: 'none', stroke: 'var(--ink)', 'stroke-width': 2, visibility: 'hidden' }, svg); E('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent' }, svg);
  hover(svg, tip, (px, py) => {
    if (o.near) { let best, bd = 1e9; for (const p of o.near) if (p[1] != null) { const dd = Math.hypot(X(p[0]) - px, (Y(p[1]) - py) * .35); if (dd < bd) { bd = dd; best = p; } } if (!best) return; ring.setAttribute('cx', X(best[0])); ring.setAttribute('cy', Y(best[1])); ring.setAttribute('visibility', 'visible'); o.pick(best); return; }
    const v = Math.max(o.x0, Math.min(o.x1, o.x0 + (px - l) / (W - l - r) * (o.x1 - o.x0))), html = o.tip(v); if (!html) return; cr.setAttribute('x1', X(v)); cr.setAttribute('x2', X(v)); cr.setAttribute('visibility', 'visible'); setTip(tip, el, X(v), html); o.zeig?.(v);
  }, () => cr.setAttribute('visibility', 'hidden'));
}
function stapel(el, g, arten, f) {
  const H = 250, { svg, tip, W } = stage(el, H), l = 46, b = 26, t = 22, mx = Math.max(...g.map(q => q.v.reduce((a, b) => a + b, 0)), .1), Y = v => H - b - v / mx * (H - t - b), bw = (W - l) / g.length;
  for (const v of ticks(0, mx)) if (v <= mx) { E('line', { x1: l, x2: W, y1: Y(v), y2: Y(v), stroke: 'var(--line)' }, svg); E('text', { x: l - 7, y: Y(v) + 4, 'text-anchor': 'end' }, svg, mx < 3 ? String(v) : th(v)); }
  const every = Math.ceil(36 / bw);
  g.forEach((q, i) => {
    const w = Math.min(bw * .74, 54), x0 = l + i * bw + (bw - w) / 2; let y = 0;
    q.v.forEach((v, k) => { if (!(v > 0)) return; const a = Y(y), z = Y(y + v); y += v; E('rect', { x: x0, y: z, width: w, height: Math.max(1, a - z - (z > Y(0) - 1 ? 0 : 2)), rx: 2, fill: arten[k].c }, svg); });
    if (y && bw > 27) E('text', { x: x0 + w / 2, y: Y(y) - 6, 'text-anchor': 'middle', class: 't' }, svg, th(y)); if (i % every === 0) E('text', { x: x0 + w / 2, y: H - 6, 'text-anchor': 'middle' }, svg, q.k);
  });
  E('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent' }, svg);
  hover(svg, tip, px => { const q = g[Math.max(0, Math.min(g.length - 1, Math.floor((px - l) / bw)))], z = q.v.map((v, k) => v > 0 ? arten[k].h + ' ' + f(v) : '').filter(Boolean); setTip(tip, el, px, `<b>${q.n}</b><br>` + (z.join('<br>') || 'keine Aktivität')); });
}

return { ms, f0, th, mt, plot, stapel };
})();

// ===== app.js =====
const { lies, auswerten, spur } = T.fit;
const { ALLE_NAMEN, famVon } = T.arten;
const { packe, oeffne, text } = T.zip;
const db = T.db;
const { Karte, farbe, KARTEN, inCH, kachelXY } = T.karte;
const { kAlle, kAnzahl, kLeer, finde, hole } = T.lager;
const { zusammen, gleich, ergaenze, vereineListe, vereineAlias } = T.sync;
const { plot, stapel, mt, ms, f0, th } = T.diagramm;

const VERSION = '1.1';
const $ = s => document.querySelector(s), main = $('#main');
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'], TG = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const std = m => { m = Math.round(m); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
const f1 = v => v.toFixed(1), f2 = v => v.toFixed(2), TAG = 864e5, mid = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()), mi = d => d.getFullYear() * 12 + d.getMonth();
const sum = (l, k) => l.reduce((s, a) => s + (a[k] || 0), 0), mit = a => a.length ? a.reduce((s, v) => s + v, 0) / a.length : null;
const zeit = ts => { const d = new Date(ts); return `${d.getDate()}.${d.getMonth() + 1}.${d.getFullYear()}, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const mb = b => b > 1048576 ? f1(b / 1048576) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';

/* ---------- Messwerte und Farbbereiche ---------- */
const M = {
  pace: { n: 'Pace', u: 'min/km', f: ms, inv: 1 }, kmh: { n: 'Geschwindigkeit', u: 'km/h', f: f1 },
  p: { n: 'Puls Durchschnitt', u: 'Schläge/min', f: f0, c: 2 }, px: { n: 'Puls Maximum', u: 'Schläge/min', f: f0, c: 3 },
  km: { n: 'Distanz', u: 'km', f: f1 }, auf: { n: 'Aufstieg', u: 'm', f: th }, vo2: { n: 'VO2max der Uhr', u: 'ml/kg/min', f: f1, h: 'Nach einem Uhrwechsel oder Zurücksetzen beginnt die Uhr neu zu schätzen. Die Linie ist dort unterbrochen.' },
  kad: { n: 'Kadenz', u: 'pro Minute', f: f0, c: 4 }, bk: { n: 'Bodenkontakt', u: 'ms', f: f0, c: 5 }, osz: { n: 'Vertikale Oszillation', u: 'cm', f: f1, c: 6 }, vr: { n: 'Vertical Ratio', u: '%', f: f1, c: 7 }, sl: { n: 'Schrittlänge', u: 'm', f: f2, c: 8 }, bal: { n: 'Balance links', u: '%', f: f1, c: 9, h: 'Anteil der Bodenkontaktzeit links. 50 % ist symmetrisch.' },
  w: { n: 'Leistung', u: 'Watt', f: f0, c: 12 }, wkg: { n: 'Leistung pro kg', u: 'Watt/kg', f: f2 }, bvp: { n: 'Bremsverlust in Prozent', u: '% des Tempos', f: f1, c: 14, h: 'Tiefer ist besser. Braucht einen Brustgurt, der diesen Wert misst.' }, bv: { n: 'Bremsverlust', u: 'cm/s', f: f1, c: 13 }, al: { n: 'Aufprallbelastung', u: 'km', f: f1, h: 'So viele lockere, flache Kilometer hätten die Beine gleich stark belastet.' },
  te: { n: 'Trainingseffekt aerob', u: '0 bis 5', f: f1 }, temp: { n: 'Temperatur an der Uhr', u: '°C', f: f0, h: 'Sensor am Handgelenk, liegt über der Lufttemperatur.' }
};
const LAP = ['pace', 'p', 'px', 'w', 'bvp', 'bv', 'kad', 'bk', 'osz', 'vr', 'sl', 'bal'];
// Garmins Farbbereiche, vom besten (violett) zum schwächsten (rot)
const ZF = ['#8b5cf6', '#2f80ed', '#27a567', '#e8842a', '#d64545'], ZN = ['violett', 'blau', 'grün', 'orange', 'rot'];
const GZ = { kad: { g: [186, 174, 163, 151], hoch: 1, f: f0, r: [192, 145] }, bk: { g: [218, 249, 278, 309], f: f0, r: [200, 330] }, osz: { g: [6.4, 8.2, 9.8, 11.6], f: f1, r: [5, 13] }, vr: { g: [6.1, 7.5, 8.7, 10.2], f: f1, r: [5, 12] }, bv: { g: [8.2, 12.2, 19.8, 26], f: f1, r: [4, 32] } };
const zone = (k, v) => { if (v == null) return null; if (k === 'bal') { const a = Math.abs(+f1(v) - 50); return a <= .7 ? 2 : a <= 2.2 ? 3 : 4; } const z = GZ[k]; if (!z) return null; v = +z.f(v); const i = z.g.findIndex(g => z.hoch ? v >= g : v < g); return i < 0 ? 4 : i; };
const lapv = (a, r, k) => k === 'pace' ? (a.pace && r[1] >= 15 ? r[0] / r[1] * 1000 / (a.fam === 'S' ? 10 : 1) : null) : r[M[k].c] ?? null;

/* ---------- Daten ---------- */
let AKT = new Map(), D = [], by = {}, SCH = [], ALIAS = {}, EIN = { k: 'einst', karte: 'farbe', brueche: [] }, STAND = { k: 'stand', backup: 0, aender: 0 }, FK = new Set(), FARB = {};
const st = { per: 'all', vol: 'h', tr: 'pace', tart: '', art: '', shoe: '', q: '', sort: 'neu', lap: 'pace', A: '', B: '', rf: 'pace', ps: 360 };
const uw = (r, k) => r.u?.[k]?.[0];
function sicht(r) {
  const a = { ...r, i: r.id }; a.d = new Date(+r.id.slice(0, 4), r.id.slice(4, 6) - 1, +r.id.slice(6, 8), +r.id.slice(9, 11), +r.id.slice(11, 13));
  a.art = uw(r, 'art') || ALIAS[r.art0]?.[0] || r.art0; a.fam = famVon(a.art, r.fam); a.notiz = uw(r, 'notiz') || ''; a.schuh = uw(r, 'schuh') || ''; a.hin = [...(r.hin || [])];
  a.schaetz = r.sg && r.u?.schuh?.[1] === r.sg;
  if (r.zulang && !r.hand && uw(r, 'dist') !== 'uhr') { const q = r.spur / r.km; a.uhr = r.km; a.km = r.spur; a.r = r.r.map(l => [l[0], Math.round(l[1] * q), ...l.slice(2)]); if (a.pace) a.pace = Math.round(a.t * 60 / a.km); }
  if (!a.pace && a.km && a.t) a.kmh = a.km / a.t * 60; return a;
}
const PAL = ['var(--p1)', 'var(--p2)', 'var(--p3)', 'var(--p4)', 'var(--p5)', 'var(--p6)'], FEST = { Laufen: 'var(--L)', Wandern: 'var(--W)', 'Indoor-Rad': 'var(--R)' };
function ordne() {
  D = [...AKT.values()].filter(r => r.art0 && !uw(r, 'weg')).map(sicht).sort((a, b) => a.utc - b.utc); by = Object.fromEntries(D.map(a => [a.id, a])); FARB = {}; let i = 0;
  for (const a of D) FARB[a.art] ??= FEST[a.art] || PAL[i++ % PAL.length];
  const x = D.at(-1), y = D[0]; $('#stand').textContent = D.length ? `${D.length} Aktivität${D.length > 1 ? 'en' : ''}, ${y.d.getDate()}. ${MO[y.d.getMonth()]} ${y.d.getFullYear()} bis ${x.d.getDate()}. ${MO[x.d.getMonth()]} ${x.d.getFullYear()}` : 'Dein Trainingstagebuch auf diesem Gerät';
}
const arten = (l = D) => { const m = {}; for (const a of l) m[a.art] = (m[a.art] || 0) + 1; return Object.keys(m).sort((a, b) => m[b] - m[a]); };
const schuhe = () => SCH.filter(s => !s.weg), sn = id => { const s = SCH.find(s => s.id === id); return s ? s.name : id ? 'Unbekannter Schuh' : ''; };
const geaendert = async (n = 1) => { STAND.aender += n; await db.setze('meta', STAND); };
async function setU(id, k, v) { const r = AKT.get(id), neu = { ...r, u: { ...r.u, [k]: [v, Date.now()] } }; await db.setze('akt', neu); AKT.set(id, neu); await geaendert(); ordne(); }
async function setSchuh(s) { s.ts = Date.now(); const i = SCH.findIndex(x => x.id === s.id); i < 0 ? SCH.push(s) : SCH[i] = s; await db.setze('meta', { k: 'schuhe', l: SCH }); await geaendert(); }
async function laden() {
  AKT = new Map((await db.alle('akt')).map(r => [r.id, r])); FK = new Set(await db.keys('fit')); const m = Object.fromEntries((await db.alle('meta')).map(x => [x.k, x]));
  SCH = m.schuhe?.l || []; ALIAS = m.alias?.m || {}; EIN = { ...EIN, ...(m.einst?.hg === false && !m.einst.karte ? { karte: 'aus' } : {}), ...m.einst }; STAND = { ...STAND, ...m.stand }; ordne();
}

/* ---------- Bausteine ---------- */
const dk = a => a.d.getDate() + '.' + (a.d.getMonth() + 1) + '.', dj = a => dk(a) + (a.d.getFullYear() === new Date().getFullYear() ? '' : String(a.d.getFullYear()).slice(2)), uz = a => a.id.slice(9, 11) + ':' + a.id.slice(11, 13);
const gross = a => a.km ? f2(a.km) + ' km' : std(a.t), tempoT = a => a.pace ? (a.fam === 'S' ? ms(a.pace / 10) + '/100 m' : ms(a.pace) + '/km') : a.kmh ? f1(a.kmh) + ' km/h' : '';
const sub = a => [a.km ? std(a.t) : '', tempoT(a), a.p ? 'Puls ' + a.p : '', a.fam === 'W' && a.auf != null ? th(a.auf) + ' Hm' : ''].filter(Boolean).join(', ');
const mk = c => `<i class="mk" style="--c:${c}"></i>`;
const item = a => `<li><a href="#a-${a.id}"><span><strong>${mk(FARB[a.art])}${TG[a.d.getDay()].slice(0, 2)} ${dj(a)}, ${uz(a)}</strong><br><span class="s dim">${esc(a.art)}${a.schuh ? ', ' + esc(sn(a.schuh)) : ''}</span></span><span class="r"><b class="n">${gross(a)}</b><br><span class="s dim">${sub(a)}</span></span>${a.notiz ? `<span class="no">${esc(a.notiz)}</span>` : ''}</a></li>`;
const opt = (o, v) => o.map(([k, n]) => `<option value="${esc(k)}"${k === v ? ' selected' : ''}>${esc(n)}</option>`).join('');
const chips = (id, o, v) => `<div class="chips" data-chips="${id}" role="group">${o.map(([k, n, c]) => `<button type="button" data-v="${esc(k)}" aria-pressed="${k === v}">${c ? mk(c) : ''}${esc(n)}</button>`).join('')}</div>`;
let tt; function toast(t, knopf, fn) { const e = $('#toast'); e.innerHTML = `<span>${esc(t)}</span>` + (knopf ? `<button type="button">${esc(knopf)}</button>` : ''); e.hidden = false; if (knopf) e.querySelector('button').onclick = () => { e.hidden = true; fn(); }; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, knopf ? 9000 : 4500); }
function dialog(html, zu) { const d = $('#dlg'); d.innerHTML = html; d.onclose = () => { d.innerHTML = ''; zu?.(d.returnValue); }; d.returnValue = ''; if (!d.open) d.showModal(); return d; }
const frage = (titel, t, ja, rot) => new Promise(r => dialog(`<form method="dialog"><h2>${esc(titel)}</h2><p>${esc(t)}</p><div class="row ende"><button class="btn" value="">Abbrechen</button><button class="btn ${rot ? 'rot' : 'voll'}" value="ja">${esc(ja)}</button></div></form>`, v => r(v === 'ja')));
const fehlt = e => { console.error(e); return e?.name === 'QuotaExceededError' ? 'Auf dem Gerät ist zu wenig Speicher frei.' : e?.message || 'Unbekannter Fehler'; };

/* ---------- Import ---------- */
const sha = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-1', b))].map(x => x.toString(16).padStart(2, '0')).join('');
const DATEI = location.protocol === 'file:'; let laeuft = false;
async function importiere(dateien) {
  if (!dateien.length) return; if (laeuft) { toast('Es läuft bereits ein Import.'); return; } laeuft = true;
  const e = { neu: [], erg: [], dop: 0, feh: [] }; dialog('<h2>Dateien werden gelesen</h2><p id="fz">Einen Moment …</p><progress id="fb" max="1" value="0"></progress>'); const dl = $('#dlg'), halt = ev => ev.preventDefault(); dl.addEventListener('cancel', halt);
  try {
    const q = [];
    for (const f of dateien) {
      try {
        const k = new Uint8Array(await f.slice(0, 4).arrayBuffer());
        if (k[0] === 0x50 && k[1] === 0x4b) { const z = await oeffne(f); if (z.has('laufdo.json')) { if (dateien.length > 1) { e.feh.push([f.name, 'Das ist ein Backup. Bitte einzeln einlesen.']); continue; } dl.removeEventListener('cancel', halt); laeuft = false; return backupDialog(f, z); } let n = 0; for (const [name, lesen] of z) if (/\.fit$/i.test(name)) { q.push([name.split('/').pop(), lesen]); n++; } if (!n) e.feh.push([f.name, 'In diesem ZIP ist keine FIT-Datei.']); }
        else q.push([f.name, async () => new Uint8Array(await f.arrayBuffer())]);
      } catch (x) { e.feh.push([f.name, fehlt(x)]); }
    }
    let i = 0;
    for (const [name, lesen] of q) {
      if ($('#fz')) { $('#fz').textContent = `${i + 1} von ${q.length}: ${name}`; $('#fb').value = i / q.length; } i++; await new Promise(r => setTimeout(r));
      try {
        const u = await lesen(), buf = u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength), h = await sha(buf), l = auswerten(lies(buf)); let nutz = 0;
        for (const o of l) {
          const r = [...AKT.values()].find(x => gleich(x, o)), jetzt = Date.now(); let neu;
          if (r && r.art0 && !uw(r, 'weg')) { if (r.fit) { e.dop++; continue; } neu = { ...ergaenze(r, { ...o, fit: h }) }; e.erg.push(neu.id); }
          else { if (!r) { const b0 = o.id; for (let n = 2; AKT.has(o.id); n++) o.id = b0 + '-' + n; } neu = { ...(r?.art0 ? r : o), id: r ? r.id : o.id, fit: h, u: { ...(r?.art0 ? r.u : {}), ...(r ? { weg: [0, jetzt] } : {}) } }; e.neu.push(neu.id); }
          if (!nutz++) await db.setze('fit', { h, name, daten: buf }); FK.add(h); await db.setze('akt', neu); AKT.set(neu.id, neu);
        }
      } catch (x) { e.feh.push([name, fehlt(x)]); }
    }
    if (e.neu.length + e.erg.length) { await geaendert(e.neu.length + e.erg.length); navigator.storage?.persist?.(); } ordne(); show(); ergebnis(e);
  } catch (x) { dialog(`<form method="dialog"><h2>Import abgebrochen</h2><p>${esc(fehlt(x))}</p><div class="row ende"><button class="btn voll">Schliessen</button></div></form>`); }
  finally { laeuft = false; dl.removeEventListener('cancel', halt); }
}
const schuhOpt = v => opt([['', 'Kein Schuh'], ...schuhe().filter(s => s.aktiv || s.id === v).map(s => [s.id, s.name])], v);
function ergebnis(e) {
  const n = e.neu.map(id => by[id]).filter(Boolean).sort((a, b) => b.utc - a.utc), z = [n.length && `${n.length} neue Aktivität${n.length > 1 ? 'en' : ''}`, e.erg.length && `${e.erg.length} ergänzt (Route und Original)`, e.dop && `${e.dop} schon vorhanden`].filter(Boolean);
  const viele = n.length > 12;
  dialog(`<form method="dialog"><h2>${n.length || e.erg.length ? 'Import fertig' : 'Nichts Neues importiert'}</h2><p>${z.join(', ') || 'Es wurde keine Aktivität gefunden.'}.</p>
  ${viele ? '<p class="dim s">Schuhe und Notizen kannst du bei jeder Aktivität eintragen.</p>' : n.map(a => `<div class="neu"><strong>${mk(FARB[a.art])}${esc(a.art)}, ${dj(a)}</strong><span class="s dim">${gross(a)}, ${sub(a)}</span>${'LW'.includes(a.fam) && schuhe().length ? `<label class="f">Schuh<select data-sch="${a.id}">${opt([['?', 'Bitte wählen']], '?')}${schuhOpt(null)}</select></label>` : ''}<label class="f">Notiz<textarea rows="2" data-not="${a.id}" placeholder="z. B. Wie hast du dich gefühlt?">${esc(a.notiz)}</textarea></label></div>`).join('')}
  ${e.feh.length ? `<div class="note"><strong>${e.feh.length} Datei${e.feh.length > 1 ? 'en' : ''} nicht gelesen</strong><ul>${e.feh.slice(0, 20).map(f => `<li>${esc(f[0])}: ${esc(f[1])}</li>`).join('')}</ul></div>` : ''}
  <div class="row ende"><button class="btn voll">Fertig</button></div></form>`, () => { show(); if (n.length === 1) location.hash = 'a-' + n[0].id; });
}
// Eingaben im Import-Dialog sofort speichern
$('#dlg').addEventListener('change', async e => { const t = e.target; if (t.dataset.sch && t.value !== '?') await setU(t.dataset.sch, 'schuh', t.value); if (t.dataset.not) await setU(t.dataset.not, 'notiz', t.value.trim()); });

/* ---------- Backup ---------- */
const stempel = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}_${z(d.getHours())}${z(d.getMinutes())}`; };
async function speichere(name, typ, bauen) {
  let g; if (window.showSaveFilePicker) { try { g = await showSaveFilePicker({ suggestedName: name, types: [{ description: typ === 'application/zip' ? 'ZIP-Datei' : 'Datei', accept: { [typ]: [name.slice(name.lastIndexOf('.'))] } }] }); } catch (e) { if (e.name === 'AbortError') return null; } }
  const b = await bauen(); if (g) { const w = await g.createWritable(); await w.write(b); await w.close(); }
  else { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); } return b;
}
async function backup() {
  let n = 0, nf = 0;
  try {
    const b = await speichere(`laufdo-backup_${stempel()}.zip`, 'application/zip', async () => {
      dialog('<h2>Backup wird erstellt</h2><p id="fz">Daten werden gesammelt …</p><progress id="fb" max="1" value="0"></progress>');
      const akt = await db.alle('akt'), ks = await db.keys('fit'), d = [{ name: 'laufdo.json', daten: JSON.stringify({ format: 'laufdo-backup', version: 1, app: VERSION, erstellt: new Date().toISOString(), akt, schuhe: SCH, alias: ALIAS, einst: EIN }) }, { name: 'aktivitaeten.csv', daten: csv() }, { name: 'LIESMICH.txt', daten: 'Backup der App Laufdo.\r\n\r\nEinlesen: App öffnen, Daten, Backup einlesen, diese ZIP-Datei wählen.\r\n\r\nlaufdo.json: alle Aktivitäten, Notizen, Schuhe und Einstellungen\r\nfit: Originaldateien der Uhr, enthalten GPS-Positionen\r\naktivitaeten.csv: Übersicht für Excel oder LibreOffice\r\n' }];
      for (const k of ks) { const f = await db.hol('fit', k); d.push({ name: `fit/${k}.fit`, daten: f.daten }); }
      const z = await packe(d, (i, g) => { if ($('#fb')) { $('#fb').value = i / g; $('#fz').textContent = `${i} von ${g} Dateien`; } });
      const p = await oeffne(z), j = JSON.parse(text(await p.get('laufdo.json')())); n = j.akt.filter(r => r.art0).length; nf = [...p.keys()].filter(x => x.startsWith('fit/')).length; if (j.akt.length !== akt.length || nf !== ks.length) throw new Error('Die Prüfung des Backups ist fehlgeschlagen.'); return z;
    });
    if (!b) return; STAND.backup = Date.now(); STAND.aender = 0; await db.setze('meta', STAND);
    dialog(`<form method="dialog"><h2>Backup erstellt und geprüft</h2><p>${n} Aktivitäten und ${nf} Originaldateien, ${mb(b.size)}.</p><p class="dim">Lege die Datei auch ausserhalb dieses Geräts ab, zum Beispiel in deiner Cloud oder auf einem USB-Stick. Sie ist nicht verschlüsselt und enthält deine Routen.</p><div class="row ende"><button class="btn voll">Fertig</button></div></form>`); show();
  } catch (e) { dialog(`<form method="dialog"><h2>Backup fehlgeschlagen</h2><p>${esc(fehlt(e))}</p><div class="row ende"><button class="btn voll">Schliessen</button></div></form>`); }
}
const csv = () => { const k = ['id', 'art', 'km', 't', 'pace', 'p', 'px', 'auf', 'ab', 'kad', 'bk', 'osz', 'vr', 'sl', 'bal', 'w', 'bv', 'al', 'vo2', 'te'], q = v => { v = String(v ?? ''); if (/^[=+\-@]/.test(v) && Number.isNaN(+v)) v = "'" + v; return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }; return '\ufeffDatum;Art;Distanz km;Bewegungszeit min;Pace Sekunden pro km;Puls;Puls max;Aufstieg m;Abstieg m;Kadenz;Bodenkontakt ms;Oszillation cm;Vertical Ratio %;Schrittlänge m;Balance links %;Leistung W;Bremsverlust cm/s;Aufprallbelastung km;VO2max;Trainingseffekt;Schuh;Notiz\r\n' + D.map(a => [`${a.id.slice(0, 4)}-${a.id.slice(4, 6)}-${a.id.slice(6, 8)} ${uz(a)}`, ...k.slice(1).map(x => a[x]), sn(a.schuh), a.notiz].map(q).join(';')).join('\r\n') + '\r\n'; };
async function backupDialog(datei, z) {
  let j; try { z ??= await oeffne(datei); if (!z.has('laufdo.json')) throw new Error('Diese ZIP-Datei ist kein Laufdo-Backup.'); j = JSON.parse(text(await z.get('laufdo.json')())); if (j.format !== 'laufdo-backup' || !Array.isArray(j.akt)) throw new Error('Diese Datei ist kein Laufdo-Backup.'); if (j.version > 1) throw new Error('Das Backup stammt aus einer neueren Version der App. Bitte aktualisiere die App zuerst.'); } catch (e) { dialog(`<form method="dialog"><h2>Backup nicht lesbar</h2><p>${esc(fehlt(e))}</p><div class="row ende"><button class="btn voll">Schliessen</button></div></form>`); return; }
  const n = j.akt.filter(r => r.art0 && !r.u?.weg?.[0]).length, leer = !AKT.size && !SCH.length;
  dialog(`<form method="dialog"><h2>Backup einlesen</h2><p>Erstellt am ${zeit(j.erstellt)}, mit ${n} Aktivitäten.</p>${leer ? '' : `<p><strong>Zusammenführen</strong> behält alles auf diesem Gerät und ergänzt es. Bei Notizen, Schuhen und Löschungen gilt die neuere Eingabe.</p><p><strong>Ersetzen</strong> löscht zuerst die ${D.length} Aktivitäten auf diesem Gerät.</p>`}<div class="row ende"><button class="btn" value="">Abbrechen</button>${leer ? '' : '<button class="btn rot" value="er">Ersetzen</button>'}<button class="btn voll" value="zu">${leer ? 'Einlesen' : 'Zusammenführen'}</button></div></form>`, async w => {
    if (!w) return; if (w === 'er' && !await frage('Wirklich alles ersetzen?', `Die ${D.length} Aktivitäten auf diesem Gerät werden gelöscht und durch das Backup ersetzt.`, 'Ersetzen', 1)) return;
    try { await einlesen(j, z, w === 'er'); } catch (e) { dialog(`<form method="dialog"><h2>Einlesen fehlgeschlagen</h2><p>${esc(fehlt(e))}</p><p>Deine bisherigen Daten sind unverändert.</p><div class="row ende"><button class="btn voll">Schliessen</button></div></form>`); }
  });
}
async function einlesen(j, z, ersetzen) {
  dialog('<h2>Backup wird eingelesen</h2><p id="fz">Dateien werden geprüft …</p><progress id="fb" max="1" value="0"></progress>');
  const { akt, z: zahl } = zusammen(ersetzen ? [] : [...AKT.values()], j.akt), brauch = new Set(akt.map(r => r.fit).filter(Boolean)), fit = [], namen = [...z.keys()].filter(k => k.startsWith('fit/')); let i = 0;
  for (const k of namen) { const h = k.slice(4, -4); if (brauch.has(h) && (ersetzen || !FK.has(h))) { const u = await z.get(k)(), b = u.buffer.slice(u.byteOffset, u.byteOffset + u.byteLength); if (await sha(b) !== h) throw new Error('Eine Originaldatei im Backup ist beschädigt.'); fit.push({ h, name: h + '.fit', daten: b }); } if ($('#fb')) $('#fb').value = ++i / namen.length; }
  const da = new Set([...fit.map(f => f.h), ...(ersetzen ? [] : FK)]); for (const r of akt) if (r.fit && !da.has(r.fit)) delete r.fit;
  const schuh = vereineListe(ersetzen ? [] : SCH, j.schuhe), alias = vereineAlias(ersetzen ? {} : ALIAS, j.alias), ein = { ...EIN, brueche: [...new Set([...(EIN.brueche || []), ...(j.einst?.brueche || [])])] }, frisch = ersetzen || !AKT.size, stand = frisch ? { k: 'stand', backup: Date.parse(j.erstellt) || 0, aender: 0 } : { ...STAND, aender: STAND.aender + zahl.neu + zahl.geaendert + zahl.geloescht };
  const meta = [{ k: 'schuhe', l: schuh }, { k: 'alias', m: alias }, ein, stand];
  if (ersetzen) await db.ersetze(akt, fit, meta); else { for (const f of fit) await db.setze('fit', f); await db.setze('akt', ...akt); await db.setze('meta', ...meta); }
  navigator.storage?.persist?.(); await laden(); await raeume(); location.hash = 'uebersicht'; show();
  dialog(`<form method="dialog"><h2>Backup eingelesen</h2><p>${zahl.neu} neu, ${zahl.geaendert} geändert, ${zahl.geloescht} gelöscht, ${zahl.gleich} unverändert.</p><div class="row ende"><button class="btn voll">Fertig</button></div></form>`);
}
// Originaldateien entfernen, die keine Aktivität mehr braucht
async function raeume() { const b = new Set([...AKT.values()].map(r => r.fit)), w = [...FK].filter(h => !b.has(h)); if (w.length) { await db.weg('fit', ...w); w.forEach(h => FK.delete(h)); } }
async function endgueltig(ids) { const t = Date.now(), n = ids.map(id => { const r = AKT.get(id); return { id, utc: r.utc, sport: r.sport, u: { weg: [2, t] } }; }); await db.setze('akt', ...n); n.forEach(r => AKT.set(r.id, r)); await raeume(); await geaendert(ids.length); ordne(); }

/* ---------- Ansichten ---------- */
const V = {}; let draws = [], karte = null, offen = 0;
const leer = () => `<section class="leer"><h2>Noch keine Aktivitäten</h2><p>Importiere FIT-Dateien deiner Uhr oder lies ein Backup ein. Alles bleibt auf diesem Gerät.</p><div class="row"><button type="button" class="btn voll" data-tu="import">FIT-Dateien importieren</button><button type="button" class="btn" data-tu="lesen">Backup einlesen</button></div><p class="s dim">Du kannst viele Dateien auf einmal wählen, auch die ZIP-Dateien aus dem Garmin-Export.</p></section>`;
V.uebersicht = () => {
  if (!D.length) { main.innerHTML = leer(); return; }
  const end = mid(D.at(-1).d), n = st.per === 'all' ? 0 : +st.per, von = n ? new Date(end.getFullYear(), end.getMonth(), end.getDate() - n + 1) : mid(D[0].d), l = D.filter(a => a.d >= von), A = arten(l).map(x => ({ n: x, h: esc(x), c: FARB[x], l: l.filter(a => a.art === x) }));
  const vo = { h: ['Stunden', a => a.t / 60, v => std(v * 60)], km: ['Kilometer', a => a.km || 0, v => f1(v) + ' km'], hm: ['Höhenmeter', a => a.auf || 0, v => th(v) + ' Hm'] }[st.vol], g = [], mon = mi(end) - mi(von) + 1;
  const art = n && n < 365 ? 'Woche' : mon > 30 ? 'Jahr' : 'Monat';
  if (art === 'Jahr') for (let y = von.getFullYear(); y <= end.getFullYear(); y++) g.push({ k: String(y), n: String(y), i: a => a.d.getFullYear() === y });
  else if (art === 'Monat') for (let q = mi(von); q <= mi(end); q++) g.push({ k: MO[q % 12].slice(0, 3), n: MO[q % 12] + ' ' + Math.floor(q / 12), i: a => mi(a.d) === q });
  else { let d = new Date(von); d.setDate(d.getDate() - (d.getDay() + 6) % 7); while (d <= end) { const a0 = new Date(d), a1 = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7), z = a0.getDate() + '.' + (a0.getMonth() + 1) + '.'; g.push({ k: z, n: 'Woche ab ' + z, i: a => a.d >= a0 && a.d < a1 }); d = a1; } }
  for (const q of g) q.v = A.map(x => sum(x.l.filter(q.i).map(a => ({ v: vo[1](a) })), 'v'));
  const mz = (k, a) => k === 'kmh' ? a.kmh : a[k], tart = A.some(x => x.n === st.tart) ? st.tart : A[0].n, TL = l.filter(a => a.art === tart), ks = Object.keys(M).filter(k => TL.some(a => mz(k, a) != null)), tr = ks.includes(st.tr) ? st.tr : ks[0], m = M[tr];
  let T = TL.filter(a => mz(tr, a) != null), lahm = []; if (tr === 'pace' && T.length > 5) { const q = T.map(a => a.pace).sort((a, b) => a - b), gr = q[Math.floor(q.length / 2)] * 1.35; lahm = T.filter(a => a.pace > gr); T = T.filter(a => a.pace <= gr); }
  const pts = T.map(a => [+a.d, mz(tr, a), a]); let line = [];
  if (tr === 'vo2') pts.forEach((p, i) => { const v = pts[i - 1]; if (v && ((EIN.brueche || []).some(b => v[2].id < b && p[2].id >= b) || (v[2].ger && p[2].ger && v[2].ger !== p[2].ger))) line.push([p[0], null]); line.push(p); }); else for (let i = 4; i < pts.length; i++) line.push([pts[i][0], mit(pts.slice(i - 4, i + 1).map(p => p[1]))]);
  const xt = []; if (art === 'Woche') for (let k = 0; k < n; k += Math.max(1, Math.round(n / 5))) { const d = new Date(von.getFullYear(), von.getMonth(), von.getDate() + k); xt.push([+d, d.getDate() + '.' + (d.getMonth() + 1) + '.']); } else for (let k = mi(von) + 1, s = Math.max(1, Math.ceil(mon / (main.clientWidth < 560 ? 6 : 12))); k <= mi(end); k += s) xt.push([+new Date(Math.floor(k / 12), k % 12, 1), MO[k % 12].slice(0, 3) + (mon > 12 && k % 12 < s ? ' ' + String(Math.floor(k / 12)).slice(2) : '')]);
  const alt = STAND.aender && Date.now() - STAND.backup > 14 * TAG;
  main.innerHTML = `${alt ? `<div class="note row sp"><span>${STAND.backup ? `Dein letztes Backup ist vom ${zeit(STAND.backup)}. Seither gab es ${STAND.aender} Änderungen.` : 'Du hast auf diesem Gerät noch kein Backup gemacht.'}</span><button type="button" class="btn" data-tu="backup">Backup erstellen</button></div>` : ''}
  <section><div class="row sp"><h2>${n ? n === 365 ? 'Letztes Jahr' : 'Letzte ' + n + ' Tage' : 'Alle Aktivitäten'}</h2>${chips('per', [['all', 'Alles'], ['365', '1 Jahr'], ['90', '90 Tage'], ['30', '30 Tage']], st.per)}</div>
  <div class="figs">${A.map(x => { const k = sum(x.l, 'km'), h = sum(x.l, 'auf'), hm = x.l[0].fam === 'W'; return `<a href="#aktivitaeten" data-art="${x.h}" style="--c:${x.c}"><b class="n">${hm ? `${th(h)} <small>Hm</small>` : k ? `${f1(k)} <small>km</small>` : std(sum(x.l, 't'))}</b>${x.h}<br><span class="s dim">${[`${x.l.length}-mal`, hm && k ? f1(k) + ' km' : '', k || hm ? std(sum(x.l, 't')) : '', !hm && h && k ? th(h) + ' Hm' : ''].filter(Boolean).join(', ')}</span></a>`; }).join('')}</div></section>
  <section><div class="row sp"><h2>Umfang pro ${art}</h2>${chips('vol', [['h', 'Stunden'], ['km', 'Kilometer'], ['hm', 'Höhenmeter']], st.vol)}</div><div class="key">${A.map(x => `<span>${mk(x.c)}${x.h}</span>`).join('')}</div><div class="fig" id="c1" data-l="${vo[0]} pro ${art} nach Aktivitätsart"></div>
  <details><summary>Als Tabelle</summary><div class="scroll"><table><thead><tr><th>${art}${A.map(x => `<th>${x.h}`).join('')}<th>Total</thead>${g.map(q => `<tr><td>${q.n}${[...q.v, q.v.reduce((a, b) => a + b, 0)].map(v => `<td>${v ? vo[2](v) : '–'}`).join('')}`).join('')}</table></div></details></section>
  <section><h2>Entwicklung</h2><div class="two" style="margin-top:12px"><label class="f">Aktivitätsart<select id="tart">${opt(A.map(x => [x.n, x.n]), tart)}</select></label><label class="f">Messwert<select id="tr">${opt(ks.map(k => [k, M[k].n]), tr)}</select></label></div>
  <div class="key"><span><i class="mk" style="--c:${FARB[tart]};border-radius:50%"></i>${m.n} pro Aktivität, ${m.u}</span>${tr !== 'vo2' && pts.length > 4 ? '<span><i class="mk strich"></i>Mittel der letzten 5</span>' : ''}</div><div class="fig" id="c2" data-l="${m.n} im Zeitverlauf"></div><div class="pick s" id="pick"><span class="dim">Punkt antippen, um die Aktivität zu sehen.${m.inv ? ' Schneller ist oben.' : ''}</span></div>${m.h ? `<p class="s dim">${m.h}</p>` : ''}${lahm.length ? `<p class="s dim">Nicht im Diagramm, weil deutlich langsamer: ${lahm.map(a => `<a href="#a-${a.id}">${dj(a)} mit ${ms(a.pace)}</a>`).join(', ')}.</p>` : ''}</section>
  <section><h2>Zuletzt</h2><ul class="list">${D.slice(-5).reverse().map(item).join('')}</ul></section>`;
  draws = [() => stapel($('#c1'), g, A, vo[2]), () => plot($('#c2'), { h: 270, m, x0: +von, x1: +end + TAG, xt, s: [{ pts, dots: 1, c: FARB[tart], op: .75 }, { pts: line, line: 1, c: 'var(--ink)' }], near: pts, pick: p => { const a = p[2]; $('#pick').innerHTML = `<span><strong>${dj(a)}</strong> ${m.f(p[1])} ${m.u}, ${gross(a)}</span><a class="btn" href="#a-${a.id}">Öffnen</a>`; } })];
};
const KEIN = '–ohne–', find = () => { const q = st.q.trim().toLowerCase().split(/\s+/).filter(Boolean); return D.filter(a => { if (st.art && a.art !== st.art) return false; if (st.shoe && (a.schuh || KEIN) !== st.shoe) return false; const t = [dk(a), MO[a.d.getMonth()], a.d.getFullYear(), TG[a.d.getDay()], a.art, sn(a.schuh), a.notiz].join(' ').toLowerCase(); return q.every(w => t.includes(w)); }); };
const SORT = { neu: ['Neuste zuerst', (a, b) => b.utc - a.utc], alt: ['Älteste zuerst', (a, b) => a.utc - b.utc], weit: ['Längste Distanz', (a, b) => (b.km || 0) - (a.km || 0)], lang: ['Längste Dauer', (a, b) => b.t - a.t], pace: ['Schnellste Pace', (a, b) => (a.pace || 1e9) - (b.pace || 1e9)], puls: ['Höchster Puls Ø', (a, b) => (b.p || 0) - (a.p || 0)], hm: ['Meiste Höhenmeter', (a, b) => (b.auf || 0) - (a.auf || 0)] };
const fuell = () => {
  const l = find().sort(SORT[st.sort][1]); let mo = -1, h = ''; const grp = st.sort === 'neu' || st.sort === 'alt';
  for (const a of l) { if (grp && mi(a.d) !== mo) { mo = mi(a.d); h += (h ? '</ul>' : '') + `<h3 class="mon">${MO[mo % 12]} ${Math.floor(mo / 12)}</h3><ul class="list">`; } else if (!h) h = '<ul class="list">'; h += item(a); }
  $('#res').innerHTML = `<p class="s dim" style="margin-top:14px" role="status">${l.length} von ${D.length}, ${f1(sum(l, 'km'))} km, ${std(sum(l, 't'))}</p>` + (h ? h + '</ul>' : '<p style="margin-top:18px">Keine Treffer. Ändere die Suche oder die Filter.</p>');
};
V.aktivitaeten = () => {
  if (!D.length) { main.innerHTML = leer(); return; } const A = arten(), su = new Set(D.map(a => a.schuh).filter(Boolean)); if (st.art && !A.includes(st.art)) st.art = '';
  main.innerHTML = `<section><h2>Aktivitäten</h2><div class="row" style="margin-top:14px"><input type="search" id="q" placeholder="Suchen, auch in Notizen" aria-label="Suchen" value="${esc(st.q)}"></div><div style="margin-top:8px">${chips('art', [['', 'Alle'], ...A.map(x => [x, x, FARB[x]])], st.art)}</div>
  <div class="two" style="margin-top:10px"><label class="f">Schuh<select id="shoe">${opt([['', 'Alle Schuhe'], ...SCH.filter(s => su.has(s.id)).map(s => [s.id, s.name]), [KEIN, 'Ohne Schuh']], st.shoe)}</select></label><label class="f">Sortieren<select id="sort">${opt(Object.entries(SORT).map(([k, v]) => [k, v[0]]), st.sort)}</select></label></div><div id="res"></div></section>`; fuell();
};
const stufen = (a, k) => { let t = 0; return a.r.map(r => { const q = [t / 60, (t + r[0]) / 60, lapv(a, r, k), r]; t += r[0]; return q; }); }, runden = a => LAP.filter(k => a.r.length > 1 && a.r.some(r => lapv(a, r, k) != null));
V.detail = a => {
  const i = D.indexOf(a), vor = D[i - 1], nach = D[i + 1], c = FARB[a.art], ks = runden(a), lk = ks.includes(st.lap) ? st.lap : ks[0], L = a.fam === 'L', amp = k => { const z = L ? zone(k, a[k]) : null; return z == null ? '' : `<i class="amp" style="--c:${ZF[z]}" title="Bereich ${ZN[z]}"></i>`; };
  const v = (k, n, x, zk) => a[k] != null ? `<div><b class="n">${x(a[k])}</b><span>${zk ? amp(zk) : ''}${n}</span></div>` : '', e = (f, u) => x => f(x) + ` <small>${u}</small>`, zonen = L && ['kad', 'bk', 'osz', 'vr', 'bal', 'bv'].some(k => a[k] != null);
  main.innerHTML = `<section><div class="row sp"><a class="btn" href="#aktivitaeten">Alle Aktivitäten</a><div class="row"><a class="btn" ${vor ? `href="#a-${vor.id}"` : 'aria-disabled="true"'}>Früher</a><a class="btn" ${nach ? `href="#a-${nach.id}"` : 'aria-disabled="true"'}>Später</a></div></div>
  <h2 style="margin-top:20px">${TG[a.d.getDay()]}, ${a.d.getDate()}. ${MO[a.d.getMonth()]} ${a.d.getFullYear()}</h2><p>${mk(c)}${esc(a.art)} um ${uz(a)}${a.profil && a.profil !== a.art && a.profil !== a.art0 ? `<span class="dim">, Uhrprofil ${esc(a.profil)}</span>` : ''} <button type="button" class="link" data-tu="art">Art ändern</button></p>
  <div class="vals">${v('km', 'Distanz' + (a.uhr ? `, Uhr ${f2(a.uhr)}` : ''), e(f2, 'km'))}${v('t', 'Bewegungszeit', std)}${a.pace ? `<div><b class="n">${ms(a.fam === 'S' ? a.pace / 10 : a.pace)}</b><span>Pace pro ${a.fam === 'S' ? '100 m' : 'km'}</span></div>` : ''}${v('kmh', 'Geschwindigkeit', e(f1, 'km/h'))}${v('p', 'Puls Ø', f0)}${v('px', 'Puls max.', f0)}${v('auf', 'Aufstieg', e(th, 'm'))}${v('ab', 'Abstieg', e(th, 'm'))}${v('kad', 'Kadenz', f0, 'kad')}${v('bk', 'Bodenkontakt', e(f0, 'ms'), 'bk')}${v('osz', 'Oszillation', e(f1, 'cm'), 'osz')}${v('vr', 'Vertical Ratio', e(f1, '%'), 'vr')}${v('sl', 'Schrittlänge', e(f2, 'm'))}${v('bal', 'Balance links', e(f1, '%'), 'bal')}${v('w', 'Leistung Ø', e(f0, 'W'))}${v('wkg', 'Leistung pro kg', e(f2, 'W'))}${v('bv', 'Bremsverlust', e(f1, 'cm/s'), 'bv')}${v('bvp', 'Bremsverlust', e(f1, '%'))}${v('al', 'Aufprallbelastung', e(f1, 'km'))}${a.ra != null ? `<div><b class="n">${a.ra} <small>→</small> ${a.re} <small>%</small></b><span>Ausdauerreserve</span></div>` : ''}${a.ba != null ? `<div><b class="n">${a.ba} <small>→</small> ${a.be}</b><span>Body Battery</span></div>` : ''}${v('te', 'Trainingseffekt', f1)}${v('vo2', 'VO2max der Uhr', f1)}${v('temp', 'Temperatur Uhr', e(f0, '°C'))}</div>
  ${zonen ? '<p class="s dim" style="margin-top:12px">Farbpunkte nach Garmin: violett und blau sind besser als der Durchschnitt, grün ist das Mittelfeld, orange und rot liegen darunter. Das Tempo ist nicht berücksichtigt.</p>' : ''}
  ${a.hin.map(h => `<p class="note">${esc(h)}</p>`).join('')}${a.zulang && !a.hand ? `<div class="note row sp"><span>${a.uhr ? `Die Uhr misst ${f1((a.uhr / a.km - 1) * 100)} % mehr als ihre GPS-Spur. Angezeigt ist die Distanz der GPS-Spur.` : 'Angezeigt ist die Distanz der Uhr, obwohl sie deutlich über der GPS-Spur liegt.'}</span><button type="button" class="btn" data-tu="dist">${a.uhr ? 'Uhrdistanz verwenden' : 'GPS-Distanz verwenden'}</button></div>` : ''}</section>
  <section class="eing"><label class="f">Notiz<textarea id="notiz" rows="3" placeholder="z. B. Wie hast du dich gefühlt? Schlaf, Wetter, Verpflegung">${esc(a.notiz)}</textarea></label>${'LW'.includes(a.fam) ? `<label class="f">Schuh${a.schaetz ? ' (Zuordnung geschätzt)' : ''}<select id="schuh">${schuhOpt(a.schuh)}</select></label>` : ''}<p class="s dim" id="nst" role="status">Änderungen werden automatisch gespeichert.</p></section>
  <section id="ks"><div class="row sp"><h3>Route</h3><div id="rf"></div></div><div id="karte" class="karte"><p class="dim" style="padding:16px">${a.fit ? 'Route wird geladen …' : ''}</p></div><div id="leg"></div></section>
  ${a.mp ? `<section><h3>Puls pro Minute</h3><div class="fig" id="c1" data-l="Pulsverlauf"></div></section>` : ''}${a.mt && a.pace ? `<section><h3>Pace pro Minute</h3><div class="fig" id="c6" data-l="Paceverlauf"></div><p class="s dim">Schneller ist oben.</p></section>` : ''}${a.mh ? `<section><h3>Höhe in Metern</h3><div class="fig" id="c2" data-l="Höhenverlauf"></div></section>` : ''}${a.mw ? `<section><h3>Leistung pro Minute in Watt</h3><div class="fig" id="c4" data-l="Leistungsverlauf"></div></section>` : ''}${a.mb ? `<section><h3>Bremsverlust pro Minute in Prozent</h3><div class="fig" id="c5" data-l="Verlauf des Bremsverlusts"></div><p class="s dim">Tiefer ist besser.</p></section>` : ''}
  ${ks.length ? `<section><div class="row sp"><h3>Verlauf pro Runde</h3><select id="lap" aria-label="Messwert der Runden">${opt(ks.map(k => [k, M[k].n]), lk)}</select></div><div class="fig" id="c3" data-l="Rundenwerte"></div><p class="s dim">Jede Stufe ist eine Runde, die Breite zeigt ihre Dauer.${lk === 'pace' ? ' Schneller ist oben.' : ''}</p><div class="scroll"><table><thead><tr><th>Runde<th>Distanz<th>Zeit${a.pace ? '<th>Pace' : ''}<th>Puls Ø<th>max.<th>Kadenz${a.w ? '<th>Watt' : ''}${a.bv ? '<th>Bremsen %' : ''}${a.bk ? '<th>Bodenk. ms<th>Oszill. cm<th>Ratio %<th>Schritt m<th>Balance %' : ''}<th>Hm auf<th>ab</thead>${a.r.map((r, n) => `<tr><td>${n + 1}<td>${th(r[1])} m<td>${ms(r[0])}${[...(a.pace ? [lapv(a, r, 'pace') && ms(lapv(a, r, 'pace'))] : []), r[2], r[3], r[4], ...(a.w ? [r[12]] : []), ...(a.bv ? [r[14] && f1(r[14])] : []), ...(a.bk ? [r[5] && f0(r[5]), r[6] && f1(r[6]), r[7] && f1(r[7]), r[8] && f2(r[8]), r[9] && f1(r[9])] : []), r[10], r[11]].map(x => `<td>${x ?? '–'}`).join('')}`).join('')}</table></div></section>` : ''}
  <section><div class="row"><button type="button" class="btn" data-tu="vergleich">Vergleichen</button>${a.fit ? '<button type="button" class="btn" data-tu="fit">Original-FIT speichern</button>' : ''}<button type="button" class="btn rot" data-tu="weg">Aktivität löschen</button></div></section>`;
  const x1 = Math.max(a.tg || a.t, 1), zeig = x => karte?.minute(x), lin = (id, arr, m, e, flaeche, kappe) => arr && $(id) && draws.push(() => plot($(id), { m, x0: 0, x1, xt: mt(x1), h: id === '#c1' ? 220 : 180, kappe, s: [{ pts: arr.map((y, x) => [x + .5, y]), line: 1, area: flaeche, c }], zeig, tip: x => { const y = arr[Math.floor(x)]; return `Minute ${Math.floor(x)}<br><b>${y == null ? 'kein Wert' : m.f(y) + ' ' + e}</b>`; } })); draws = [];
  lin('#c1', a.mp, M.p, 'Puls', 1); lin('#c6', a.mt && a.mt.map(v => v && v < 1500 ? v / (a.fam === 'S' ? 10 : 1) : null), M.pace, a.fam === 'S' ? '/100 m' : '/km', 0, 1); lin('#c2', a.mh, { f: th }, 'm', 1); lin('#c4', a.mw, M.w, 'W'); lin('#c5', a.mb, M.bvp, '%');
  if (ks.length) { const q = stufen(a, lk); draws.push(() => plot($('#c3'), { m: M[lk], x0: 0, x1: q.at(-1)[1], xt: mt(q.at(-1)[1]), s: [{ step: q, c }], tip: x => { const n = q.findIndex(z => x <= z[1] + 1e-6), z = q[n]; return z && `Runde ${n + 1}, ${th(z[3][1])} m<br><b>${z[2] == null ? 'kein Wert' : M[lk].f(z[2]) + ' ' + M[lk].u}</b>`; } })); }
  route(a);
};
async function route(a) {
  const nr = ++offen, k = $('#karte'), ohne = t => { k.className = 'note'; k.textContent = t; };
  if (!a.fit) return ohne('Für diese Aktivität ist keine Route gespeichert. Importiere die originale FIT-Datei, dann ergänzt die App die Route.');
  let P; try { const f = await db.hol('fit', a.fit); if (!f) return ohne('Die Originaldatei fehlt auf diesem Gerät. Importiere sie erneut, um die Route zu sehen.'); P = spur(lies(f.daten), a.utc, a.tg || a.t, a.uhr || a.zulang); } catch { return ohne('Die Route konnte nicht gelesen werden.'); }
  if (nr !== offen || !k.isConnected) return; if (P.length < 10) { $('#ks').remove(); return; }
  const gl = (key, n) => P.map((_, i) => { let s = 0, m = 0; for (let j = Math.max(0, i - n); j <= Math.min(P.length - 1, i + n); j++) if (P[j][key] != null) { s += P[j][key]; m++; } return m ? s / m : null; }), pace = a.fam === 'L' || a.fam === 'W' || a.fam === 'S';
  const F = { pace: { n: pace ? 'Pace' : 'Tempo', w: gl('v', 7), t: v => pace ? (v > .4 ? ms(1000 / v / (a.fam === 'S' ? 10 : 1)) + (a.fam === 'S' ? '/100 m' : '/km') : 'steht') : f1(v * 3.6) + ' km/h' }, p: { n: 'Puls', w: gl('p', 3), t: v => f0(v) + ' Puls' }, h: { n: 'Höhe', w: gl('h', 3), t: v => th(v) + ' m' }, w: { n: 'Leistung', w: gl('w', 7), t: v => f0(v) + ' W' } }, da = Object.keys(F).filter(x => F[x].w.filter(v => v != null).length > P.length / 2); if (!da.length) da.push('pace');
  k.textContent = ''; const ausland = !inCH(P[P.length >> 1].la, P[P.length >> 1].lo), ch = EIN.karte === 'farbe' || EIN.karte === 'grau', art = EIN.karte === 'aus' ? '' : ch && !ausland ? EIN.karte : DATEI ? '' : 'osm'; karte = new Karte(k, P, { karte: art });
  const warum = () => EIN.karte === 'aus' ? 'Die Karte ist unter «Daten» ausgeschaltet.' : !art ? (ch ? 'Diese Route liegt ausserhalb der Landeskarte. Die Karte dafür kommt von OpenStreetMap und geht nur über die Webadresse der App.' : 'OpenStreetMap geht nur über die Webadresse der App. Wähle unter «Daten» die Landeskarte, sie geht auch so.') : karte?.grund === 'gesperrt' ? 'Der Kartenserver lehnt die Anfrage ab.' + (art === 'osm' ? ' Meist entfernt ein Werbe- oder Trackingblocker die Angabe, von welcher Webseite sie kommt. Erlaube sie für tile.openstreetmap.org.' : ' Versuche es später nochmals.') : karte?.grund ? (navigator.onLine ? 'Der Kartenserver ist gerade nicht erreichbar.' : art === 'osm' ? 'Du bist offline, und OpenStreetMap braucht Internet.' : 'Du bist offline, und dieser Ausschnitt ist noch nicht gespeichert.') : ''; karte.melde = () => { if (nr === offen && $('#warum')) $('#warum').textContent = warum(); }; karte.beschr = p => { const i = P.indexOf(p); return `Minute ${Math.floor(p.t)}: ` + da.map(x => F[x].w[i] == null ? '' : F[x].t(F[x].w[i])).filter(Boolean).join(', '); };
  const mal = () => { const s = da.includes(st.rf) ? st.rf : da[0], w = F[s].w, q = w.filter(v => v != null).sort((a, b) => a - b), lo = q[Math.floor(q.length * .04)] ?? 0, hi = q[Math.floor(q.length * .96)] ?? 1; karte.faerbe(w.map(v => v == null ? '#777' : farbe(Math.round((v - lo) / ((hi - lo) || 1) * 24) / 24))); $('#rf').innerHTML = chips('rf', da.map(x => [x, F[x].n]), s); $('#leg').innerHTML = `<div class="leg"><span>${F[s].t(lo)}</span><i style="background:linear-gradient(90deg,${[0, .33, .67, 1].map(farbe).join()})"></i><span>${F[s].t(hi)}</span></div><p class="s dim">S ist der Start, Z das Ziel. Tippe auf die Route für Einzelwerte.</p><p class="s" id="warum">${esc(warum())}</p>`; };
  $('#rf').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { st.rf = b.dataset.v; mal(); } }); mal();
}
// Karten zu allen Routen aus dem Offline-Archiv von swisstopo laden. Was schon gespeichert ist, wird übersprungen.
async function kartenLaden() {
  const q = KARTEN[EIN.karte]; let stopp = false, aus = 0; const halt = () => stopp, lauf = t => dialog(`<form method="dialog"><h2>${t}</h2><p id="fz">Einen Moment …</p><progress id="fb" max="1" value="0"></progress><div class="row ende"><button class="btn">Abbrechen</button></div></form>`, () => { stopp = true; }), zeig = (t, i, n) => { if ($('#fz')) { $('#fz').textContent = t; $('#fb').value = n ? i / n : 0; } }, ende = (t, x) => dialog(`<form method="dialog"><h2>${t}</h2><p>${esc(x)}</p><div class="row ende"><button class="btn voll">Fertig</button></div></form>`, () => show());
  try {
    lauf('Routen werden geprüft'); const da = new Set(await kAlle()), w = new Map(), l = D.filter(a => a.fit); let i = 0, routen = 0;
    for (const a of l) {
      if (stopp) return; zeig(`${++i} von ${l.length} Aktivitäten`, i, l.length); await new Promise(r => setTimeout(r)); const f = await db.hol('fit', a.fit); let P = []; try { if (f) P = spur(lies(f.daten), a.utc, a.tg || a.t); } catch { /* ohne Route */ } if (P.length < 10) continue; if (!inCH(P[P.length >> 1].la, P[P.length >> 1].lo)) { aus++; continue; } routen++;
      for (const p of P) for (let z = 10; z <= 16; z++) { const [x, y] = kachelXY(p.la, p.lo, z); for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { const s = `${q.id}/${z}/${x + dx}/${y + dy}`; if (!da.has(s) && !w.has(s)) w.set(s, [s, z, x + dx, y + dy]); } }
    }
    const zusatz = aus ? ` ${aus > 1 ? aus + ' Routen liegen' : 'Eine Route liegt'} ausserhalb der Landeskarte.` : ''; if (!w.size) return ende('Karten sind vollständig', routen ? `Für ${routen} Routen ist alles gespeichert.${zusatz}` : 'Keine deiner Aktivitäten hat eine Route in der Schweiz.');
    zeig('Kartenarchiv wird durchsucht …'); const fund = await finde(q.archiv, [...w.values()], (i, n) => zeig(`Kartenarchiv wird durchsucht, ${i} von ${n}`, i, n), halt); if (stopp) return; const g = fund.reduce((s, f) => s + f[2], 0); if (!fund.length) return ende('Keine Karten gefunden', 'Das Kartenarchiv enthält zu deinen Routen nichts Neues.');
    const ja = await new Promise(r => dialog(`<form method="dialog"><h2>Karten laden?</h2><p>Zu ${routen} Routen fehlen ${th(fund.length)} Kartenbilder, zusammen ${mb(g)}. Am besten im WLAN.</p>${zusatz ? `<p class="dim">${zusatz}</p>` : ''}<div class="row ende"><button class="btn" value="">Abbrechen</button><button class="btn voll" value="ja">Laden</button></div></form>`, v => r(v === 'ja'))); if (!ja) return;
    stopp = false; lauf('Karten werden geladen'); navigator.storage?.persist?.(); const n = await hole(q.archiv, fund, (i, m) => zeig(`${th(i)} von ${th(m)} Kartenbildern`, i, m), halt); if (stopp) { show(); return toast(`${th(n)} Kartenbilder gespeichert. Den Rest kannst du später laden.`); } ende('Karten gespeichert', `${th(n)} Kartenbilder. Deine Routen in der Schweiz siehst du jetzt auch offline mit Karte.`);
  } catch (e) { if (stopp) return; ende('Karten konnten nicht geladen werden', `${navigator.onLine ? (e instanceof TypeError ? 'Der Kartenserver ist nicht erreichbar.' : fehlt(e)) : 'Du bist offline.'} Bereits Geladenes bleibt gespeichert. Auch jeder Ausschnitt, den du mit Internet ansiehst, wird gespeichert.`); }
}
V.vergleich = () => {
  if (D.length < 2) { main.innerHTML = D.length ? '<section><h2>Vergleichen</h2><p>Dafür brauchst du mindestens zwei Aktivitäten.</p></section>' : leer(); return; }
  const l = [...D].reverse(); if (!by[st.A]) st.A = l[0].id; if (!by[st.B] || st.B === st.A) st.B = (l.find(b => b.art === by[st.A].art && b.id !== st.A && b.utc < by[st.A].utc) || l.find(b => b.id !== st.A)).id; const A = by[st.A], B = by[st.B], o = l.map(a => [a.id, `${dj(a)} ${a.art}, ${gross(a)}`]), ca = 'var(--ink)', cb = 'var(--L)';
  const ro = [['Distanz', 'km', f2, 'km'], ['Bewegungszeit', 't', std], ['Pace', 'pace', ms], ['Geschwindigkeit', 'kmh', f1, 'km/h'], ['Puls Ø', 'p', f0], ['Puls max.', 'px', f0], ['Aufstieg', 'auf', th, 'm'], ['Abstieg', 'ab', th, 'm'], ['Kadenz', 'kad', f0], ['Bodenkontakt', 'bk', f0, 'ms'], ['Oszillation', 'osz', f1, 'cm'], ['Vertical Ratio', 'vr', f1, '%'], ['Schrittlänge', 'sl', f2, 'm'], ['Balance links', 'bal', f1, '%'], ['Leistung', 'w', f0, 'W'], ['Leistung pro kg', 'wkg', f2, 'W'], ['Bremsverlust', 'bv', f1, 'cm/s'], ['Bremsverlust', 'bvp', f1, '%'], ['Aufprallbelastung', 'al', f1, 'km'], ['Trainingseffekt', 'te', f1], ['Temperatur Uhr', 'temp', f0, '°C']].filter(r => A[r[1]] != null || B[r[1]] != null);
  const dif = r => { const a = A[r[1]], b = B[r[1]]; if (a == null || b == null) return ''; const d = a - b; return (d > 0 ? '+' : d < 0 ? '−' : '±') + r[2](Math.abs(d)); }, ka = runden(A), ks = runden(B).filter(k => ka.includes(k)), lk = ks.includes(st.lap) ? st.lap : ks[0], x1 = Math.max(A.tg, B.tg), key = `<div class="key"><span>${mk(ca)}A: ${dj(A)}</span><span>${mk(cb)}B: ${dj(B)}</span></div>`;
  main.innerHTML = `<section><h2>Zwei Aktivitäten vergleichen</h2><div class="two" style="margin-top:14px"><label class="f">Aktivität A<select id="A">${opt(o, A.id)}</select></label><label class="f">Aktivität B<select id="B">${opt(o, B.id)}</select></label></div><table class="cmp"><thead><tr><th>Wert<th>A: ${dj(A)}<th>B: ${dj(B)}<th>A minus B</thead>${ro.map(r => `<tr><td>${r[0]}${[A, B].map(a => `<td>${a[r[1]] != null ? r[2](a[r[1]]) + (r[3] ? ' ' + r[3] : '') : '–'}`).join('')}<td>${dif(r)}`).join('')}</table>
  <p class="s dim" style="margin-top:10px">Schuh A: ${esc(sn(A.schuh) || 'keiner')}. Schuh B: ${esc(sn(B.schuh) || 'keiner')}.</p><p class="row" style="margin-top:10px"><a class="btn" href="#a-${A.id}">A öffnen</a><a class="btn" href="#a-${B.id}">B öffnen</a></p></section>
  ${A.mp && B.mp ? `<section><h3>Puls pro Minute</h3>${key}<div class="fig" id="c1" data-l="Pulsverlauf beider Aktivitäten"></div></section>` : ''}${ks.length ? `<section><div class="row sp"><h3>Verlauf pro Runde</h3><select id="lap" aria-label="Messwert der Runden">${opt(ks.map(k => [k, M[k].n]), lk)}</select></div>${key}<div class="fig" id="c3" data-l="Rundenwerte beider Aktivitäten"></div></section>` : ''}`;
  const Q = a => a.mp.map((y, x) => [x + .5, y]), pu = (a, x) => a.mp[Math.floor(x)] ?? '–'; draws = []; if ($('#c1')) draws.push(() => plot($('#c1'), { m: M.p, x0: 0, x1, xt: mt(x1), s: [{ pts: Q(B), line: 1, c: cb }, { pts: Q(A), line: 1, c: ca }], tip: x => `Minute ${Math.floor(x)}<br>A <b>${pu(A, x)}</b><br>B <b>${pu(B, x)}</b>` }));
  if (ks.length) { const a = stufen(A, lk), b = stufen(B, lk), e = Math.max(a.at(-1)[1], b.at(-1)[1]), w = (q, x) => { const z = q.find(z => x <= z[1]); return z && z[2] != null ? M[lk].f(z[2]) : '–'; }; draws.push(() => plot($('#c3'), { m: M[lk], x0: 0, x1: e, xt: mt(e), s: [{ step: b, c: cb }, { step: a, c: ca }], tip: x => `Minute ${Math.floor(x)}<br>A <b>${w(a, x)}</b><br>B <b>${w(b, x)}</b>` })); }
};
const pulsBei = (a, s) => { if (!a.mt || !a.mp) return null; const v = []; for (let i = 5; i < a.mt.length; i++) if (a.mt[i] && Math.abs(a.mt[i] - s) <= 15 && a.mp[i]) v.push(a.mp[i]); return v.length >= 5 ? mit(v) : null; };
V.auswertung = () => {
  const L = D.filter(a => a.fam === 'L'); if (!L.length) { main.innerHTML = D.length ? '<section><h2>Auswertung</h2><p>Hier erscheinen Auswertungen, sobald du einen Lauf importiert hast.</p></section>' : leer(); return; }
  const PS = L.map(a => [+a.d, pulsBei(a, st.ps), a]).filter(p => p[1] != null), gl = PS.map((p, i) => i < 4 ? null : [p[0], mit(PS.slice(i - 4, i + 1).map(q => q[1]))]).filter(Boolean), xt = [], m0 = mi(PS[0]?.[2].d || L[0].d), m1 = mi(L.at(-1).d), s = Math.max(1, Math.ceil((m1 - m0) / (main.clientWidth < 560 ? 6 : 12))); for (let k = m0 + 1; k <= m1; k += s) xt.push([+new Date(Math.floor(k / 12), k % 12, 1), MO[k % 12].slice(0, 3)]);
  const neu = PS.slice(-3), frueh = PS.slice(-8, -3), dp = neu.length === 3 && frueh.length >= 3 ? mit(neu.map(p => p[1])) - mit(frueh.map(p => p[1])) : null;
  const ST = [['kad', 'Kadenz', 'Schritte pro Minute'], ['bk', 'Bodenkontakt', 'ms'], ['osz', 'Oszillation', 'cm'], ['vr', 'Vertical Ratio', '%'], ['bv', 'Bremsverlust', 'cm/s']].map(([k, n, u]) => { const q = L.filter(a => a[k] != null).slice(-10), x = mit(q.slice(-5).map(a => a[k])), y = q.length === 10 ? mit(q.slice(0, 5).map(a => a[k])) : null; return { k, n, u, x, y, z: zone(k, x), a: Math.min(5, q.length) }; }).filter(s => s.x != null), bal = L.filter(a => a.bal).slice(-5), bm = mit(bal.map(a => a.bal));
  const posi = s => { const z = GZ[s.k], g = [z.r[0], ...z.g, z.r[1]], f = (s.x - g[s.z]) / (g[s.z + 1] - g[s.z]); return (s.z + Math.max(.04, Math.min(.96, f))) * 20; }, richt = s => { if (s.y == null) return ''; const d = s.x - s.y, f = GZ[s.k].f; if (f(Math.abs(d)) === f(0)) return 'unverändert zu den 5 Läufen davor'; return `${d > 0 ? '+' : '−'}${f(Math.abs(d))} zu den 5 Läufen davor, ${d > 0 === !!GZ[s.k].hoch ? 'besser' : 'schwächer'}`; };
  const W = L.filter(a => a.w).slice(-12).reverse(), C = L.filter(a => a.mb && a.mk).slice(-6), pt = C.flatMap(a => a.mb.map((y, i) => [a.mk[i], y, a, a === C.at(-1) ? 'var(--L)' : 'var(--dim)', i]).filter(p => p[1] != null && p[0] >= 160)), k0 = Math.min(...pt.map(p => p[0])), k1 = Math.max(...pt.map(p => p[0])), tx = []; for (let k = Math.ceil(k0 / 5) * 5; k <= k1; k += 5) tx.push([k, String(k)]); const AL = W.filter(a => a.al && a.km), mx = Math.max(...AL.flatMap(a => [a.al, a.km]), 1);
  main.innerHTML = `<section><div class="row sp"><h2>Puls bei gleicher Pace</h2><a class="btn" href="#vergleich">Zwei Läufe vergleichen</a></div><p class="dim">Sinkt der Puls über Wochen, wirst du fitter. Hitze, Steigung, Müdigkeit und Krankheit treiben ihn nach oben.</p>${chips('ps', [['330', '5:30'], ['345', '5:45'], ['360', '6:00'], ['375', '6:15'], ['390', '6:30']], String(st.ps))}
  ${PS.length ? `${dp != null ? `<p style="margin-top:12px">Deine letzten 3 Läufe mit dieser Pace: Puls <strong>${f0(mit(neu.map(p => p[1])))}</strong> im Mittel, ${Math.abs(dp) < 1 ? 'praktisch gleich wie' : `${f0(Math.abs(dp))} Schläge ${dp < 0 ? 'tiefer' : 'höher'} als`} bei den ${frueh.length} Läufen davor.</p>` : ''}<div class="fig" id="c1" data-l="Puls bei ${ms(st.ps)} pro Kilometer im Zeitverlauf"></div><div class="pick s" id="pick"><span class="dim">Ein Punkt pro Lauf. Gezählt sind Minuten mit ${ms(st.ps - 15)} bis ${ms(st.ps + 15)}/km, ab Minute 6. Die Linie ist das Mittel der letzten 5.</span></div>` : '<p style="margin-top:12px">Für diese Pace gibt es noch keinen Lauf mit genügend Minuten.</p>'}</section>
  ${ST.length ? `<section><h2>Laufstil</h2><p class="dim">Mittel der letzten 5 Läufe auf den Farbbereichen von Garmin. Links ist besser.</p>${ST.map(s => `<div class="stil"><div class="row sp"><strong>${s.n}</strong><span><b class="n">${GZ[s.k].f(s.x)}</b> ${s.u}</span></div><div class="zone">${ZF.map(c => `<i style="--c:${c}"></i>`).join('')}<b style="left:${posi(s)}%"></b></div><p class="s dim">${s.a < 5 ? `Erst ${s.a} ${s.a > 1 ? 'Läufe' : 'Lauf'} mit diesem Wert. ` : ''}Bereich ${ZN[s.z]}${richt(s) ? '. ' + richt(s)[0].toUpperCase() + richt(s).slice(1) : ''}.</p></div>`).join('')}${bm ? `<div class="stil"><div class="row sp"><strong>Balance links</strong><span><b class="n">${f1(bm)}</b> %</span></div><p class="s dim">${['', '', 'Ausgeglichen', 'Leicht einseitig', 'Deutlich einseitig'][zone('bal', bm)]}, 50 % wäre symmetrisch.</p></div>` : ''}<p class="s dim">Die Bereiche vergleichen dich mit anderen Läuferinnen und Läufern. Das Tempo ist nicht berücksichtigt: Schnelle Läufe ergeben meist bessere Werte.</p></section>` : ''}
  ${W.length ? `<section><h2>Leistung und Bremsen</h2><div class="scroll"><table><thead><tr><th>Lauf<th>Pace<th>Watt<th>Bremsen<br>%<th>Aufprall<br>km<th>Bremsen<br>cm/s<th>Watt/kg<th>Watt pro<br>Herzschlag</thead>${W.map(a => `<tr><td><a href="#a-${a.id}">${dj(a)}, ${f1(a.km)} km</a><td>${ms(a.pace)}<td>${a.w}<td>${a.bvp ? f1(a.bvp) : '–'}<td>${a.al ? f1(a.al) : '–'}<td>${a.bv ? f1(a.bv) : '–'}<td>${a.wkg ? f2(a.wkg) : '–'}<td>${a.bal && a.p ? f2(a.w / a.p) : '–'}`).join('')}</table></div></section>` : ''}
  ${pt.length ? `<section><h2>Kadenz und Bremsverlust</h2><div class="key"><span><i class="mk" style="--c:var(--L);border-radius:50%"></i>${dj(C.at(-1))}</span>${C.length > 1 ? `<span><i class="mk" style="--c:var(--dim);border-radius:50%"></i>${C.length > 2 ? C.length - 1 + ' Läufe' : '1 Lauf'} davor</span>` : ''}</div><div class="fig" id="c2" data-l="Bremsverlust in Prozent je nach Kadenz"></div><div class="pick s" id="pick2"><span class="dim">Waagrecht Schritte pro Minute, senkrecht Bremsverlust in Prozent. Ein Punkt ist eine Laufminute, tiefer ist besser.</span></div></section>` : ''}
  ${AL.length ? `<section><h2>Aufprallbelastung</h2><p class="dim">Wie viele lockere, flache Kilometer hätten die Beine gleich stark belastet?</p><div class="key"><span>${mk('var(--dim)')}gelaufen</span><span>${mk('var(--L)')}Belastung</span></div>${AL.map(a => `<div class="load"><div class="row sp"><strong>${dj(a)}</strong><span class="s">${f1(a.km)} km gelaufen, ${f1(a.al)} km Belastung, Faktor ${f2(a.al / a.km)}</span></div><i style="--c:var(--dim);width:${a.km / mx * 100}%"></i><i style="--c:var(--L);width:${a.al / mx * 100}%"></i></div>`).join('')}</section>` : ''}
  <section><h2>Was die Werte bedeuten</h2><dl>${[['Kadenz', 'Schritte pro Minute. Mehr kurze Schritte bremsen meist weniger.'], ['Bodenkontakt', 'So lange steht der Fuss bei jedem Schritt am Boden.'], ['Oszillation und Vertical Ratio', 'So stark hüpfst du, in Zentimetern und im Verhältnis zur Schrittlänge.'], ['Leistung', 'Schätzung der Uhr in Watt. Nur mit eigenen Läufen auf derselben Uhr vergleichbar.'], ['Bremsverlust', 'So viel Tempo verlierst du bei jedem Aufsetzen. Der Prozentwert ist fairer, weil der andere mit dem Tempo steigt.'], ['Aufprallbelastung', 'Belastung für Muskeln, Sehnen und Gelenke, umgerechnet in lockere Kilometer.'], ['Ausdauerreserve', 'Schätzung der Uhr, wie viel Energie noch übrig ist.']].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl></section>`;
  draws = []; if (PS.length) draws.push(() => plot($('#c1'), { h: 250, m: M.p, x0: PS[0][0] - TAG * 3, x1: +L.at(-1).d + TAG * 3, xt, s: [{ pts: PS, dots: 1, c: 'var(--L)', op: .8 }, { pts: gl, line: 1, c: 'var(--ink)' }], near: PS, pick: p => { $('#pick').innerHTML = `<span><strong>${dj(p[2])}</strong> Puls ${f0(p[1])}, ${gross(p[2])}</span><a class="btn" href="#a-${p[2].id}">Öffnen</a>`; } }));
  if (pt.length) draws.push(() => plot($('#c2'), { h: 260, m: { f: f1 }, x0: k0 - 1, x1: k1 + 1, xt: tx, s: [{ pts: pt, dots: 1, op: .7 }], near: pt, pick: p => { $('#pick2').innerHTML = `<span><strong>${dj(p[2])}, Minute ${p[4]}</strong> Kadenz ${f0(p[0])}, Bremsverlust ${f1(p[1])} %</span><a class="btn" href="#a-${p[2].id}">Öffnen</a>`; } }));
};
V.schuhe = () => {
  const l = schuhe().map(s => { const x = D.filter(a => a.schuh === s.id); return { s, x, km: (s.plus || 0) + sum(x, 'km'), ge: sum(x.filter(a => a.schaetz), 'km') }; }).sort((a, b) => b.s.aktiv - a.s.aktiv || b.km - a.km), ohne = D.filter(a => a.fam === 'L' && !a.schuh), nm = {}; for (const s of schuhe()) nm[s.name] = (nm[s.name] || 0) + 1;
  main.innerHTML = `<section><div class="row sp"><h2>Schuhe</h2><button type="button" class="btn voll" data-tu="schuhneu">Schuh hinzufügen</button></div>${l.length ? l.map(q => { const g = q.s.grenze, a = g ? q.km / g : 0, la = q.x.at(-1), ru = q.x.filter(a => a.fam === 'L' && a.pace), z = !g ? '' : a >= 1 ? `<span class="warn">Grenze von ${th(g)} km erreicht. Zeit für neue Schuhe?</span>` : a >= .85 ? `<span class="warn">Noch ${th(g - q.km)} km bis zur Grenze von ${th(g)} km.</span>` : `Noch ${th(g - q.km)} km bis zur Grenze von ${th(g)} km.`; return `<div class="shoe${q.s.aktiv ? '' : ' alt'}"><div class="row sp"><strong>${esc(q.s.name)}${q.s.aktiv ? '' : ' (ausgemustert)'}</strong><b class="n">${f1(q.km)} km</b></div><div class="bar" style="--c:${a >= .85 && q.s.aktiv ? 'var(--warn)' : 'var(--L)'}"><i style="width:${Math.min(100, g ? a * 100 : 100)}%"></i></div><p class="s dim">${[`${q.x.length} Aktivitäten`, la ? `zuletzt am ${dj(la)}` : '', ru.length ? `Pace Ø ${ms(sum(ru, 't') * 60 / sum(ru, 'km'))}/km` : '', q.ge ? `${f1(q.ge)} km geschätzt zugeordnet` : ''].filter(Boolean).join(', ')}. ${z}</p><div class="row"><button type="button" class="btn" data-schuh="${esc(q.s.id)}">Bearbeiten</button>${q.x.length ? `<a class="btn" href="#aktivitaeten" data-shoe="${esc(q.s.id)}">Aktivitäten</a>` : ''}</div></div>`; }).join('') : '<p style="margin-top:12px">Lege deine Schuhe an, dann kannst du sie bei jeder Aktivität wählen und siehst die Kilometer.</p>'}
  ${ohne.length && l.length ? `<p class="note">${ohne.length} ${ohne.length > 1 ? 'Läufe haben' : 'Lauf hat'} noch keinen Schuh. <a href="#aktivitaeten" data-shoe="${KEIN}">Anzeigen</a></p>` : ''}</section>`;
};
function schuhDialog(s) {
  const neu = !s; s = s ? { ...s } : { id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: '', grenze: 700, plus: 0, aktiv: true }; const n = D.filter(a => a.schuh === s.id).length;
  dialog(`<form method="dialog" id="sf"><h2>${neu ? 'Schuh hinzufügen' : 'Schuh bearbeiten'}</h2><label class="f">Name<input id="sn" required maxlength="60" value="${esc(s.name)}" placeholder="Marke und Modell"></label><div class="two"><label class="f">Warnen ab Kilometer<input id="sg" type="number" min="0" max="9999" inputmode="numeric" value="${s.grenze || ''}" placeholder="keine Warnung"></label><label class="f">Schon gelaufen (km)<input id="sp" type="number" min="0" max="9999" step="0.1" inputmode="decimal" value="${s.plus || ''}" placeholder="0"></label></div><label class="ck"><input type="checkbox" id="sa"${s.aktiv ? ' checked' : ''}> In Gebrauch</label><div class="row ende">${neu || n ? '' : '<button class="btn rot" value="weg" formnovalidate>Löschen</button>'}<button class="btn" value="" formnovalidate>Abbrechen</button><button class="btn voll" value="ok">Speichern</button></div>${n && !neu ? '<p class="s dim">Löschen geht nur bei Schuhen ohne Aktivitäten. Nimm sonst «In Gebrauch» weg.</p>' : ''}</form>`);
  $('#sf').addEventListener('submit', async e => { const w = e.submitter?.value ?? 'ok'; if (!w) return; if (w === 'weg') s.weg = 1; else Object.assign(s, { name: $('#sn').value.trim(), grenze: +$('#sg').value || 0, plus: +$('#sp').value || 0, aktiv: $('#sa').checked }); if (!s.name) return; await setSchuh(s); show(); });
}
let installieren = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); installieren = e; if (location.hash === '#daten') show(); }); addEventListener('appinstalled', () => { installieren = null; toast('Laufdo ist installiert.'); });
V.daten = () => {
  const P = [...AKT.values()].filter(r => r.art0 && uw(r, 'weg') === 1).map(r => ({ ...sicht(r), ts: r.u.weg[1] })).sort((a, b) => b.ts - a.ts), inst = matchMedia('(display-mode: standalone)').matches, ohneF = D.filter(a => !a.fit).length;
  main.innerHTML = `<section><h2>Import</h2><p>FIT-Dateien deiner Uhr, einzeln oder viele auf einmal. Auch ZIP-Dateien aus dem Garmin-Export gehen. Am Computer kannst du sie ins Fenster ziehen.</p><div class="row"><button type="button" class="btn voll" data-tu="import">FIT-Dateien importieren</button></div>${ohneF ? `<p class="s dim">${ohneF} Aktivitäten haben noch keine Originaldatei und damit keine Route. Importierst du sie nach, werden sie ergänzt, nicht verdoppelt.</p>` : ''}</section>
  <section><h2>Backup</h2><p>${STAND.backup ? `Letztes Backup: ${zeit(STAND.backup)}. ${STAND.aender ? `Seither ${STAND.aender} Änderung${STAND.aender > 1 ? 'en' : ''}.` : 'Seither keine Änderungen.'}` : 'Auf diesem Gerät hast du noch kein Backup gemacht.'}</p><div class="row"><button type="button" class="btn voll" data-tu="backup">Backup erstellen</button><button type="button" class="btn" data-tu="lesen">Backup einlesen</button></div><p class="s dim">Das Backup ist eine ZIP-Datei mit allen Aktivitäten, Notizen, Schuhen und Originaldateien. Sie ist nicht verschlüsselt und enthält deine Routen.</p><p class="s dim"><strong>Mehrere Geräte:</strong> Erstelle auf dem einen Gerät ein Backup und lies es auf dem anderen mit «Zusammenführen» ein. Danach in der Gegenrichtung, damit beide gleich sind.</p></section>
  <section><h2>Papierkorb</h2>${P.length ? `<ul class="list korb">${P.map(a => `<li><span><strong>${mk(FARB[a.art] || 'var(--dim)')}${esc(a.art)}, ${dj(a)}</strong><br><span class="s dim">${gross(a)}, gelöscht am ${zeit(a.ts)}</span></span><span class="row"><button type="button" class="btn" data-zurueck="${a.id}">Wiederherstellen</button><button type="button" class="btn rot" data-endg="${a.id}">Endgültig löschen</button></span></li>`).join('')}</ul>${P.length > 1 ? '<div class="row" style="margin-top:12px"><button type="button" class="btn rot" data-tu="korb">Papierkorb leeren</button></div>' : ''}` : '<p class="dim">Der Papierkorb ist leer. Gelöschte Aktivitäten landen zuerst hier.</p>'}</section>
  <section><h2>Karte</h2><label class="f" style="max-width:420px">Kartenhintergrund<select id="kart">${opt([['farbe', 'Landeskarte farbig (swisstopo)'], ['grau', 'Landeskarte grau (swisstopo)'], ['osm', 'OpenStreetMap, nur mit Internet'], ['aus', 'Ohne Karte']], EIN.karte)}</select></label>
  ${EIN.karte === 'farbe' || EIN.karte === 'grau' ? '<p>Jeder Ausschnitt, den du mit Internet ansiehst, bleibt gespeichert und geht danach auch offline. Du kannst auch die Karten zu allen Routen auf einmal laden.</p><div class="row"><button type="button" class="btn voll" data-tu="karten">Karten für alle Routen laden</button><button type="button" class="btn" data-tu="kartenweg" id="kw" hidden>Gespeicherte Karten löschen</button></div><p class="s dim" id="kn">Speicher wird geprüft …</p>' : ''}<p class="s dim">Beim Laden erfährt der Kartenserver, welche Gegend du anschaust. Deine Route selbst wird nicht übertragen. Karten sind nicht Teil des Backups.</p></section>
  <section><h2>App auf diesem Gerät</h2>${location.protocol === 'file:' ? '<p class="note">Du hast Laufdo direkt als Datei geöffnet. Das geht, auch offline. Installieren kannst du die App aber nur über die Webadresse. Die Daten hier erscheinen dort nicht automatisch: Nimm sie mit einem Backup mit.</p>' : ''}<p id="sp" class="dim">Speicher wird geprüft …</p>${inst ? '' : installieren ? '<div class="row"><button type="button" class="btn voll" data-tu="install">App installieren</button></div>' : '<p>Installieren: Wähle im Menü des Browsers «App installieren» oder «Zum Startbildschirm hinzufügen».</p>'}<p class="s dim">Laufdo ${VERSION}. Karten: © <a href="https://www.swisstopo.admin.ch" target="_blank" rel="noopener">swisstopo</a>, © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap-Mitwirkende</a>. Schrift: Roboto (SIL Open Font License).</p></section>`;
  (async () => { const q = await navigator.storage?.estimate?.(), g = await navigator.storage?.persisted?.(); const kn = await kAnzahl().catch(() => 0); if ($('#kn')) { $('#kn').textContent = kn ? `${th(kn)} Kartenbilder sind auf diesem Gerät gespeichert.` : 'Auf diesem Gerät sind noch keine Karten gespeichert.'; $('#kw').hidden = !kn; } if ($('#sp')) $('#sp').textContent = `${D.length} Aktivitäten, ${FK.size} Originaldateien${q?.usage ? `, rund ${mb(q.usage)} belegt` : ''}. ${g ? 'Der Browser schützt diese Daten vor automatischem Löschen.' : 'Der Browser darf die Daten bei Speichermangel löschen. Installiere die App und mache regelmässig Backups.'}`; })();
};
function artDialog(a) {
  const l = [...new Set([...arten(), ...ALLE_NAMEN])].sort((x, y) => x.localeCompare(y, 'de')), n = D.filter(x => x.art === a.art).length;
  dialog(`<form method="dialog" id="af"><h2>Aktivitätsart ändern</h2><p class="dim">Erkannt: ${esc(a.art0)}</p><label class="f">Neue Art<input id="an" list="al" required maxlength="40" value="${esc(a.art)}"></label><datalist id="al">${l.map(x => `<option value="${esc(x)}">`).join('')}</datalist><p class="s dim">Wähle eine Art oder schreibe eine eigene, zum Beispiel «Speedhike».</p><label class="ck"><input type="checkbox" id="aa"> Für alle ${n} Aktivitäten «${esc(a.art)}» und künftige Importe</label><div class="row ende"><button class="btn" value="" formnovalidate>Abbrechen</button><button class="btn voll" value="ok">Speichern</button></div></form>`);
  $('#an').select(); $('#af').addEventListener('submit', async e => {
    if (e.submitter && !e.submitter.value) return; const neu = $('#an').value.trim(); if (!neu) return;
    if ($('#aa').checked) { const t = Date.now(), b = D.filter(x => x.art === a.art).map(x => { const r = AKT.get(x.id); return { ...r, u: { ...r.u, art: [neu, t] } }; }); await db.setze('akt', ...b); b.forEach(r => AKT.set(r.id, r)); ALIAS = { ...ALIAS, [a.art0]: [neu, t] }; await db.setze('meta', { k: 'alias', m: ALIAS }); await geaendert(b.length); ordne(); } else await setU(a.id, 'art', neu); show();
  });
}

/* ---------- Ablauf ---------- */
let cur = '', lastW = 0; const paint = () => { for (const f of draws) f(); }, jetzt = () => by[cur.slice(2)];
new ResizeObserver(() => { if (main.clientWidth !== lastW) { lastW = main.clientWidth; paint(); } }).observe(main);
function show(oben) {
  const h = decodeURIComponent(location.hash.slice(1)), a = h.startsWith('a-') && by[h.slice(2)], v = a ? 'aktivitaeten' : V[h] && h !== 'detail' ? h : 'uebersicht'; karte?.zu(); karte = null; offen++; draws = [];
  for (const n of document.querySelectorAll('nav a')) n.getAttribute('href') === '#' + v || (v === 'vergleich' && n.getAttribute('href') === '#auswertung' && getComputedStyle($('nav a[href="#vergleich"]')).display === 'none') ? n.setAttribute('aria-current', 'page') : n.removeAttribute('aria-current');
  const wechsel = cur !== h; cur = h; a ? V.detail(a) : V[v](); lastW = main.clientWidth; paint(); if (oben && wechsel) scrollTo(0, 0);
}
async function notizSpeichern() { const t = $('#notiz'), a = jetzt(); if (!t || !a || t.value.trim() === a.notiz) return; await setU(a.id, 'notiz', t.value.trim()); if ($('#nst')) $('#nst').textContent = 'Gespeichert.'; }
let nt; main.addEventListener('input', e => { const i = e.target.id; if (i === 'q') { st.q = e.target.value; fuell(); } if (i === 'notiz') { $('#nst').textContent = 'Wird gespeichert …'; clearTimeout(nt); nt = setTimeout(notizSpeichern, 700); } });
addEventListener('visibilitychange', () => { if (document.hidden) notizSpeichern(); });
main.addEventListener('change', async e => {
  const t = e.target, i = t.id; if (i === 'notiz') return notizSpeichern(); if (i === 'schuh') { await setU(jetzt().id, 'schuh', t.value); $('#nst').textContent = 'Gespeichert.'; return; } if (i === 'kart') { EIN.karte = t.value; await db.setze('meta', EIN); show(); $('#kart')?.focus({ preventScroll: true }); return; }
  if (!['tr', 'tart', 'shoe', 'sort', 'lap', 'A', 'B'].includes(i)) return; st[i] = t.value; if (i === 'shoe' || i === 'sort') fuell(); else { show(); $('#' + i)?.focus({ preventScroll: true }); }
});
const TU = {
  import: () => $('#fitwahl').click(), lesen: () => $('#zipwahl').click(), backup, art: () => artDialog(jetzt()), schuhneu: () => schuhDialog(),
  dist: async () => { const a = jetzt(); await setU(a.id, 'dist', a.uhr ? 'uhr' : 'gps'); show(); },
  vergleich: () => { st.A = cur.slice(2); st.B = ''; location.hash = 'vergleich'; },
  fit: async () => { const a = jetzt(), f = await db.hol('fit', a.fit); await speichere(`${a.id}_${a.art.replace(/[^\wäöüÄÖÜ-]+/g, '-')}.fit`, 'application/octet-stream', async () => new Blob([f.daten])); },
  weg: async () => { const a = jetzt(); if (!await frage('Aktivität löschen?', `${a.art} vom ${dj(a)}, ${gross(a)}. Sie kommt in den Papierkorb und lässt sich dort wiederherstellen.`, 'Löschen', 1)) return; await setU(a.id, 'weg', 1); location.hash = 'aktivitaeten'; toast('In den Papierkorb gelegt.', 'Rückgängig', async () => { await setU(a.id, 'weg', 0); location.hash = 'a-' + a.id; show(); }); },
  karten: () => kartenLaden(), kartenweg: async () => { if (await frage('Gespeicherte Karten löschen?', 'Deine Aktivitäten und Routen bleiben. Offline fehlt danach der Kartenhintergrund.', 'Löschen', 1)) { await kLeer(); show(); } },
  korb: async () => { const l = [...AKT.values()].filter(r => r.art0 && uw(r, 'weg') === 1).map(r => r.id); if (await frage('Papierkorb leeren?', `${l.length} Aktivitäten werden endgültig gelöscht, samt Notizen und Route.`, 'Endgültig löschen', 1)) { await endgueltig(l); show(); } },
  install: async () => { await installieren?.prompt(); installieren = null; }
};
document.addEventListener('click', async e => {
  const z = s => e.target.closest(s), t = z('[data-tu]'); if (t) { await TU[t.dataset.tu]?.(); return; }
  const c = z('#main [data-chips] button'); if (c && !z('#rf')) { const k = c.parentNode.dataset.chips; st[k] = k === 'ps' ? +c.dataset.v : c.dataset.v; if (k === 'art') { for (const x of c.parentNode.children) x.setAttribute('aria-pressed', x === c); fuell(); } else { show(); [...document.querySelectorAll(`[data-chips="${k}"] button`)].find(b => b.dataset.v === String(st[k]))?.focus({ preventScroll: true }); } }
  const a = z('[data-art]'), s = z('[data-shoe]'), b = z('[data-schuh]'), r = z('[data-zurueck]'), x = z('[data-endg]'); if (a) Object.assign(st, { art: a.dataset.art, shoe: '', q: '' }); if (s) Object.assign(st, { shoe: s.dataset.shoe, art: '', q: '' }); if (b) schuhDialog(SCH.find(q => q.id === b.dataset.schuh));
  if (r) { await setU(r.dataset.zurueck, 'weg', 0); show(); toast('Wiederhergestellt.'); } if (x && await frage('Endgültig löschen?', 'Die Aktivität verschwindet samt Notiz und Route. Das lässt sich nur mit einem Backup rückgängig machen.', 'Endgültig löschen', 1)) { await endgueltig([x.dataset.endg]); show(); }
});
addEventListener('hashchange', async () => { await notizSpeichernVor(); show(1); });
// Beim Wechseln der Ansicht offene Notiz noch sichern
async function notizSpeichernVor() { clearTimeout(nt); await notizSpeichern(); }
$('#fitwahl').onchange = e => { const l = [...e.target.files]; e.target.value = ''; importiere(l); }; $('#zipwahl').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) backupDialog(f); };
addEventListener('dragover', e => { if ([...e.dataTransfer?.types || []].includes('Files')) { e.preventDefault(); document.body.classList.add('zieh'); } }); addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('zieh'); }); addEventListener('drop', e => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); document.body.classList.remove('zieh'); importiere([...e.dataTransfer.files]); });
async function eingang() { if (!('caches' in window) || location.protocol === 'file:') return; const c = await caches.open('laufdo-eingang'), l = []; for (const r of await c.keys()) { const a = await c.match(r); l.push(new File([await a.blob()], decodeURIComponent(a.headers.get('x-name') || 'datei.fit'))); await c.delete(r); } if (l.length) importiere(l); }

try { await db.auf(); await laden(); show(); document.fonts?.ready.then(paint); eingang(); window.launchQueue?.setConsumer(async p => { if (p.files?.length) importiere(await Promise.all(p.files.map(f => f.getFile()))); }); }
catch (e) { console.error(e); $('#stand').textContent = 'Start fehlgeschlagen'; main.innerHTML = `<section><h2>Laufdo kann nicht starten</h2><p>Meist sperrt der Browser den lokalen Speicher, zum Beispiel im privaten Modus. Öffne Laufdo in einem normalen Fenster.</p><p class="s dim">Meldung: ${esc(e?.message || e)}</p></section>`; }
if ('serviceWorker' in navigator && location.protocol !== 'file:') { const r = await navigator.serviceWorker.register('sw.js').catch(() => null); if (r) { const neu = w => w?.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('Eine neue Version ist bereit.', 'Jetzt laden', () => { w.postMessage('los'); }); }); neu(r.installing); r.addEventListener('updatefound', () => neu(r.installing)); let alt = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (alt) location.reload(); alt = true; }); } }
})();
