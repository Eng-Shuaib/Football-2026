function roundRobin(ids, dbl) {
  const a = ids.slice(); if (a.length % 2) a.push(null);
  const n = a.length, out = [];
  for (let r = 0; r < n - 1; r++) {
    for (let i = 0; i < n / 2; i++) {
      let h = a[i], w = a[n - 1 - i];
      if (h === null || w === null) continue;
      if (i === 0 ? r % 2 : i % 2) [h, w] = [w, h];
      out.push({ round: r + 1, h, a: w });
    }
    a.splice(1, 0, a.pop());
  }
  if (dbl) out.slice().forEach(m => out.push({ round: m.round + n - 1, h: m.a, a: m.h }));
  return out;
}
const played = m => m.hs != null && m.as != null;
function winner(m) {
  if (m.a === null) return m.h;
  if (!played(m)) return null;
  if (m.hs !== m.as) return m.hs > m.as ? m.h : m.a;
  if (m.hp == null || m.ap == null || m.hp === m.ap) return null;
  return m.hp > m.ap ? m.h : m.a;
}
function firstRound(ids) {
  let size = 2; while (size < ids.length) size *= 2;
  const byes = size - ids.length, out = [];
  ids.slice(0, byes).forEach(h => out.push({ round: 1, h, a: null }));
  for (let i = byes; i < ids.length; i += 2) out.push({ round: 1, h: ids[i], a: ids[i + 1] });
  return out;
}
function advance(c) {
  const last = Math.max(...c.matches.map(m => m.round));
  const w = c.matches.filter(m => m.round === last).map(winner);
  if (w.length < 2 || w.includes(null)) return;
  for (let i = 0; i < w.length; i += 2) c.matches.push({ round: last + 1, h: w[i], a: w[i + 1] });
}
function standings(c) {
  const t = {};
  c.teams.forEach(id => t[id] = { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 });
  c.matches.filter(played).forEach(m => {
    [[m.h, m.hs, m.as], [m.a, m.as, m.hs]].forEach(([id, f, g]) => {
      const r = t[id]; r.p++; r.gf += f; r.ga += g;
      if (f > g) { r.w++; r.pts += 3; } else if (f === g) { r.d++; r.pts++; } else r.l++;
    });
  });
  return Object.values(t).sort((x, y) => y.pts - x.pts || (y.gf - y.ga) - (x.gf - x.ga) || y.gf - x.gf);
}
function champion(c) {
  if (c.type === 'knockout') {
    const last = Math.max(...c.matches.map(m => m.round)), f = c.matches.filter(m => m.round === last);
    return f.length === 1 ? winner(f[0]) : null;
  }
  return c.matches.every(played) ? standings(c)[0].id : null;
}
if (typeof module !== 'undefined') module.exports = { roundRobin, firstRound, advance, standings, champion, winner };
