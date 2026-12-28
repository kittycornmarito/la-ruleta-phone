// Código QR para entrar a la sala con la cámara. Solo lo necesario: texto en bytes, corrección L, versiones 1 a 6
const qrMatriz = (() => {
  const DATOS = [19, 34, 55, 80, 108, 136], CORRIGE = [7, 10, 15, 20, 26, 18], BLOQUES = [1, 1, 1, 1, 1, 2];
  const EXP = [], LOG = [];
  for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = (x << 1) ^ (x & 128 ? 0x11d : 0); }
  const por = (a, b) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0);
  function correccion(datos, n) {
    let g = [1];
    for (let i = 0; i < n; i++) { const s = [...g, 0]; g.forEach((c, k) => { s[k + 1] ^= por(c, EXP[i]); }); g = s; }
    const r = [...datos, ...Array(n).fill(0)];
    datos.forEach((_, i) => { const c = r[i]; if (c) g.forEach((q, k) => { r[i + k] ^= por(q, c); }); });
    return r.slice(datos.length);
  }
  const MASCARAS = [(f, c) => (f + c) % 2, (f) => f % 2, (f, c) => c % 3, (f, c) => (f + c) % 3, (f, c) => (Math.floor(f / 2) + Math.floor(c / 3)) % 2,
    (f, c) => ((f * c) % 2) + ((f * c) % 3), (f, c) => (((f * c) % 2) + ((f * c) % 3)) % 2, (f, c) => (((f + c) % 2) + ((f * c) % 3)) % 2];
  function costo(m) {
    const n = m.length, lineas = [...m, ...m.map((_, c) => m.map((f) => f[c]))];
    let p = 0, oscuros = 0;
    lineas.forEach((l) => {
      const s = l.map(Number).join("");
      (s.match(/0{5,}|1{5,}/g) || []).forEach((r) => { p += r.length - 2; });
      for (let i = 0; i + 11 <= n; i++) { const x = s.slice(i, i + 11); if (x === "10111010000" || x === "00001011101") p += 40; }
    });
    for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) {
      oscuros += m[f][c] ? 1 : 0;
      if (f && c && m[f][c] === m[f - 1][c] && m[f][c] === m[f][c - 1] && m[f][c] === m[f - 1][c - 1]) p += 3;
    }
    return p + 10 * Math.floor(Math.abs((oscuros * 100) / (n * n) - 50) / 5);
  }
  return (texto) => {
    const bytes = [...new TextEncoder().encode(texto)], v = DATOS.findIndex((d) => d >= bytes.length + 2);
    if (v < 0) return null;
    const bits = [0, 1, 0, 0], pon = (x, n) => { for (let i = n - 1; i >= 0; i--) bits.push((x >> i) & 1); };
    pon(bytes.length, 8);
    bytes.forEach((b) => pon(b, 8));
    for (let i = 0; i < 4 && bits.length < DATOS[v] * 8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const datos = [];
    for (let i = 0; i < bits.length; i += 8) datos.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    for (let i = 0; datos.length < DATOS[v]; i++) datos.push(i % 2 ? 17 : 236);
    const largo = DATOS[v] / BLOQUES[v], trozos = Array.from({ length: BLOQUES[v] }, (_, i) => datos.slice(i * largo, (i + 1) * largo)), extra = trozos.map((t) => correccion(t, CORRIGE[v]));
    const todo = [];
    for (let i = 0; i < largo; i++) trozos.forEach((t) => todo.push(t[i]));
    for (let i = 0; i < CORRIGE[v]; i++) extra.forEach((t) => todo.push(t[i]));
    const n = 21 + v * 4, base = Array.from({ length: n }, () => Array(n).fill(null));
    const cuadro = (f, c, r, fn) => { for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (base[f + y]?.[c + x] !== undefined) base[f + y][c + x] = fn(Math.max(Math.abs(x), Math.abs(y))); };
    [[3, 3], [3, n - 4], [n - 4, 3]].forEach(([f, c]) => cuadro(f, c, 4, (d) => d !== 2 && d !== 4));
    if (v) cuadro(n - 7, n - 7, 2, (d) => d !== 1);
    for (let i = 8; i < n - 8; i++) base[6][i] = base[i][6] = i % 2 === 0;
    // Formato: se reserva el sitio y se llena con cada máscara
    const formato = (m, k) => {
      let d = (1 << 3) | k, r = d; // corrección L = 01
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537);
      const f = ((d << 10) | r) ^ 0x5412, bit = (i) => ((f >> i) & 1) === 1;
      for (let i = 0; i <= 5; i++) m[i][8] = bit(i);
      m[7][8] = bit(6); m[8][8] = bit(7); m[8][7] = bit(8);
      for (let i = 9; i < 15; i++) m[8][14 - i] = bit(i);
      for (let i = 0; i < 8; i++) m[8][n - 1 - i] = bit(i);
      for (let i = 8; i < 15; i++) m[n - 15 + i][8] = bit(i);
      m[n - 8][8] = true;
    };
    formato(base, 0);
    let mejor = null;
    MASCARAS.forEach((mascara, k) => {
      const m = base.map((f) => [...f]);
      let i = 0;
      for (let c = n - 1; c > 0; c -= 2) {
        if (c === 6) c--;
        for (let y = 0; y < n; y++) {
          const f = ((c + 1) & 2) === 0 ? n - 1 - y : y;
          for (const x of [c, c - 1]) if (m[f][x] === null) { const b = ((todo[i >> 3] >> (7 - (i & 7))) & 1) === 1; i++; m[f][x] = b !== (mascara(f, x) === 0); }
        }
      }
      formato(m, k);
      const p = costo(m);
      if (!mejor || p < mejor.p) mejor = { p, m };
    });
    return mejor.m;
  };
})();
// El QR como dibujo, con su margen blanco
function qrSvg(texto) {
  const m = qrMatriz(texto);
  if (!m) return "";
  const n = m.length + 6, d = m.flatMap((f, y) => f.map((o, x) => (o ? `M${x + 3} ${y + 3}h1v1h-1z` : ""))).join("");
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Código QR para entrar"><path fill="#fff" d="M0 0h${n}v${n}H0z"/><path fill="#2a0d12" d="${d}"/></svg>`;
}
