/*
 * Figuras propias de Gander, dibujadas con el motor de Hairline
 * (kernel.js de la herramienta hairline-create, Lucas Marques, MIT:
 * https://github.com/lucasmarkes/hairline) y siguiendo sus diez reglas.
 *
 *   condominios  Administración: la torre que toca el puntero sube por encima de todas.
 *   llave        Mantenimiento: una llave aprieta la tuerca y la tuerca baja por el tornillo.
 *   piscina      Áreas sociales: el agua se mueve en ondas donde pasa el puntero.
 *   fumigacion   Fumigación: la lanza apunta al puntero y la niebla elimina las plagas.
 *   acceso       Seguridad: el carro avanza y la barrera se levanta para dejarlo pasar.
 *   plomeria     Plomería: el nivel del agua en el tinaco sigue la altura del puntero.
 *   jardineria   Jardinería: la planta que toca el puntero crece por encima de las demás.
 *   septico      Pozos sépticos: la tapa del registro que toca el puntero se levanta.
 *   camaras      Cámaras: la cámara gira en su poste para vigilar donde está el puntero.
 *   junta        Cómo trabajamos: una junta de ocho; quien toca el puntero se levanta y presenta.
 *
 * Uso: mountCustom(elemento, 'nombre') carga el motor la primera vez y monta la figura.
 */

const KERNEL = 'https://cdn.jsdelivr.net/gh/lucasmarkes/hairline@a5b3cdfc6f62323414b4e6350d1638cfc217b8c6/skills/hairline-create/kernel.js';

let kernel;
const loadKernel = () => (kernel ??= new Promise((resolve, reject) => {
  if (window.HL) return resolve(window.HL);
  const s = document.createElement('script');
  s.src = KERNEL;
  s.crossOrigin = 'anonymous';
  s.onload = () => (window.HL ? resolve(window.HL) : reject(new Error('Hairline kernel')));
  s.onerror = reject;
  document.head.append(s);
}));

const defs = {};
const hairline = d => { defs[d.name] = d; };
let defined = false;

const shift = (ring, dx, dy) => ring.map(p => ({ ...p, u: p.u + dx, v: p.v + dy }));
const rot = (ring, a) => {
  const c = Math.cos(a), s = Math.sin(a);
  return ring.map(p => ({ u: p.u * c - p.v * s, v: p.u * s + p.v * c, nu: p.nu * c - p.nv * s, nv: p.nu * s + p.nv * c }));
};
const inside = (pt, pg) => {
  let c = false;
  for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) {
    const [xi, yi] = pg[i], [xj, yj] = pg[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};

function defineAll(HL) {
  const {
    Cam, clamp, facing, fit, prism, proj, rings, rrect, circ, ringAt, run, open, poly, hull, seg, lerp, rad,
    mk, put, solid, place, register, pointer, disposer, unproj, spring, stepS, tween, tset, tval, tdone,
  } = HL;

  /* ---------- condominios ---------- */
  {
    const N = 3, CELL = 34, FOOT = 24, FLOOR = 9;
    const H0 = [[46, 70, 38], [58, 34, 64], [30, 52, 42]];
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let RISE = value;
      const maxH = Math.max(...H0.flat()), ext = N * CELL;
      const C = Cam(45, 0.5, 1.7);
      fit(C, [[-8, -8, -6], [ext + 8, ext + 8, -6], [ext + 8, -8, -6], [-8, ext + 8, -6], [CELL * 1.5, CELL * 1.5, maxH + 44]], 200, 170);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [pr, pi] = rings(-8, -8, ext + 8, ext + 8, 8, 2);
      put(solid(g), prism(P, front, pr, pi, -6, 0));
      const bs = [];
      for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
        const j = s - i; if (j < 0 || j >= N) continue;
        const x0 = i * CELL + (CELL - FOOT) / 2, y0 = j * CELL + (CELL - FOOT) / 2;
        const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 3, 1);
        const el = solid(g), win = mk('path', { class: 'nf lo' }, el.g);
        bs.push({ i, j, h0: H0[i][j], ring, inner, face: run(ring, front), el, win, tw: tween(H0[i][j]), drawn: NaN, cx: x0 + FOOT / 2, cy: y0 + FOOT / 2 });
      }
      const tallest = bs.reduce((a, b) => (b.h0 > a.h0 ? b : a));
      let pick = null;
      const draw = (b, now) => {
        const h = tval(b.tw, now);
        if (h === b.drawn) return;
        b.drawn = h;
        put(b.el, prism(P, front, b.ring, b.inner, 0, h));
        let d = '';
        for (let z = FLOOR; z < h - 4; z += FLOOR) d += open(ringAt(P, b.face, z));
        b.win.setAttribute('d', d);
      };
      const mark = () => { const lit = pick ?? tallest; bs.forEach(b => b.el.sil.classList.toggle('hi', b === lit)); };
      const B = register(stage, (dt, now) => { let m = false; bs.forEach(b => { draw(b, now); if (!tdone(b.tw, now)) m = true; }); return m; });
      bag.add(B.unregister);
      const retarget = () => {
        const now = performance.now();
        bs.forEach(b => {
          if (!pick) { tset(b.tw, b.h0, now, 0); return; }
          const dist = Math.hypot(b.i - pick.i, b.j - pick.j);
          tset(b.tw, b === pick ? maxH + RISE : b.h0 * clamp(0.7 + dist * 0.1, 0.7, 0.95), now, dist * 45);
        });
        mark();
        read.textContent = pick ? `torre ${pick.i * N + pick.j + 1}` : 'rest';
        B.wake();
      };
      // Regla 01: se elige por la pose de reposo (la columna de cada torre en pantalla)
      const hit = p => {
        let best = null, bd = 22;
        for (const b of bs) {
          const a = P(b.cx, b.cy, 0), t = P(b.cx, b.cy, b.h0);
          const u = clamp(((p[0] - a[0]) * (t[0] - a[0]) + (p[1] - a[1]) * (t[1] - a[1])) / ((t[0] - a[0]) ** 2 + (t[1] - a[1]) ** 2 || 1), 0, 1);
          const d = Math.hypot(p[0] - (a[0] + u * (t[0] - a[0])), p[1] - (a[1] + u * (t[1] - a[1])));
          if (d < bd) { bd = d; best = b; }
        }
        return best;
      };
      bag.add(pointer(stage, {
        move: p => { const h = hit(p); if (h && h !== pick) { pick = h; retarget(); } },
        leave: () => { pick = null; retarget(); },
      }));
      mark();
      bag.add(() => svg.replaceChildren());
      return { set: v => { RISE = v; if (pick) retarget(); }, destroy: bag.dispose };
    }
    hairline({ name: 'condominios', means: 'Una manzana de torres: la que toca el puntero sube por encima de todas.', rules: [1, 2, 5, 9], range: [14, 28, 44], tour: [[150, 190], [250, 150], [205, 235], null], mount });
  }

  /* ---------- llave ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let K = value;
      const C = Cam(45, 0.5, 2.15);
      fit(C, [[-50, -50, -6], [50, 50, -6], [50, -50, -6], [-50, 50, -6], [0, 0, 46]], 200, 170);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [pr, pi] = rings(-48, -48, 48, 48, 12, 2);
      put(solid(g), prism(P, front, pr, pi, -6, 0));
      for (const [x, y] of [[-34, 30], [30, -34]]) put(solid(g), prism(P, front, shift(circ(4, 16), x, y), shift(circ(3, 16), x, y), 0, 3.5));
      const boltR = circ(5, 18), boltI = circ(3.9, 18), fr = run(boltR, front);
      const boltLow = solid(g);
      put(solid(g), prism(P, front, circ(17, 24), circ(15.6, 24), 0, 2));
      const handleBack = mk('g', {}, g), head = solid(g), nut = solid(g), handleFront = mk('g', {}, g);
      const handle = solid(handleBack);
      const boltTop = solid(g), threads = mk('path', { class: 'nf lo' }, boltTop.g);
      const ang = spring(-0.9), REST_Z = 12;
      let last = -0.9, turned = 0, active = false, drawn = NaN;
      const hexO = circ(13, 6), hexI = circ(11.4, 6);
      const [hr, hi2] = rings(17, -6.5, 66, 6.5, 6.5, 1.3);
      const draw = () => {
        const a = ang.x;
        if (a === drawn) return; drawn = a;
        turned += a - last; last = a;
        const zn = clamp(REST_Z - turned * K * 2.4, 2, 20), top = zn + 10, end = 42;
        put(boltLow, prism(P, front, boltR, boltI, 0, zn));
        put(nut, prism(P, front, rot(hexO, a), rot(hexI, a), zn, top));
        const zw0 = zn + 3, zw1 = zn + 7;
        put(handle, prism(P, front, rot(hr, a), rot(hi2, a), zw0, zw1));
        put(head, prism(P, front, circ(20, 28), circ(18.6, 28), zw0, zw1));
        // el mango queda delante de la tuerca cuando apunta hacia quien mira (+x +y)
        const want = Math.cos(a) + Math.sin(a) > 0.35 ? handleFront : handleBack;
        if (handle.g.parentNode !== want) want.append(handle.g);
        put(boltTop, prism(P, front, boltR, boltI, top, end));
        let d = ''; for (let z = top + 3; z < end - 1; z += 3) d += open(ringAt(P, fr, z));
        threads.setAttribute('d', d);
        handle.sil.classList.toggle('hi', active);
        nut.sil.classList.toggle('hi', !active);
      };
      const B = register(stage, dt => { const m = stepS(ang, dt); draw(); return m; });
      bag.add(B.unregister);
      bag.add(pointer(stage, {
        move: p => {
          const w = unproj(C, p[0], p[1], 8);
          if (Math.hypot(w[0], w[1]) < 10) return;
          let t = Math.atan2(w[1], w[0]);
          while (t - ang.t > Math.PI) t -= 2 * Math.PI;
          while (t - ang.t < -Math.PI) t += 2 * Math.PI;
          ang.t = t; active = true; drawn = NaN; B.wake();
          read.textContent = `${Math.round((((t * 180) / Math.PI) % 360 + 360) % 360)}°`;
        },
        leave: () => { active = false; drawn = NaN; read.textContent = 'rest'; B.wake(); },
      }));
      bag.add(() => svg.replaceChildren());
      return { set: v => { K = v; }, destroy: bag.dispose };
    }
    hairline({ name: 'llave', means: 'Una llave aprieta una tuerca: gira con el puntero y la tuerca baja por el tornillo.', rules: [3, 5, 8, 9], range: [0.6, 1, 1.5], tour: [[300, 200], [110, 200], [130, 110], [280, 110], null], mount });
  }

  /* ---------- piscina ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let AMP = value;
      const X0 = -46, X1 = 40, Y0 = -28, Y1 = 28, WZ = -7;
      const C = Cam(45, 0.5, 2.05);
      fit(C, [[-62, -44, -10], [56, 44, -10], [56, -44, -10], [-62, 44, -10], [-50, -36, 16]], 200, 172);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [dr, di] = rings(-62, -44, 56, 44, 12, 2);
      put(solid(g), prism(P, front, dr, di, -10, 0));
      const pool = rrect(X0, Y0, X1, Y1, 9, 6);
      const rim = ringAt(P, pool, 0);
      mk('path', { class: 'sil', d: poly(rim) }, g);
      mk('path', { class: 'lo', d: poly(ringAt(P, pool, WZ)) }, g);
      const waves = mk('path', { class: 'nf lo' }, g), crest = mk('path', { class: 'nf hi' }, g);
      const lad = mk('g', {}, g), rails = [];
      for (const x of [-30, -20]) rails.push(mk('path', { class: 'nf sil hi', d: open([P(x, Y0 - 5, 0), P(x, Y0 - 5, 13), P(x, Y0 - 2, 16), P(x, Y0 + 1.5, 13), P(x, Y0 + 1.5, WZ + 2)]) }, lad));
      mk('path', { class: 'nf sil', d: seg(P(-30, Y0 + 1, -1.5), P(-20, Y0 + 1, -1.5)) + seg(P(-30, Y0 + 1, -4.5), P(-20, Y0 + 1, -4.5)) }, lad);
      const rips = [], REST = [{ x: 14, y: 6, age: 1.1 }];
      let lastAt = 0, lastPt = null;
      const field = (x, y, list) => {
        let z = 0;
        for (const r of list) {
          const d = Math.hypot(x - r.x, y - r.y), fr = r.age * 34;
          if (d > fr + 6) continue;
          z += AMP * Math.exp(-r.age * 1.1) * Math.exp(-d / 40) * Math.sin((d - fr) * 0.42);
        }
        return z;
      };
      const drawWater = list => {
        let d = '', hd = '';
        for (let y = Y0 + 4; y <= Y1 - 4; y += 5) {
          let pts = [];
          const flush = () => { if (pts.length > 1) d += open(pts); pts = []; };
          for (let x = X0 + 2; x <= X1 - 2; x += 2) { const s = P(x, y, WZ + field(x, y, list)); if (inside(s, rim)) pts.push(s); else flush(); }
          flush();
        }
        const r = list[list.length - 1];
        if (r && list !== REST) {
          const R = r.age * 34; let pts = [];
          for (let k = 0; k <= 48; k++) {
            const a = (k / 48) * Math.PI * 2, x = r.x + Math.cos(a) * R, y = r.y + Math.sin(a) * R, s = P(x, y, WZ + 0.6);
            if (x > X0 + 2 && x < X1 - 2 && y > Y0 + 2 && y < Y1 - 2 && inside(s, rim)) pts.push(s);
            else { if (pts.length > 1) hd += open(pts); pts = []; }
          }
          if (pts.length > 1) hd += open(pts);
        }
        waves.setAttribute('d', d);
        crest.setAttribute('d', hd);
        rails.forEach(el => el.classList.toggle('hi', list === REST));
      };
      const B = register(stage, dt => {
        if (!rips.length) { drawWater(REST); return false; }
        rips.forEach(r => (r.age += dt));
        while (rips.length && rips[0].age > 2.6) rips.shift();
        drawWater(rips.length ? rips : REST);
        read.textContent = rips.length ? `ondas ${rips.length}` : 'rest';
        return rips.length > 0;
      });
      bag.add(B.unregister);
      bag.add(pointer(stage, {
        move: p => {
          const w = unproj(C, p[0], p[1], WZ), now = performance.now();
          if (w[0] < X0 + 4 || w[0] > X1 - 4 || w[1] < Y0 + 4 || w[1] > Y1 - 4) return;
          if (lastPt && Math.hypot(w[0] - lastPt[0], w[1] - lastPt[1]) < 14 && now - lastAt < 500) return;
          lastPt = w; lastAt = now;
          rips.push({ x: w[0], y: w[1], age: 0 });
          if (rips.length > 3) rips.shift();
          B.wake();
        },
        leave: () => {},
      }));
      bag.add(() => svg.replaceChildren());
      return { set: v => { AMP = v; }, destroy: bag.dispose };
    }
    hairline({ name: 'piscina', means: 'Una piscina: donde pasa el puntero, el agua se mueve en ondas.', rules: [3, 5, 6, 7], range: [1.6, 2.6, 3.6], tour: [[230, 200], [170, 175], [250, 160], null], mount });
  }

  /* ---------- fumigacion ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let REACH = value;
      const C = Cam(45, 0.5, 2.25);
      fit(C, [[-44, -44, -4], [44, 44, -4], [44, -44, -4], [-44, 44, -4], [-30, -30, 46]], 200, 168);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [fr, fi] = rings(-44, -44, 44, 44, 10, 2);
      put(solid(g), prism(P, front, fr, fi, -4, 0));
      const bugsG = mk('g', {}, g), bugs = [];
      [[18, -22], [26, 20], [-14, 26]].forEach(([cx, cy], n) => {
        for (let k = 0; k < 5; k++) {
          const a = k * 1.7 + n, r = 2 + (k % 3) * 2.6, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
          const el = mk('ellipse', { class: 'dot m', rx: 1.3, ry: 0.65 }, bugsG);
          place(el, P(x, y, 0.2));
          bugs.push({ x, y, el, dose: 0, gone: false });
        }
      });
      const TX = -28, TY = -28;
      put(solid(g), prism(P, front, shift(circ(13, 28), TX, TY), shift(circ(11.8, 28), TX, TY), 0, 4));
      put(solid(g), prism(P, front, shift(circ(11, 28), TX, TY), shift(circ(9.8, 28), TX, TY), 4, 30));
      put(solid(g), prism(P, front, shift(circ(4.5, 16), TX, TY), shift(circ(3.6, 16), TX, TY), 30, 34));
      mk('path', { class: 'nf sil', d: open([P(TX + 8, TY - 4, 30), P(TX + 8, TY - 4, 42), P(TX - 2, TY - 12, 42)]) }, g);
      const hose = mk('path', { class: 'nf sil' }, g), wand = mk('path', { class: 'nf sil' }, g), grip = mk('path', { class: 'sil' }, g), noz = mk('path', { class: 'sil hi' }, g);
      const mistG = mk('g', {}, g), mist = [];
      for (let k = 0; k < 40; k++) mist.push({ el: mk('ellipse', { class: 'dot off', rx: 1, ry: 0.5 }, mistG), s: k / 40, j: Math.sin(k * 12.99) });
      const GX = TX + 10, GY = TY + 14, GZ = 20, WL = 30;
      const aim = spring(0.7);
      let target = [10, 8], spraying = false, killed = 0;
      const drawRig = () => {
        const a = aim.x, c = Math.cos(a), s = Math.sin(a), t0 = [GX + c * WL, GY + s * WL, GZ + 3];
        hose.setAttribute('d', open([P(TX + 9, TY + 6, 6), P(TX + 14, TY + 14, 3), P(GX - c * 6, GY - s * 6, GZ - 6), P(GX - c * 4, GY - s * 4, GZ)]));
        wand.setAttribute('d', open([P(GX, GY, GZ), P(...t0)]));
        const px = -s * 1.6, py = c * 1.6;
        grip.setAttribute('d', poly(hull([P(GX - c * 6 + px, GY - s * 6 + py, GZ), P(GX - c * 6 - px, GY - s * 6 - py, GZ), P(GX + px, GY + py, GZ), P(GX - px, GY - py, GZ), P(GX - c * 6, GY - s * 6, GZ - 2.5), P(GX, GY, GZ - 2.5)])));
        const n1 = [t0[0] + c * 5, t0[1] + s * 5, t0[2]];
        noz.setAttribute('d', poly(hull([P(t0[0] + px * 0.6, t0[1] + py * 0.6, t0[2]), P(t0[0] - px * 0.6, t0[1] - py * 0.6, t0[2]), P(n1[0] + px * 1.4, n1[1] + py * 1.4, n1[2] + 1.2), P(n1[0] - px * 1.4, n1[1] - py * 1.4, n1[2] - 1.2)])));
        return n1;
      };
      const drawMist = (n1, dt) => {
        const dx = target[0] - n1[0], dy = target[1] - n1[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        for (const m of mist) {
          if (spraying) m.s = (m.s + dt * 0.7) % 1;
          const s = spraying ? m.s : 0.08 + m.s * 0.42, spread = s * REACH * 0.7 * m.j;
          const r = 0.7 + s * 2.6;
          m.el.setAttribute('rx', r.toFixed(2)); m.el.setAttribute('ry', (r / 2).toFixed(2));
          place(m.el, P(n1[0] + dx * s + nx * spread, n1[1] + dy * s + ny * spread, lerp(n1[2], 1.5, s * s) + Math.sin(s * Math.PI) * 5));
        }
      };
      const B = register(stage, dt => {
        const moving = stepS(aim, dt);
        drawMist(drawRig(), dt);
        if (spraying) for (const b of bugs) {
          if (b.gone || Math.hypot(b.x - target[0], b.y - target[1]) > REACH) continue;
          b.dose += dt;
          if (b.dose > 0.5) { b.gone = true; b.el.setAttribute('rx', '0'); b.el.setAttribute('ry', '0'); killed++; }
        }
        read.textContent = spraying ? `${killed} de ${bugs.length}` : 'rest';
        return moving || spraying;
      });
      bag.add(B.unregister);
      bag.add(pointer(stage, {
        move: p => {
          const w = unproj(C, p[0], p[1], 0);
          target = [clamp(w[0], -20, 40), clamp(w[1], -20, 40)];
          let a = Math.atan2(target[1] - GY, target[0] - GX);
          while (a - aim.t > Math.PI) a -= 2 * Math.PI;
          while (a - aim.t < -Math.PI) a += 2 * Math.PI;
          aim.t = clamp(a, -0.3, 1.9); spraying = true; B.wake();
        },
        leave: () => {
          spraying = false; killed = 0; target = [10, 8]; aim.t = 0.7;
          bugs.forEach(b => { b.gone = false; b.dose = 0; b.el.setAttribute('rx', '1.3'); b.el.setAttribute('ry', '0.65'); });
          B.wake();
        },
      }));
      bag.add(() => svg.replaceChildren());
      return { set: v => { REACH = v; }, destroy: bag.dispose };
    }
    hairline({ name: 'fumigacion', means: 'Un fumigador apunta adonde va el puntero; la niebla elimina las plagas del suelo.', rules: [3, 5, 7, 9], range: [8, 12, 18], tour: [[268, 150], [250, 215], [165, 222], null], mount });
  }

  /* ---------- acceso ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let OPEN = value;
      const GATE = 8, RY0 = 4, RY1 = 40, CL = 42, CW = 20, CY = 12;
      const C = Cam(45, 0.5, 1.95);
      fit(C, [[-80, -34, -5], [84, 52, -5], [84, -34, -5], [-80, 52, -5], [GATE, -20, 40]], 200, 176);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [gr, gi] = rings(-80, -34, 84, 52, 10, 2);
      put(solid(g), prism(P, front, gr, gi, -5, 0));
      mk('path', { class: 'nf lo', d: seg(P(-78, RY0, 0), P(82, RY0, 0)) + seg(P(-78, RY1, 0), P(82, RY1, 0)) }, g);
      mk('path', { class: 'nf dash', d: seg(P(GATE + 3, RY0, 0), P(GATE + 3, RY1, 0)) }, g);
      const [br, bi] = rings(GATE - 8, -28, GATE + 16, -8, 4, 1.2);
      const booth = solid(g); put(booth, prism(P, front, br, bi, 0, 30));
      mk('path', { class: 'nf lo', d: open(ringAt(P, run(br, front), 18)) + open(ringAt(P, run(br, front), 26)) }, booth.g);
      const [rr, ri] = rings(GATE - 11, -31, GATE + 19, -5, 4, 1.2);
      put(solid(g), prism(P, front, rr, ri, 30, 33));
      put(solid(g), prism(P, front, shift(circ(2.6, 14), GATE - 14, 0), shift(circ(1.9, 14), GATE - 14, 0), 0, 14));
      const lamp = mk('ellipse', { class: 'dot off', rx: 1.6, ry: 0.8 }, g); place(lamp, P(GATE - 14, 0, 14.4));
      put(solid(g), prism(P, front, ...rings(GATE - 4, -4, GATE + 4, 2, 2, 0.8), 0, 13));
      const armG = mk('g', {}, g), arm = mk('path', { class: 'sil' }, armG), stripes = mk('path', { class: 'nf lo' }, armG);
      const lift = tween(0);
      const carG = mk('g', {}, g);
      const wheelsFar = mk('path', { class: 'sil' }, carG), body = solid(carG), cab = solid(carG), wheelsNear = mk('path', { class: 'sil' }, carG);
      const pos = spring(-62);
      let active = false, granted = false, drawnX = NaN, drawnL = NaN;
      const drawArm = t => {
        const a = rad(88) * t, L = 46, pts = [];
        const end = (s, dz) => [GATE, -1 + Math.cos(a) * s - Math.sin(a) * dz, 12 + Math.sin(a) * s + Math.cos(a) * dz];
        for (const s of [0, L]) for (const dz of [-1.4, 1.4]) for (const dx of [-1, 1]) { const e = end(s, dz); pts.push(P(e[0] + dx, e[1], e[2])); }
        arm.setAttribute('d', poly(hull(pts)));
        let d = ''; for (let s = 8; s < L; s += 10) { const a0 = end(s, -1.4), a1 = end(s + 4, 1.4); d += seg(P(GATE + 1, a0[1], a0[2]), P(GATE + 1, a1[1], a1[2])); }
        stripes.setAttribute('d', d);
      };
      const wheel = (xc, y) => { const pts = []; for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; pts.push(P(xc + Math.cos(a) * 5, y, 5 + Math.sin(a) * 5)); } return poly(pts); };
      const drawCar = x => {
        const [r0, i0] = rings(x, CY, x + CL, CY + CW, 6, 1.4);
        put(body, prism(P, front, r0, i0, 4, 14));
        const [r1, i1] = rings(x + 10, CY + 2, x + 31, CY + CW - 2, 5, 1.2);
        put(cab, prism(P, front, r1, i1, 14, 23));
        wheelsFar.setAttribute('d', wheel(x + 9, CY + 1) + wheel(x + CL - 9, CY + 1));
        wheelsNear.setAttribute('d', wheel(x + 9, CY + CW - 1) + wheel(x + CL - 9, CY + CW - 1));
      };
      const B = register(stage, (dt, now) => {
        const m = stepS(pos, dt);
        const t = tval(lift, now), isOpen = t > 0.72;
        // el carro espera en la barrera hasta que el brazo está arriba
        if (!isOpen && pos.x + CL > GATE - 3) { pos.x = Math.min(pos.x, GATE - 3 - CL); pos.v = 0; }
        if (pos.x !== drawnX) { drawnX = pos.x; drawCar(pos.x); }
        if (t !== drawnL) { drawnL = t; drawArm(t); }
        // orden de pintura: el carro queda delante del brazo cuando ya cruzó
        if (pos.x > GATE) { if (armG.nextSibling !== carG) armG.after(carG); } else if (carG.nextSibling !== armG) carG.after(armG);
        const want = pos.t + CL > GATE - 30;
        if (want !== granted) { granted = want; tset(lift, want ? OPEN : 0, now, want ? 0 : 250); lamp.setAttribute('class', want ? 'dot' : 'dot off'); }
        arm.classList.toggle('hi', !active);
        body.sil.classList.toggle('hi', active);
        read.textContent = active ? (isOpen ? 'acceso' : 'verificando') : 'rest';
        return m || !tdone(lift, now);
      });
      bag.add(B.unregister);
      bag.add(pointer(stage, {
        move: p => { const w = unproj(C, p[0], p[1], 0); pos.t = clamp(w[0] - CL / 2, -78, 80 - CL); active = true; B.wake(); },
        leave: () => { pos.t = -62; active = false; B.wake(); },
      }));
      bag.add(() => svg.replaceChildren());
      return { set: v => { OPEN = v; }, destroy: bag.dispose };
    }
    hairline({ name: 'acceso', means: 'Un control de acceso: el carro avanza con el puntero y la barrera se levanta para dejarlo pasar.', rules: [1, 5, 8, 9], range: [0.8, 1, 1], tour: [[140, 215], [230, 178], [300, 145], null], mount });
  }

  /* ---------- plomeria ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let FILL = value;
      const R = 24, Z0 = 34, Z1 = 78;
      const C = Cam(45, 0.5, 1.95);
      fit(C, [[-46, -46, -5], [46, 46, -5], [46, -46, -5], [-46, 46, -5], [0, 0, Z1 + 6]], 200, 170);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [pr, pi] = rings(-46, -46, 46, 46, 10, 2);
      put(solid(g), prism(P, front, pr, pi, -5, 0));
      // base de cuatro patas: las de atrás primero
      for (const [x, y] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) put(solid(g), prism(P, front, shift(circ(2.4, 12), x, y), shift(circ(1.7, 12), x, y), 0, Z0 - 3));
      const [br, bi] = rings(-24, -24, 24, 24, 4, 1.2);
      put(solid(g), prism(P, front, br, bi, Z0 - 3, Z0));
      // bomba y tubería de subida
      const [qr, qi] = rings(26, 18, 40, 34, 3, 1);
      put(solid(g), prism(P, front, qr, qi, 0, 11));
      put(solid(g), prism(P, front, shift(circ(2.2, 12), 33, 14), shift(circ(1.5, 12), 33, 14), 11, Z1 - 4));
      const ring = circ(R, 32), inner = circ(R - 1.4, 32), face = run(ring, front);
      const tank = solid(g); put(tank, prism(P, front, ring, inner, Z0, Z1));
      put(solid(g), prism(P, front, circ(9, 20), circ(7.8, 20), Z1, Z1 + 4));
      const water = mk('path', { class: 'nf' }, tank.g);
      const lvl = spring(0.55);
      let active = false, drawn = NaN;
      const draw = () => {
        if (lvl.x === drawn) return; drawn = lvl.x;
        const z = Z0 + 2 + clamp(lvl.x, 0, 1) * (Z1 - Z0 - 4);
        water.setAttribute('d', open(ringAt(P, face, z)) + open(ringAt(P, face, z - 1.6)));
      };
      water.classList.add('hi');
      const B = register(stage, dt => { const m = stepS(lvl, dt); draw(); tank.sil.classList.toggle('hi', active); return m; });
      bag.add(B.unregister);
      const top = P(0, 0, Z1)[1], bot = P(0, 0, Z0)[1];
      bag.add(pointer(stage, {
        move: p => {
          const t = clamp((bot - p[1]) / (bot - top), 0.05, 1) * FILL;
          lvl.t = clamp(t, 0.05, 1); active = true; B.wake();
          read.textContent = `${Math.round(lvl.t * 100)}%`;
        },
        leave: () => { lvl.t = 0.55; active = false; read.textContent = 'rest'; B.wake(); },
      }));
      bag.add(() => svg.replaceChildren());
      return { set: v => { FILL = v; }, destroy: bag.dispose };
    }
    hairline({ name: 'plomeria', means: 'Un tinaco sobre su base: el nivel del agua sube y baja con la altura del puntero.', rules: [3, 5, 9], range: [0.8, 1, 1], tour: [[200, 90], [200, 200], [200, 130], null], mount });
  }

  /* ---------- jardineria ---------- */
  {
    const PL = [[-28, -30, 13, 34], [10, -32, 10, 26], [36, -6, 11, 30], [-34, 6, 10, 24], [2, 2, 14, 40], [-8, 34, 11, 28], [30, 30, 9, 22]];
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let GROW = value;
      const C = Cam(45, 0.5, 1.75);
      fit(C, [[-52, -52, -6], [52, 52, -6], [52, -52, -6], [-52, 52, -6], [0, 0, 60]], 200, 170);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [pr, pi] = rings(-52, -52, 52, 52, 12, 2);
      put(solid(g), prism(P, front, pr, pi, -6, 0));
      const [er, ei] = rings(-46, -46, 46, 46, 9, 1.4);
      mk('path', { class: 'nf lo', d: open(ringAt(P, run(er, front), 0)) }, g);
      // de atrás hacia delante (quien mira está en +x +y)
      const ps = PL.map(([x, y, r, h], k) => ({ k, x, y, r, h0: h, tw: tween(h), drawn: NaN }))
        .sort((a, b) => a.x + a.y - (b.x + b.y));
      ps.forEach(p => {
        p.trunk = solid(g); p.crown = solid(g); p.top = solid(g);
        p.ring = shift(circ(p.r, 24), p.x, p.y); p.inner = shift(circ(p.r - 1.2, 24), p.x, p.y);
        p.ring2 = shift(circ(p.r * 0.62, 20), p.x, p.y); p.inner2 = shift(circ(p.r * 0.62 - 1.2, 20), p.x, p.y);
      });
      let pick = null;
      const draw = (p, now) => {
        const h = tval(p.tw, now);
        if (h === p.drawn) return; p.drawn = h;
        // tronco y copa en dos niveles: la de abajo ancha, la de arriba más estrecha
        const zt = h * 0.34, zm = zt + (h - zt) * 0.58;
        put(p.trunk, prism(P, front, shift(circ(2.2, 12), p.x, p.y), shift(circ(1.5, 12), p.x, p.y), 0, zt));
        put(p.crown, prism(P, front, p.ring, p.inner, zt, zm));
        put(p.top, prism(P, front, p.ring2, p.inner2, zm, h));
      };
      const B = register(stage, (dt, now) => { let m = false; ps.forEach(p => { draw(p, now); if (!tdone(p.tw, now)) m = true; }); return m; });
      bag.add(B.unregister);
      const tallest = ps.reduce((a, b) => (b.h0 > a.h0 ? b : a));
      const retarget = () => {
        const now = performance.now();
        ps.forEach(p => {
          const d = pick ? Math.hypot(p.x - pick.x, p.y - pick.y) : 0;
          tset(p.tw, !pick ? p.h0 : p === pick ? p.h0 + 22 * GROW : p.h0 * 0.9, now, d * 3);
          const on = p === (pick ?? tallest);
          p.crown.sil.classList.toggle('hi', on); p.top.sil.classList.toggle('hi', on);
        });
        read.textContent = pick ? `planta ${pick.k + 1}` : 'rest';
        B.wake();
      };
      const hit = q => {
        let best = null, bd = 24;
        for (const p of ps) {
          const a = P(p.x, p.y, 0), t = P(p.x, p.y, p.h0);
          const u = clamp(((q[0] - a[0]) * (t[0] - a[0]) + (q[1] - a[1]) * (t[1] - a[1])) / ((t[0] - a[0]) ** 2 + (t[1] - a[1]) ** 2 || 1), 0, 1);
          const d = Math.hypot(q[0] - (a[0] + u * (t[0] - a[0])), q[1] - (a[1] + u * (t[1] - a[1])));
          if (d < bd) { bd = d; best = p; }
        }
        return best;
      };
      bag.add(pointer(stage, {
        move: q => { const h = hit(q); if (h && h !== pick) { pick = h; retarget(); } },
        leave: () => { pick = null; retarget(); },
      }));
      retarget();
      bag.add(() => svg.replaceChildren());
      return { set: v => { GROW = v; retarget(); }, destroy: bag.dispose };
    }
    hairline({ name: 'jardineria', means: 'Un jardín de arbustos: la planta que toca el puntero crece por encima de las demás.', rules: [1, 2, 5, 9], range: [0.6, 1, 1.4], tour: [[200, 120], [120, 170], [290, 200], null], mount });
  }

  /* ---------- septico ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let LIFT = value;
      const H = 30, LIDS = [[-24, 0], [26, 0]];
      const C = Cam(45, 0.5, 1.9);
      fit(C, [[-66, -40, -5], [66, 40, -5], [66, -40, -5], [-66, 40, -5], [0, 0, H + 26]], 200, 176);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [gr, gi] = rings(-66, -40, 66, 40, 10, 2);
      put(solid(g), prism(P, front, gr, gi, -5, 0));
      // tubo de entrada y de salida
      put(solid(g), prism(P, front, shift(circ(3, 14), -60, 0), shift(circ(2.2, 14), -60, 0), 0, H - 6));
      const [tr, ti] = rings(-52, -26, 52, 26, 5, 1.4);
      const tank = solid(g); put(tank, prism(P, front, tr, ti, 0, H));
      const face = run(tr, front);
      // tabique entre cámaras y nivel en la cara visible
      mk('path', { class: 'nf dash', d: seg(P(2, 26, 1), P(2, 26, H - 1)) + seg(P(52, 2, 1), P(52, 2, H - 1)) }, tank.g);
      mk('path', { class: 'nf lo', d: open(ringAt(P, face, H * 0.55)) }, tank.g);
      put(solid(g), prism(P, front, shift(circ(3, 14), 60, 0), shift(circ(2.2, 14), 60, 0), 0, H - 10));
      const lids = LIDS.map(([x, y], k) => {
        const neck = solid(g), lid = solid(g);
        return { k, x, y, neck, lid, tw: tween(0), drawn: NaN };
      });
      lids.forEach(l => put(l.neck, prism(P, front, shift(circ(10, 24), l.x, l.y), shift(circ(8.8, 24), l.x, l.y), H, H + 3)));
      let pick = null;
      const draw = (l, now) => {
        const t = tval(l.tw, now);
        if (t === l.drawn) return; l.drawn = t;
        const z = H + 3 + t * 16;
        put(l.lid, prism(P, front, shift(circ(11, 24), l.x, l.y), shift(circ(9.8, 24), l.x, l.y), z, z + 2.5));
      };
      const B = register(stage, (dt, now) => { let m = false; lids.forEach(l => { draw(l, now); if (!tdone(l.tw, now)) m = true; }); return m; });
      bag.add(B.unregister);
      const retarget = () => {
        const now = performance.now();
        lids.forEach(l => { tset(l.tw, l === pick ? LIFT : 0, now, 0); l.lid.sil.classList.toggle('hi', l === pick); });
        tank.sil.classList.toggle('hi', !pick);
        read.textContent = pick ? `registro ${pick.k + 1}` : 'rest';
        B.wake();
      };
      bag.add(pointer(stage, {
        move: p => {
          const w = unproj(C, p[0], p[1], H);
          const h = w[0] < 2 ? lids[0] : lids[1];
          if (Math.abs(w[1]) > 44 || Math.abs(w[0]) > 70) { if (pick) { pick = null; retarget(); } return; }
          if (h !== pick) { pick = h; retarget(); }
        },
        leave: () => { pick = null; retarget(); },
      }));
      retarget();
      bag.add(() => svg.replaceChildren());
      return { set: v => { LIFT = v; retarget(); }, destroy: bag.dispose };
    }
    hairline({ name: 'septico', means: 'Un pozo séptico de dos cámaras: la tapa del registro que toca el puntero se levanta para la limpieza.', rules: [1, 5, 9], range: [0.6, 1, 1.3], tour: [[150, 150], [260, 140], null], mount });
  }

  /* ---------- camaras ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let FOV = value;
      const ZC = 58, REACH = 62;
      const C = Cam(45, 0.5, 1.9);
      fit(C, [[-56, -56, -5], [56, 56, -5], [56, -56, -5], [-56, 56, -5], [0, 0, ZC + 12]], 200, 172);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      const [pr, pi] = rings(-56, -56, 56, 56, 10, 2);
      put(solid(g), prism(P, front, pr, pi, -5, 0));
      // dos carros estacionados para tener algo que vigilar
      for (const [x, y] of [[-40, 14], [14, -42]]) {
        const [r0, i0] = x < 0 ? rings(x, y, x + 20, y + 34, 5, 1.2) : rings(x, y, x + 34, y + 20, 5, 1.2);
        put(solid(g), prism(P, front, r0, i0, 0, 9));
      }
      const cone = mk('path', { class: 'nf dash' }, g);
      const spot = mk('path', { class: 'nf' }, g);
      put(solid(g), prism(P, front, circ(5, 16), circ(4, 16), 0, 2));
      put(solid(g), prism(P, front, circ(2.4, 14), circ(1.7, 14), 2, ZC - 2));
      const body = solid(g), lens = solid(g);
      const [cr, ci] = rings(-6, -6.5, 22, 6.5, 3, 1.1);
      const ang = spring(rad(45));
      let active = false, drawn = NaN;
      const draw = () => {
        const a = ang.x;
        if (a === drawn) return; drawn = a;
        put(body, prism(P, front, rot(cr, a), rot(ci, a), ZC - 2, ZC + 8));
        const lx = Math.cos(a) * 22, ly = Math.sin(a) * 22;
        put(lens, prism(P, front, shift(circ(4.2, 16), lx, ly), shift(circ(3.2, 16), lx, ly), ZC - 1, ZC + 7));
        const w = 0.38 * FOV, pts = [];
        for (let k = 0; k <= 10; k++) { const t = a - w + (2 * w * k) / 10; pts.push(P(Math.cos(t) * REACH, Math.sin(t) * REACH, 0)); }
        const base = P(0, 0, 0);
        cone.setAttribute('d', seg(base, pts[0]) + seg(base, pts[10]) + pts.slice(1).map((q, k) => seg(pts[k], q)).join(''));
        const s = P(Math.cos(a) * REACH * 0.7, Math.sin(a) * REACH * 0.7, 0);
        spot.setAttribute('d', seg([s[0] - 4, s[1]], [s[0] + 4, s[1]]) + seg([s[0], s[1] - 2.5], [s[0], s[1] + 2.5]));
        body.sil.classList.toggle('hi', active);
        lens.sil.classList.toggle('hi', !active);
        spot.classList.toggle('hi', active);
      };
      const B = register(stage, dt => { const m = stepS(ang, dt); draw(); return m; });
      bag.add(B.unregister);
      bag.add(pointer(stage, {
        move: p => {
          const w = unproj(C, p[0], p[1], 0);
          if (Math.hypot(w[0], w[1]) < 8) return;
          let t = Math.atan2(w[1], w[0]);
          while (t - ang.t > Math.PI) t -= 2 * Math.PI;
          while (t - ang.t < -Math.PI) t += 2 * Math.PI;
          ang.t = t; active = true; drawn = NaN; B.wake();
          read.textContent = `${Math.round((((t * 180) / Math.PI) % 360 + 360) % 360)}°`;
        },
        leave: () => { ang.t = rad(45); active = false; drawn = NaN; read.textContent = 'rest'; B.wake(); },
      }));
      bag.add(() => svg.replaceChildren());
      return { set: v => { FOV = v; drawn = NaN; B.wake(); }, destroy: bag.dispose };
    }
    hairline({ name: 'camaras', means: 'Una cámara de seguridad en su poste: gira para vigilar donde está el puntero.', rules: [3, 5, 8, 9], range: [0.7, 1, 1.3], tour: [[300, 220], [110, 220], [200, 260], null], mount });
  }

  /* ---------- junta ---------- */
  {
    function mount({ stage, svg, read }, value) {
      const bag = disposer();
      let GROW = value;
      const C = Cam(45, 0.5, 1.9);
      fit(C, [[-62, -30, 0], [112, 70, 0], [-62, 70, 0], [112, -30, 0], [-50, 20, 64], [60, 60, 50]], 200, 166);
      const P = proj(C), front = facing(C);
      const g = mk('g', {}, svg);
      // pantalla sobre su base, al fondo (x pequeña): una placa en el plano x = SX
      const SX = -52, sy0 = -4, sy1 = 44, sz0 = 22, sz1 = 60;
      const sg = mk('g', {}, g);
      for (const y of [sy0 + 6, sy1 - 6]) mk('path', { class: 'nf sil', d: seg(P(SX, y, 0), P(SX, y, sz0)) }, sg);
      const sc = [];
      for (const x of [SX - 1.2, SX + 1.2]) for (const [y, z] of [[sy0, sz0], [sy1, sz0], [sy1, sz1], [sy0, sz1]]) sc.push(P(x, y, z));
      const scr = mk('path', { class: 'sil', d: poly(hull(sc)) }, sg);
      mk('path', { class: 'nf lo', d: poly([P(SX + 1.3, sy0 + 3, sz0 + 3), P(SX + 1.3, sy1 - 3, sz0 + 3), P(SX + 1.3, sy1 - 3, sz1 - 3), P(SX + 1.3, sy0 + 3, sz1 - 3)]) }, sg);
      const REST = [4, 7, 5, 9, 6], SHOW = [10, 16, 13, 24, 30];
      const bars = [4, 12, 20, 28, 36].map((y, k) => ({ el: mk('path', { class: 'nf lo' }, sg), tw: tween(REST[k]), y, drawn: NaN }));
      const beam = mk('path', { class: 'nf dash' }, g);
      const W0 = 4, W1 = 36, XS = [12, 37, 63, 88], people = [];
      const person = (x, y, side) => ({ x, y, side, base: solid(g), torso: solid(g), head: solid(g), tw: tween(0), drawn: NaN });
      XS.forEach(x => people.push(person(x, W0 - 11, -1)));
      const tg = mk('g', {}, g);
      for (const x of [26, 74]) put(solid(tg), prism(P, front, shift(circ(4, 14), x, 20), shift(circ(3, 14), x, 20), 0, 17));
      const [tr, ti] = rings(0, W0, 100, W1, 14, 2);
      put(solid(tg), prism(P, front, tr, ti, 17, 20));
      const [pr, pi] = rings(-2, 16, 10, 24, 2, 0.8);
      put(solid(tg), prism(P, front, pr, pi, 20, 25));
      XS.forEach(x => people.push(person(x, W1 + 11, 1)));
      const torsoR = circ(6, 20), torsoI = circ(5, 20), headR = circ(4.2, 16), headI = circ(3.4, 16), seatR = circ(7, 20), seatI = circ(6, 20);
      const drawPerson = (p, now) => {
        const t = tval(p.tw, now);
        if (t === p.drawn) return; p.drawn = t;
        const y = p.y + p.side * t * 5, lift = t * 14;
        put(p.base, prism(P, front, shift(seatR, p.x, p.y + p.side * 2), shift(seatI, p.x, p.y + p.side * 2), 0, 10));
        put(p.torso, prism(P, front, shift(torsoR, p.x, y), shift(torsoI, p.x, y), 10 + lift * 0.4, 28 + lift));
        put(p.head, prism(P, front, shift(headR, p.x, y), shift(headI, p.x, y), 30 + lift, 37 + lift));
      };
      let pick = null;
      const B = register(stage, (dt, now) => {
        let m = false;
        for (const p of people) { drawPerson(p, now); if (!tdone(p.tw, now)) m = true; }
        for (const b of bars) {
          const h = tval(b.tw, now);
          if (!tdone(b.tw, now)) m = true;
          if (h === b.drawn) continue; b.drawn = h;
          b.el.setAttribute('d', poly([P(SX + 1.4, b.y + 4, sz0 + 6), P(SX + 1.4, b.y + 8, sz0 + 6), P(SX + 1.4, b.y + 8, sz0 + 6 + h), P(SX + 1.4, b.y + 4, sz0 + 6 + h)]));
        }
        return m;
      });
      bag.add(B.unregister);
      const retarget = () => {
        const now = performance.now();
        people.forEach(p => { tset(p.tw, p === pick ? 1 : 0, now, 0); p.torso.sil.classList.toggle('hi', p === pick); p.head.sil.classList.toggle('hi', p === pick); });
        bars.forEach((b, k) => { tset(b.tw, pick ? SHOW[k] * GROW : REST[k], now, Math.abs(k - 2) * 50 + (pick ? 250 : 0)); b.el.setAttribute('class', pick ? 'nf sil' : 'nf lo'); });
        scr.classList.toggle('hi', !pick);
        const L = P(-2, 20, 23);
        beam.setAttribute('d', pick ? [[sy0 + 2, sz1 - 2], [sy1 - 2, sz1 - 2], [sy0 + 2, sz0 + 2], [sy1 - 2, sz0 + 2]].map(([y, z]) => seg(L, P(SX + 1, y, z))).join('') : '');
        read.textContent = pick ? `presenta ${people.indexOf(pick) + 1}` : 'rest';
        B.wake();
      };
      // Regla 01: la persona cuya cabeza sentada queda más cerca del puntero en pantalla
      const hit = p => {
        let best = null, bd = 26;
        for (const q of people) { const h = P(q.x, q.y, 33), d = Math.hypot(p[0] - h[0], p[1] - h[1]); if (d < bd) { bd = d; best = q; } }
        return best;
      };
      bag.add(pointer(stage, {
        move: p => { const h = hit(p); if (h && h !== pick) { pick = h; retarget(); } },
        leave: () => { pick = null; retarget(); },
      }));
      retarget();
      bag.add(() => svg.replaceChildren());
      return { set: v => { GROW = v; if (pick) retarget(); }, destroy: bag.dispose };
    }
    hairline({ name: 'junta', means: 'Una junta de ocho alrededor de la mesa: quien toca el puntero se levanta y presenta sus cifras.', rules: [1, 2, 5, 8], range: [0.7, 1, 1.15], tour: [[200, 150], [250, 210], [140, 175], null], mount });
  }
}

export async function mountCustom(el, name, { play = true } = {}) {
  const HL = await loadKernel();
  if (!defined) { defineAll(HL); defined = true; }
  const d = defs[name];
  if (!d) throw new Error(`Figura desconocida: ${name}`);
  HL.inject(document);
  el.setAttribute('data-hairline', name);
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', el.dataset.label || d.means);
  const svg = HL.mk('svg', { viewBox: '0 0 400 320', 'aria-hidden': 'true' }, el);
  let text = '';
  const read = {
    get textContent() { return text; },
    set textContent(v) { text = v == null ? '' : String(v); el.dataset.read = text; },
  };
  const handle = d.mount({ stage: el, svg, read }, d.range[1]);
  // El recorrido automático cede al puntero real y respeta «reducir movimiento»
  const tour = play ? HL.tour(el, d.tour || HL.LAP) : null;
  return { ...handle, destroy() { tour?.stop(); handle.destroy(); } };
}
