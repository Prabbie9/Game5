/* Duels. Each fighter is a solid body wearing its own ink painting, posed every frame by a small skeleton:
   feet are planted by inverse kinematics (they only move when a step lifts them), hands stay on the hilt,
   sleeves hang on springs. Poses are written for someone facing right; the rival uses them facing left. */
(function () {
  /* ---------- tiny maths ---------- */
  const V = (x, y, z) => [x, y, z], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => Math.hypot(a[0], a[1], a[2]), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const qm = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const qa = (ax, r) => { const s = Math.sin(r / 2); return [ax[0] * s, ax[1] * s, ax[2] * s, Math.cos(r / 2)]; }, qr = (q, v) => { const u = [q[0], q[1], q[2]], t = mul(cross(u, v), 2); return add(add(v, mul(t, q[3])), cross(u, t)); };
  const swing = (a, b) => { a = nrm(a); b = nrm(b); const d = dot(a, b); if (d < -.9999) return qa([0, 0, 1], Math.PI); const c = cross(a, b), q = [c[0], c[1], c[2], 1 + d], l = Math.hypot(...q); return q.map(x => x / l); };
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], R = Math.PI / 180, mix = (a, b, k) => a + (b - a) * k, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

  /* ---------- key poses: metres and degrees, facing +x, camera on +z ----------
     p pelvis x,y,z   py pelvis turn to the rival   cy chest turn   l lean forward   s lean to camera
     hy hx  head turn, nod      g grip x,y,z (from the pelvis x)   e blade elevation   a blade towards camera
     ff bf  front and back foot x,z     fl bl  their heel lift   ek elbow spread */
  const POSE = {
    ready: { p: [0, .86, 0], py: 52, cy: 50, l: 5, s: 0, hy: 59, hx: 4, g: [.40, 1.00, .10], e: 34, a: 4, ff: [.34, -.08], bf: [-.36, .10], fl: 0, bl: .05, ek: .5 },
    high: { p: [-.03, .89, 0], py: 50, cy: 46, l: 0, s: 0, hy: 61, hx: 2, g: [.16, 1.66, .06], e: 128, a: 8, ff: [.34, -.08], bf: [-.36, .10], fl: 0, bl: .04, ek: 1 },
    middle: { p: [.02, .83, 0], py: 54, cy: 54, l: 9, s: 0, hy: 61, hx: 5, g: [.47, 1.14, .10], e: 2, a: 2, ff: [.34, -.08], bf: [-.36, .10], fl: 0, bl: .06, ek: .5 },
    low: { p: [-.04, .76, 0], py: 46, cy: 40, l: 13, s: 2, hy: 61, hx: -4, g: [.30, .74, .18], e: -42, a: 10, ff: [.34, -.08], bf: [-.36, .10], fl: 0, bl: .07, ek: .4 },
    // wind-ups: weight sinks on to the back foot, blade travels away from the target
    high_w: { p: [-.12, .84, 0], py: 44, cy: 34, l: -5, s: 0, hy: 61, hx: 0, g: [.02, 1.72, .08], e: 158, a: 12, bl: .02, ek: 1 },
    middle_w: { p: [-.12, .80, 0], py: 36, cy: 14, l: 2, s: 2, hy: 61, hx: 2, g: [.04, 1.10, .32], e: 166, a: 30, bl: .02, ek: .8 },
    low_w: { p: [-.10, .73, 0], py: 34, cy: 16, l: 10, s: 4, hy: 61, hx: -4, g: [.02, .78, .33], e: 208, a: 26, bl: .02, ek: .6 },
    // cuts: the hips arrive first, then the arms
    high_c: { p: [.20, .74, 0], py: 62, cy: 66, l: 22, s: 0, hy: 63, hx: 8, g: [.52, .92, .08], e: -16, a: 0, fl: 0, bl: .16, ek: .3 },
    middle_c: { p: [.20, .77, 0], py: 66, cy: 78, l: 15, s: 0, hy: 63, hx: 4, g: [.55, 1.10, -.04], e: 6, a: -14, fl: 0, bl: .16, ek: .3 },
    low_c: { p: [.18, .80, 0], py: 62, cy: 66, l: 8, s: -2, hy: 61, hx: -6, g: [.48, 1.34, .04], e: 64, a: -4, fl: 0, bl: .16, ek: .4 },
    // blocks, one for each height
    high_b: { p: [-.05, .79, 0], py: 54, cy: 50, l: -2, s: 0, hy: 61, hx: -8, g: [.26, 1.52, .10], e: 12, a: 12, bl: .04, ek: .8 },
    middle_b: { p: [-.05, .80, 0], py: 50, cy: 44, l: 2, s: 0, hy: 61, hx: 2, g: [.42, 1.00, .14], e: 78, a: 8, bl: .04, ek: .6 },
    low_b: { p: [-.05, .75, 0], py: 48, cy: 42, l: 8, s: 0, hy: 61, hx: 6, g: [.36, .88, .18], e: -34, a: 10, bl: .05, ek: .5 },
    // cuts that are stopped by the other blade
    high_x: { p: [.16, .77, 0], py: 60, cy: 62, l: 14, s: 0, hy: 62, hx: 2, g: [.50, 1.40, .08], e: 26, a: 0, fl: 0, bl: .13, ek: .4 },
    middle_x: { p: [.16, .78, 0], py: 62, cy: 68, l: 12, s: 0, hy: 62, hx: 4, g: [.50, 1.16, .02], e: 8, a: -8, fl: 0, bl: .13, ek: .4 },
    low_x: { p: [.14, .75, 0], py: 58, cy: 58, l: 14, s: 0, hy: 62, hx: 2, g: [.46, .84, .10], e: 2, a: 0, fl: 0, bl: .13, ek: .4 },
    hurt: { p: [-.20, .80, 0], py: 40, cy: 24, l: -16, s: -4, hy: 50, hx: 22, g: [.18, .92, .26], e: 12, a: 30, bl: 0, ek: .7 },
    kneel: { p: [-.06, .46, 0], py: 48, cy: 42, l: 26, s: 2, hy: 58, hx: 30, g: [.36, .60, .16], e: -58, a: 14, fl: 0, bl: .22, ek: .5 },
    weary: { p: [-.03, .82, 0], py: 48, cy: 42, l: 16, s: 3, hy: 66, hx: 22, g: [.34, .78, .16], e: -38, a: 12, bl: .03, ek: .4 },
    after: { p: [.02, .86, 0], py: 54, cy: 52, l: 6, s: 0, hy: 68, hx: 14, g: [.38, .84, .16], e: -30, a: 14, bl: .05, ek: .4 }
  };
  const KEYS = ['px', 'py_', 'pz', 'py', 'cy', 'l', 's', 'hy', 'hx', 'gx', 'gy', 'gz', 'e', 'a', 'bl', 'fl', 'ek'];
  const flat = p => ({ px: p.p[0], py_: p.p[1], pz: p.p[2], py: p.py, cy: p.cy, l: p.l, s: p.s, hy: p.hy, hx: p.hx, gx: p.g[0], gy: p.g[1], gz: p.g[2], e: p.e, a: p.a, bl: p.bl || 0, fl: p.fl || 0, ek: p.ek });
  const FP = {}; for (const k in POSE) FP[k] = flat(POSE[k]);
  const EASE = { io: x => x * x * (3 - 2 * x), out: x => 1 - Math.pow(1 - x, 3), in: x => x * x * x, cut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, settle: x => 1 - Math.exp(-5.2 * x) * Math.cos(6.2 * x) * (1 - x) };

  const BN = ['pelvis', 'spine', 'chest', 'neck', 'head', 'uaR', 'faR', 'hdR', 'uaL', 'faL', 'hdL', 'thR', 'shR', 'ftR', 'thL', 'shL', 'ftL', 'slR', 'slL', 'hem'];
  const BI = {}; BN.forEach((n, i) => BI[n] = i);

  class Fighter {
    constructor(body, side, x) { this.b = body; this.J = body.joints; this.sd = side; this.x = x; this.cur = { ...FP.ready }; this.from = null; this.q = []; this.t = 0; this.M = new Float32Array(20 * 12); this.feet = { f: { x: x + side * .34, z: -.08, y: 0 }, b: { x: x - side * .36, z: .10, y: 0 } }; this.sl = [{ d: [0, -1, 0], v: [0, 0, 0], p: null }, { d: [0, -1, 0], v: [0, 0, 0], p: null }]; this.hm = { d: [0, -1, 0], v: [0, 0, 0], p: null }; this.trail = []; this.ph = side > 0 ? 0 : 1.7; this.alpha = 1; this.breath = 1; }
    /* queue: [pose, seconds, ease, extra]. extra.step moves the body along x while the feet take real steps */
    go(list, clear) { if (clear !== false) this.q = []; for (const [pose, d, e, o] of list) this.q.push({ to: typeof pose === 'string' ? FP[pose] : { ...FP.ready, ...pose }, d, e: EASE[e || 'io'], o: o || {} }); this.from = null; return this; }
    get busy() { return this.q.length > 0; }
    update(dt) { const n = Math.max(1, Math.ceil(dt * 240)), t = Stage.now; for (let i = 1; i <= n; i++) this.tick(dt / n, t - dt + dt * i / n); }  // fine steps keep the brush arc round
    tick(dt, now) { this.now = now;
      let left = dt; while (this.q.length && left > 0) {
        const s = this.q[0]; if (!this.from) { this.from = { ...this.cur }; this.x0 = this.x; this.t = 0; if (s.o.fn) s.o.fn(); this.stepping = s.o.step ? { d: s.o.step * this.sd, lead: s.o.step > 0 ? 'f' : 'b', a: { ...this.feet.f }, b: { ...this.feet.b } } : null; }
        const use = Math.min(left, s.d - this.t); this.t += use; left -= use; const k = Math.min(1, this.t / s.d), e = s.e(k); for (const n of KEYS) this.cur[n] = mix(this.from[n], s.to[n], e);
        const st = this.stepping; if (st) { this.x = this.x0 + st.d * EASE.io(k); // leading foot swings first, the other follows; each is still while the other moves
          const go = (f, o, a, b) => { const u = clamp((k - a) / (b - a), 0, 1), w = EASE.io(u); f.x = o.x + st.d * w; f.y = Math.sin(Math.PI * u) * .055; }; go(this.feet.f, st.a, ...(st.lead === 'f' ? [0, .58] : [.42, 1])); go(this.feet.b, st.b, ...(st.lead === 'b' ? [0, .58] : [.42, 1])); }
        if (k >= 1) { this.q.shift(); this.from = null; this.stepping = null; } else break;
      }
      this.solve(dt);
    }
    solve(dt) {
      const c = this.cur, J = this.J, sd = this.sd, T = this.now + this.ph, br = Math.sin(T * 1.9) * this.breath, sway = Math.sin(T * .7) * .6 + Math.sin(T * 1.13 + 2) * .4;
      const pos = new Array(20), rot = new Array(20), H = this.b.hip, near = sd > 0 ? 'R' : 'L', far = sd > 0 ? 'L' : 'R';
      const tilt = (l, s) => qm(qa(Z, -l * R * sd), qa(X, s * R)), yaw = d => qa(Y, d * R * sd), k = this.b.k;
      const P = [this.x + c.px * sd, (c.py_ + br * .004) * k, c.pz + sway * .004];
      rot[0] = qm(tilt(c.l * .35, c.s * .4), yaw(c.py)); pos[0] = P;
      const kid = (i, p, q) => { rot[i] = q; pos[i] = add(pos[p], qr(rot[p], sub(J[i], J[p]))); };
      kid(1, 0, qm(tilt(c.l * .7 + br * .25, c.s * .7), yaw(mix(c.py, c.cy, .5)))); kid(2, 1, qm(tilt(c.l + br * .5, c.s), yaw(c.cy + sway * .6))); kid(3, 2, qm(tilt(c.l * .6, c.s * .4), yaw(mix(c.cy, c.hy, .5)))); kid(4, 3, qm(tilt(c.hx * .7 + c.l * .25 - br * .3, 0), yaw(c.hy + sway * .8)));
      // sword: grip follows the breath a little, so nothing is ever frozen
      const e = (c.e + br * .8 + sway * .7) * R, a = c.a * R, B = [Math.cos(e) * Math.cos(a) * sd, Math.sin(e) * Math.cos(a), Math.sin(a)], G = [P[0] + c.gx * sd, (c.gy + br * .006) * k, c.gz + sway * .005]; this.G = G; this.B = B;
      const up = nrm(sub([-Math.sin(e) * sd, Math.cos(e), 0], mul(B, dot([-Math.sin(e) * sd, Math.cos(e), 0], B)))); this.U = up;
      // arms
      const arm = (S, h, out) => {
        const u = BI['ua' + S], f = u + 1, hd = u + 2; const hi = clamp((c.gy - 1.15) / .5, 0, 1); let sh = add(pos[2], qr(rot[2], sub(J[u], J[2]))); sh = add(sh, [hi * .03 * sd, hi * .055, 0]); const L1 = len(sub(J[f], J[u])), L2 = len(sub(J[hd], J[f])), hL = this.b.hand;
        let to = sub(h, sh), w = sub(h, mul(nrm(to), hL)); to = sub(w, sh); let D = clamp(len(to), .12, (L1 + L2) * .995), dir = nrm(to); const ca = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), an = Math.acos(ca);
        let pole = [mix(-.35, .15, hi) * sd, mix(-1, -.25, hi), out * c.ek]; pole = nrm(sub(pole, mul(dir, dot(pole, dir)))); const el = add(sh, add(mul(dir, L1 * Math.cos(an)), mul(pole, L1 * Math.sin(an)))), wr = add(sh, mul(dir, D));
        rot[u] = qm(swing(qr(rot[2], sub(J[f], J[u])), sub(el, sh)), rot[2]); pos[u] = sh; rot[f] = qm(swing(qr(rot[u], sub(J[hd], J[f])), sub(wr, el)), rot[u]); pos[f] = el; const hq = qm(swing(qr(rot[f], sub(J[hd], J[f])), sub(h, wr)), rot[f]); rot[hd] = hq; pos[hd] = wr;
        // sleeve pendulum
        const s = this.sl[S === 'R' ? 0 : 1], i = BI['sl' + S], o = add(pos[f], qr(rot[f], sub(J[i], J[f]))); this.spring(s, o, dt, 60, 7.5, .030); rot[i] = qm(swing(qr(rot[f], this.b.sleeve[S]), s.d), rot[f]); pos[i] = o;
      };
      arm(near, add(G, mul(B, .035)), 1); arm(far, sub(G, mul(B, .15)), -1);
      // legs
      const leg = (S, F, lift, yw, out) => {
        const t = BI['th' + S], s = t + 1, f = t + 2, hp = add(pos[0], qr(rot[0], sub(J[t], J[0]))), L1 = len(sub(J[s], J[t])), L2 = len(sub(J[f], J[s])), fy = qa(Y, yw * R * sd), up_ = Math.min(lift * .24, .042), pit = Math.asin(up_ / .125), fq = qm(qa(Z, -pit * sd), fy);
        const an = [F.x + (1 - Math.cos(pit)) * .12 * sd, J[f][1] + F.y + up_ * k, F.z]; let to = sub(an, hp), D = clamp(len(to), .2, (L1 + L2) * .998), dir = nrm(to); const g = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)); let pole = [sd, .12, out]; pole = nrm(sub(pole, mul(dir, dot(pole, dir)))); const kn = add(hp, add(mul(dir, L1 * Math.cos(g)), mul(pole, L1 * Math.sin(g)))), ak = add(hp, mul(dir, D));
        const base = qm(yaw(mix(c.py, yw, .5)), [0, 0, 0, 1]); rot[t] = qm(swing(qr(base, sub(J[s], J[t])), sub(kn, hp)), base); pos[t] = hp; rot[s] = qm(swing(qr(rot[t], sub(J[f], J[s])), sub(ak, kn)), rot[t]); pos[s] = kn; rot[f] = fq; pos[f] = ak;
      };
      leg(near, this.feet.b, c.bl, 56, .55); leg(far, this.feet.f, c.fl, 74, -.1);
      this.spring(this.hm, P, dt, 38, 6, .05); rot[19] = qm(swing([0, -1, 0], this.hm.d), rot[0]); pos[19] = add(pos[0], qr(rot[0], sub(J[19], J[0])));
      this.pos = pos; this.rot = rot;
      for (let i = 0; i < 20; i++) { const q = rot[i], x = q[0], y = q[1], z = q[2], w = q[3], m = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], j = J[i], p = pos[i]; for (let r = 0; r < 3; r++) { this.M[i * 12 + r * 4] = m[r * 3]; this.M[i * 12 + r * 4 + 1] = m[r * 3 + 1]; this.M[i * 12 + r * 4 + 2] = m[r * 3 + 2]; this.M[i * 12 + r * 4 + 3] = p[r] - (m[r * 3] * j[0] + m[r * 3 + 1] * j[1] + m[r * 3 + 2] * j[2]); } }
      // ink the path of the blade
      const tip = add(G, mul(B, .92)), mid = add(G, mul(B, .56)); this.trail.unshift({ a: mid, b: tip, t: this.now }); while (this.trail.length > 90 || (this.trail.length && this.now - this.trail[this.trail.length - 1].t > .26)) this.trail.pop();
    }
    spring(s, o, dt, K, C, drag) { if (!s.p) { s.p = o; s.pv = [0, 0, 0]; return; } if (dt <= 0) return; const v = mul(sub(o, s.p), 1 / dt); s.p = o; const n = Math.max(1, Math.ceil(dt / .004)), h = dt / n, vs = s.pv; s.pv = v; for (let i = 0; i < n; i++) { const w = mix(0, 1, (i + 1) / n), vv = [mix(vs[0], v[0], w), mix(vs[1], v[1], w), mix(vs[2], v[2], w)], tg = nrm([-vv[0] * drag * 6, -1 - vv[1] * drag * 3, -vv[2] * drag * 6 + .12]); for (let j = 0; j < 3; j++) { s.v[j] += ((tg[j] - s.d[j]) * K * 4 - s.v[j] * C * 2) * h; s.d[j] += s.v[j] * h; } s.d = nrm(s.d); } }
  }
  window.FX = { Fighter, POSE, FP, BN, V, add, sub, mul, nrm, cross, dot, len, mix, clamp, R };
})();

(function () {
  const { Fighter, FP, add, sub, mul, nrm, cross, len, mix, clamp } = window.FX;
  let gl, P = null, ms = null; const bodies = {};
  const NOI = `uniform sampler2D nz;`;
  const VB = `#version 300 es
  in vec3 p; in vec3 n; in vec2 uv; in vec4 j; in vec4 w; in float bk; uniform vec4 M[60]; uniform mat4 VP; uniform float hull; uniform sampler2D nz; out vec2 u; out vec3 N; out vec3 wp; out float back;
  void main(){ vec4 q=vec4(p,1.); vec3 P=vec3(0.),NN=vec3(0.); for(int i=0;i<4;i++){ int b=int(j[i])*3; float k=w[i]; P+=k*vec3(dot(M[b],q),dot(M[b+1],q),dot(M[b+2],q)); NN+=k*vec3(dot(M[b].xyz,n),dot(M[b+1].xyz,n),dot(M[b+2].xyz,n)); }
    N=normalize(NN); u=uv; back=bk; float e=textureLod(nz,uv*3.1,0.).g; P+=N*hull*(.25+1.5*e*e); wp=P; gl_Position=VP*vec4(P,1.); if(hull>0.) gl_Position.z+=.0006*gl_Position.w; }`;
  const FB = `#version 300 es
  precision highp float; in vec2 u; in vec3 N; in vec3 wp; in float back; out vec4 o; uniform sampler2D tx,nz; uniform float hull,ink,alpha; uniform vec3 tint,rim;
  void main(){ if(hull>0.){ o=vec4(vec3(.055,.05,.048)*alpha,alpha); return; }
    vec3 c=texture(tx,u).rgb; float n=texture(nz,u*2.3).g, n2=texture(nz,u*vec2(5.,1.3)).b;
    if(back>.5){ float l=dot(c,vec3(.3,.5,.2)); if(u.y<.175) c=vec3(.10,.095,.09)*(.7+n2*.9); else c=mix(c,vec3(l)*.8,.6); }     // hair, not a face, on the back of the head
    float d=dot(normalize(N),normalize(vec3(-.35,.75,.62))); float wash=smoothstep(-.35,.55,d+(n-.5)*.7); float dry=smoothstep(.45,.75,n2+(d-.2)*.4);
    c*=mix(vec3(.52,.51,.53),vec3(1.),wash); c=mix(c,c*1.07+.02,dry*.5); c=mix(c,vec3(dot(c,vec3(.33)))*.32,ink); c*=tint; c+=rim*smoothstep(.55,1.,1.-abs(N.z))*smoothstep(-.1,.5,N.y+abs(N.x)*.5)*.5; o=vec4(c*alpha,alpha); }`;
  const VL = `#version 300 es
  in vec3 p; in vec4 c; in vec2 q; uniform mat4 VP; out vec4 C; out vec2 Q; void main(){ C=c; Q=q; gl_Position=VP*vec4(p,1.); }`;
  const FL = `#version 300 es
  precision highp float; in vec4 C; in vec2 Q; out vec4 o; uniform sampler2D br,nz; uniform float mode;
  void main(){ if(mode<.5){ float e=texture(nz,Q*vec2(1.3,.2)).g; vec3 c=C.rgb; if(C.a<.99){ c=mix(vec3(.96,.955,.93),vec3(.60,.62,.65),smoothstep(.25,.62,Q.y+(e-.5)*.25)); c=mix(c,vec3(.07),step(.80+(e-.5)*.12,Q.y)); c=mix(c,vec3(.25),step(Q.y,.07+(e-.5)*.05)); } o=vec4(c,1.); }
    else if(mode<1.5){ float s=texture(nz,vec2(Q.x*.08,Q.y*.9)).g-.5, a=texture(br,vec2(Q.x*.92,Q.y)).r*C.a; a*=smoothstep(.0,.05,Q.x+s*.10-.012)*smoothstep(1.,.80,Q.x+s*.45+.06); o=vec4(C.rgb*a,a); }
    else { float n=texture(nz,Q*.21+C.a*3.).r, n2=texture(nz,Q*.9).b; float a=smoothstep(1.,.15,length(Q)+(n-.5)*.7)*smoothstep(1.,.75,length(Q))*C.a*(.8+.4*n2); o=vec4(C.rgb*a,a); } }`;
  const FC = `uniform sampler2D ch,nz; uniform vec2 px;
  void main(){ vec2 a=vec2(px.y/px.x,1.); float n=texture(nz,v*a*.75).g-.5, n2=texture(nz,v*a*.55+.4).g-.5; vec2 d=vec2(n,n2)*px*4.2; vec4 c=texture(ch,v+d); // brush edge: the contour wanders with the paper
    vec4 blur=vec4(0.); for(int i=0;i<6;i++){ float t=float(i)*1.047; blur+=texture(ch,v+vec2(cos(t),sin(t))*px*(4.+7.*(n2+.5))); } blur/=6.; float bleed=clamp(blur.a-c.a,0.,1.)*.30*(.4+n2+.5);
    o=vec4(c.rgb,c.a)+vec4(vec3(.10,.095,.10)*bleed,bleed)*(1.-c.a); }`;

  function setup() {
    if (P) return; gl = Stage.gl; P = { b: Stage.prog(VB, FB, ['p', 'n', 'uv', 'j', 'w', 'bk']), l: Stage.prog(VL, FL, ['p', 'c', 'q']), c: Stage.prog(Stage.VS, Stage.HEAD + FC) };
    P.dyn = gl.createBuffer(); P.va = gl.createVertexArray(); gl.bindVertexArray(P.va); gl.bindBuffer(gl.ARRAY_BUFFER, P.dyn); [[0, 3, 0], [1, 4, 12], [2, 2, 28]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o); }); gl.bindVertexArray(null);
  }
  async function body(n) {
    if (bodies[n]) return bodies[n]; const t = await Stage.texture('f_' + n + '__tex', { keep: 1, mip: 1 }), d = window.BODIES[n], va = gl.createVertexArray(); gl.bindVertexArray(va);
    const at = (i, arr, sz, type, norm) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, sz, type, norm, 0, 0); };
    at(0, Float32Array.from(d.p, x => x / 8000), 3, gl.FLOAT, false); at(1, Float32Array.from(d.nm, x => x / 127), 3, gl.FLOAT, false); at(2, Float32Array.from(d.uv, x => x / 65535), 2, gl.FLOAT, false); at(3, new Uint8Array(d.j), 4, gl.UNSIGNED_BYTE, false); at(4, new Uint8Array(d.w), 4, gl.UNSIGNED_BYTE, true); at(5, new Uint8Array(d.b), 1, gl.UNSIGNED_BYTE, false);
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(d.f), gl.STATIC_DRAW); gl.bindVertexArray(null); return bodies[n] = Object.assign(d, { va, tex: t.t, count: d.f.length });
  }
  function fbo(w, h) {
    if (ms && ms.w === w && ms.h === h) return ms; if (ms) { gl.deleteFramebuffer(ms.f); gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d); gl.deleteTexture(ms.o.t); gl.deleteFramebuffer(ms.o.f); }
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), f = gl.createFramebuffer(), rb = fm => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, fm, w, h); return r; }; const c = rb(gl.RGBA8), d = rb(gl.DEPTH_COMPONENT24);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d); return ms = { w, h, f, c, d, o: Stage.target(w, h) };
  }
  function camera(aspect, D) {                             // gentle drift; pulls back on narrow screens so both blades stay in view
    const vh = Math.max(2.75, 3.6 / aspect) * D.zoom, ez = 6.4, t = Stage.now, ex = D.cx + Math.sin(t * .21) * .10, ey = 1.12 + Math.sin(t * .17) * .03, n = .5, f = 20, h = vh / 2 / ez * n, w = h * aspect, ty = vh * .5 - (aspect < 1 ? .62 : .42);
    const zx = 0; // looks straight at the paper plane
    return new Float32Array([n / w, 0, 0, 0, 0, n / h, 0, 0, 0, 0, -(f + n) / (f - n), -1, -ex * n / w, -ty * n / h, (f + n) / (f - n) * ez - 2 * f * n / (f - n), ez]);
  }
  const strip = (out, L, col) => { for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; for (const [s, k] of [[a, 0], [a, 1], [b, 0], [b, 0], [a, 1], [b, 1]]) out.push(...(k ? s.r : s.l), ...col(s), s.t, k); } };
  function put(arr, mode, VP) { if (!arr.length) return; gl.useProgram(P.l.p); gl.bindVertexArray(P.va); gl.bindBuffer(gl.ARRAY_BUFFER, P.dyn); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); gl.uniformMatrix4fv(P.l.u.VP, false, VP); gl.uniform1f(P.l.u.mode, mode); Stage.bind(0, Stage.tex.brush.t, P.l.u.br); Stage.bind(1, Stage.tex.noise.t, P.l.u.nz); gl.drawArrays(gl.TRIANGLES, 0, arr.length / 9); }
  function sword(o, F, kind) {
    const { G, B, U } = F, W = nrm(cross(B, U)), at = (x, y, z) => add(G, add(mul(B, x), add(mul(U, y), mul(W, z || 0)))), L = [], N = 16; if (F.noSword) return;
    for (let i = 0; i <= N; i++) { const t = i / N, x = .07 + t * .74, bow = .055 * t * t, wd = .034 * (1 - .28 * t), tip = t > .93 ? (t - .93) / .07 : 0; L.push({ l: at(x, bow - wd * .5 + tip * wd * .9), r: at(x, bow + wd * .5), t: t * 2 }); } strip(o, L, () => [1, 1, 1, .5]);
    const H = []; for (let i = 0; i <= 8; i++) { const x = .055 - i / 8 * .27, y = .006 * Math.sin(i / 8 * 3.1); H.push({ l: at(x, y - .0165, .004), r: at(x, y + .0165, .004), t: 0, i }); } strip(o, H, s => s.i % 2 ? [.09, .085, .08, 1] : [.17, .155, .14, 1]);
    const g = []; for (let i = 0; i <= 1; i++) g.push({ l: at(.055 + i * .014, -.047, .006), r: at(.055 + i * .014, .047, .006), t: 0 }); strip(o, g, () => [.05, .045, .04, 1]);
  }
  function scabbard(o, F, cord, dt) {
    const q = F.pos[0], sd = F.sd, near = sd > 0 ? -1 : 1, a = add(q, [.10 * sd, .02, .10 * near * sd]), dir = nrm([-.86 * sd, -.42, -.18]), up = nrm([-.42 * sd, .86, 0]), L = []; for (let i = 0; i <= 10; i++) { const t = i / 10, c = add(add(a, mul(dir, t * .80)), mul(up, .05 * t * t - .02)), w = .021 * (1 - .2 * t); L.push({ l: sub(c, mul(up, w)), r: add(c, mul(up, w)), t }); } strip(o, L, () => [.075, .07, .068, 1]);
    if (cord) { const s = F.cord || (F.cord = [{ d: [0, -1, 0], v: [0, 0, 0], p: null }]), c = add(a, mul(dir, .17)); F.spring(s[0], c, dt, 40, 4, .06); const red = [.70, .13, .075, 1]; for (let k = 0; k < 2; k++) { const S = []; for (let i = 0; i <= 8; i++) { const t = i / 8, p = add(add(c, mul(s[0].d, t * (.24 + k * .05))), [Math.sin(t * 3 + Stage.now * 1.6 + k) * .012 + (k ? .02 : -.015) * t * sd * -1, 0, .05]); const w = i > 6 ? .019 : .0075; S.push({ l: add(p, [-w, 0, 0]), r: add(p, [w, 0, 0]), t }); } strip(o, S, () => red); } const K = []; for (let i = 0; i <= 2; i++) { const p = add(add(c, mul(dir, (i - 1) * .022)), [0, 0, .05]); K.push({ l: sub(p, mul(up, .034)), r: add(p, mul(up, .034)), t: 0 }); } strip(o, K, () => red); }
  }
  function ribbon(o, F) { const T = F.trail; if (T.length < 3) return; const now = Stage.now; let L = [], total = 0; for (let i = 0; i < T.length - 1; i++) total += len(sub(T[i].b, T[i + 1].b)); const v = T.map((s, i) => { const p = T[Math.max(0, i - 3)], q = T[Math.min(T.length - 1, i + 3)]; return clamp((len(sub(p.b, q.b)) / Math.max(.012, p.t - q.t) - 4) / 6, 0, 1); }); if (Math.max(...v) <= .01) return; let run = 0; for (let i = 0; i < T.length; i++) { if (i) run += len(sub(T[i].b, T[i - 1].b)); const u = 1 - (now - T[i].t) / .26; L.push({ l: T[i].a, r: T[i].b, t: total ? run / total : 0, u, v: v[i] }); } const k = INK[D.cfg.stage] || INK.day; strip(o, L, s => [k[0], k[1], k[2], k[3] * .92 * s.v * clamp(s.u * 1.6, 0, 1) * clamp((1 - s.u) * 14, .25, 1) * clamp((1 - s.t) * total / .55, 0, 1)]); }
  const INK = { day: [.05, .045, .045, 1], d_torch: [.88, .85, .78, .62], d_hall: [.60, .10, .06, .95] };   // colour of the brush stroke a blade leaves

  const TINT = { d_village: [[.97, .95, .93], [.10, .04, .01]], d_shrine: [[.93, .95, .97], [.03, .03, .04]], d_torch: [[.72, .66, .66], [.30, .11, .03]], d_hall: [[.84, .78, .72], [.20, .10, .03]] };
  let D = null;
  function draw(_, fb, now, rect) {
    const d = D; if (!d) return; let dt = d.last == null ? 0 : clamp(now - d.last, 0, .1); d.last = now; const asp = fb.w / fb.h;
    d.zoom += (d.zoomTo - d.zoom) * (1 - Math.exp(-dt * 3)); const all = [d.rival, d.old, d.ren].filter(Boolean); d.cx += (((d.ren.x + d.rival.x) / 2) * .5 - d.cx) * (1 - Math.exp(-dt * 2.2)); for (const F of all) F.update(dt); if (d.old) { d.old.alpha -= dt * .9; if (d.old.alpha <= 0) d.old = null; }
    // plate
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.viewport(0, 0, fb.w, fb.h); gl.disable(gl.BLEND); Stage.plate(d.def, fb, [d.cx * .022, 0, 1.06 / Math.sqrt(d.zoom)]);
    const VP = camera(asp, d), tn = TINT[d.def.bg];
    // soft ink pooled under the feet
    let S = []; for (const F of all) for (const f of [F.feet.f, F.feet.b]) { const w = .34, h = .075, y = .030, z = f.z, k = (.55 - f.y * 4) * F.alpha, c = [.07, .065, .065, k]; const q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [a, b] of q) S.push(f.x + .06 * F.sd + a * w, y + b * h, z, ...c, a, b); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); put(S, 2, VP); gl.disable(gl.BLEND);
    // bodies, solid, with depth
    const m = fbo(fb.w, fb.h); gl.bindFramebuffer(gl.FRAMEBUFFER, m.f); gl.viewport(0, 0, fb.w, fb.h); gl.clearColor(0, 0, 0, 0); gl.enable(gl.DEPTH_TEST); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    for (const F of all) {
      const u = P.b.u; gl.useProgram(P.b.p); gl.bindVertexArray(F.b.va); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform4fv(u.M, F.M); Stage.bind(0, F.b.tex, u.tx); Stage.bind(1, Stage.tex.noise.t, u.nz); gl.uniform1f(u.alpha, F.alpha); gl.uniform1f(u.ink, F.ink || 0); gl.uniform3fv(u.tint, tn[0]); gl.uniform3fv(u.rim, tn[1]);
      gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.uniform1f(u.hull, 0); gl.drawElements(gl.TRIANGLES, F.b.count, gl.UNSIGNED_SHORT, 0); gl.cullFace(gl.FRONT); gl.uniform1f(u.hull, .0085 * Math.max(1, d.zoom)); gl.drawElements(gl.TRIANGLES, F.b.count, gl.UNSIGNED_SHORT, 0); gl.disable(gl.CULL_FACE);
      if (F.alpha > .6) { const o = []; sword(o, F); scabbard(o, F, F.isRen, dt); put(o, 0, VP); }
    }
    gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, m.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, m.o.f); gl.blitFramebuffer(0, 0, fb.w, fb.h, 0, 0, fb.w, fb.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.c.p); gl.bindVertexArray(Stage.quad); Stage.bind(0, m.o.t, P.c.u.ch); Stage.bind(1, Stage.tex.noise.t, P.c.u.nz); const s = fb.h / 1080; gl.uniform2f(P.c.u.px, s / fb.w, s / fb.h); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const T = []; for (const F of all) ribbon(T, F); d.sparks = d.sparks.filter(k => now - k.t < k.life); for (const k of d.sparks) { const a = (now - k.t) / k.life, g = 1 - Math.pow(1 - a, 3); for (let i = 0; i < k.n; i++) { const rr = ((Math.sin(k.s * 9 + i * 12.99) * 43758.5) % 1 + 1) % 1, r2 = (rr * 7.31) % 1, an = k.s + i * 2.4 + rr * 1.6, r0 = .02 + g * k.r * (.25 + 1.1 * rr), r1 = r0 + (.05 + .22 * r2) * (1 - a) + .012, w = (.006 + .012 * rr) * (1 - a) + .003, c = Math.cos(an), s2 = Math.sin(an), A = add(k.p, [c * r0, s2 * r0 - a * a * .12, .2]), Bq = add(k.p, [c * r1, s2 * r1 - a * a * .12, .2]), nn = [-s2 * w, c * w, 0]; strip(T, [{ l: sub(A, nn), r: add(A, nn), t: .05 }, { l: sub(Bq, nn), r: add(Bq, nn), t: .8 }], () => [...k.c, 1 - a]); } }
    put(T, 1, VP); gl.disable(gl.BLEND);
  }

  const wait = s => GAME.wait(s), HOME = .98;
  async function begin(cfg) {
    setup(); await Promise.all([body('ren'), body(cfg.rival)]); const stage = window.SHOTS[cfg.stage];
    D = { ren: new Fighter(bodies.ren, 1, -HOME), rival: new Fighter(bodies[cfg.rival], -1, HOME), zoom: 1.12, zoomTo: 1, cx: 0, sparks: [], last: null, cfg }; D.ren.isRen = true; D.def = { ...stage, draw, bg: cfg.stage, place: null }; const d = D; await Stage.show(D.def);
    const spark = (p, n, r, c) => d.sparks.push({ p, n: n || 9, r: r || .34, t: Stage.now, life: .38, s: Math.random() * 6, c: c || [.06, .055, .05] });
    const swingS = i => Sound.fx('s_swing' + (1 + i % 3), .8, .95 + Math.random() * .12); let nn = 0; const mid = () => { const a = d.ren, b = d.rival, p = add(a.G, mul(a.B, .5)), q = add(b.G, mul(b.B, .5)); return mul(add(p, q), .5); };
    const clash = v => { Sound.fx('s_clash' + (1 + nn++ % 3), v || .9, .94 + Math.random() * .12); Stage.shake(.006); Stage.flash(.10); spark(mid()); };
    return {
      stance(k) { d.rival.go([[k, .34, 'settle']]); Sound.fx('s_step', .35, 1.2); },
      weary() { d.rival.go([['weary', 1.3, 'io']]); d.rival.breath = 3; d.ren.go([['ready', .6]]); },
      async exchange(k, last) {
        const r = d.ren, f = d.rival;
        if (last && d.cfg.last) {                             // a rival who no longer defends
          r.go([[k + '_w', .42, 'io'], [k + '_c', .11, 'cut', { step: .42 }], ['after', 1.3, 'io']]); await wait(.44); swingS(nn++); await wait(.07); Sound.fx('s_cut', .9); Stage.slash([.38, .86], [.70, .22], [.06, .05, .05]); Stage.flash(.5); f.go([['hurt', .22, 'out'], ['kneel', 1.2, 'io']]); await wait(1.7); return;
        }
        f.go([[k + '_w', .24, 'out'], [k + '_x', .09, 'cut', { step: .24 }], [k + '_x', .10, 'io'], ['ready', .55, 'settle', { step: -.24 }]]); r.go([['ready', .14, 'out'], [k + '_b', .17, 'out']]); await wait(.25); swingS(nn++); await wait(.075); clash(); r.go([[{ ...FP[k + '_b'], px: -.10, l: -5 }, .08, 'out'], [k + '_b', .16, 'io'], ['ready', .42, 'settle']]);
        if (!last) { await wait(.62); return; }
        await wait(.16); d.zoomTo = .86; r.go([[k + '_w', .20, 'out'], [k + '_c', .10, 'cut', { step: .34 }], [k + '_c', .5, 'io'], ['after', .9, 'io', { step: -.34 }]]); await wait(.21); swingS(nn++); await wait(.065);
        Sound.fx('s_cut', .7); Sound.fx('s_clash2', .5, .7); Stage.shake(.010); Stage.flash(.35); spark(add(f.pos[2], [0, 0, .2]), 14, .5); Stage.slash([.30, .74], [.74, .30], [.06, .055, .05], { life: .55 });
        f.go([['hurt', .16, 'out', { step: -.20 }], [d.cfg.rival === 'aki' ? 'weary' : 'kneel', .95, 'io']]); f.breath = 3; await wait(1.35); d.zoomTo = 1;
      },
      async hurt(k, dead) {
        const r = d.ren, f = d.rival; f.go([[k + '_w', .20, 'out'], [k + '_c', .10, 'cut', { step: .26 }], [k + '_c', .22, 'io'], ['ready', .6, 'settle', { step: -.26 }]]); await wait(.21); swingS(nn++); await wait(.07); Sound.fx('s_cut', .8); Stage.shake(.012); Stage.slash([.66, .24], [.26, .74], [.62, .11, .06]); spark(add(r.pos[2], [0, 0, .2]), 10, .4, [.62, .11, .06]);
        r.go(dead ? [['hurt', .16, 'out', { step: -.22 }], ['kneel', .9, 'io']] : [['hurt', .16, 'out', { step: -.22 }], ['hurt', .18, 'io'], ['ready', .55, 'io', { step: .22 }]]); await wait(dead ? 1.0 : .95);
      },
      async nextRival() { d.old = d.rival; const n = d.rival = new Fighter(bodies[d.cfg.rival], -1, HOME + 1.7); n.go([['ready', .42, 'io', { step: .57 }], ['ready', .42, 'io', { step: .57 }], ['ready', .42, 'io', { step: .56 }], ['ready', .3, 'settle']]); d.ren.go([['ready', .4, 'io']]); for (const w of [.3, .42, .42]) { await wait(w); Sound.fx('s_step', .6); } await wait(.35); },
      async end() { await wait(.15); }, get d() { return d; }
    };
  }
  window.Fighters = { begin, get D() { return D; } };
})();
