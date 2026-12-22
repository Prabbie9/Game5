/* The painted stage. WebGL2. Every frame:
     1. each visible shot is drawn to its own texture (painting layers, or a moving clip, or a duel)
     2. shots are bled into one another with wet ink, laid on paper, and framed with a torn wash edge
     3. weather is brushed on top
   All motion is a function of time, never of frame count, so it looks the same at 60 or 144 Hz. */
(function () {
  let gl, cv, W = 0, H = 0, DPR = 1, quad, P = {}, tex = {}, now = 0, last = 0, rect = { x: 0, y: 0, w: 1, h: 1 }, portrait = false;
  let cur = null, prev = null, trans = null, shake = 0, flash = 0, weather = null, wAmt = 0, wNext = null, running = true, paused = false, slashes = [];
  const VS = `#version 300 es
  in vec2 p; out vec2 v; void main(){ v=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
  const HEAD = `#version 300 es
  precision highp float; in vec2 v; out vec4 o; uniform float t;
  `;
  // --- one painting: depth parallax, breathing, wind, blinking, candle light ---------------------------------
  const FS_SHOT = HEAD + `uniform sampler2D bg, dp, nz; uniform float hasD, fog, dim; uniform vec4 cam; uniform vec2 asp; uniform float lift; uniform vec4 bone[6]; uniform vec4 mov[6]; uniform int nb; uniform vec4 wind[3]; uniform vec4 lamp[5]; uniform vec4 lcol; uniform vec4 lid[2]; uniform vec2 lidk; uniform vec4 mth; uniform vec4 veil; uniform vec3 base;
  vec2 look(vec2 u, float d){ float r=cam.z/base.z; return .5+base.xy + (u-.5)/(base.z*mix(1.+(r-1.)*.35,r,d)) + (cam.xy-base.xy)*mix(.40,1.10,d); }   // framing moves everything alike; only the drift has depth
  void main(){
    vec2 u=vec2(v.x,1.-v.y); u=(u-.5)*asp+vec2(cam.w,.5-lift);
    float d=.6; if(hasD>.5){ for(int i=0;i<4;i++) d=mix(d,texture(dp,look(u,d)).r,.8); } vec2 f=look(u,d);
    vec2 m=vec2(0.);
    for(int i=0;i<nb;i++){ vec2 q=(f-bone[i].xy)/bone[i].zw; float w=exp(-dot(q,q)); vec2 r=(f-bone[i].xy)*vec2(1.778,1.); vec2 k=vec2(-r.y,r.x)*mov[i].z+r*mov[i].w; m+=w*(mov[i].xy+k*vec2(.5625,1.)); }
    for(int i=0;i<3;i++) if(wind[i].w>0.){ vec2 q=(f-wind[i].xy)/wind[i].z*vec2(1.778,1.); float w=exp(-dot(q,q)); float g=texture(nz,f*.7+vec2(-t*.045,t*.012)).r-.5, g2=texture(nz,f*1.9+vec2(-t*.11,t*.03)).r-.5; m+=wind[i].w*w*vec2(g*1.2+g2*.6,(g2-g)*.5); }
    vec2 s=clamp(f-m,.001,.999);
    vec4 lidc=vec4(0.);
    for(int i=0;i<2;i++) if(lid[i].z>0.&&lidk.x>.01){ vec2 e=s-lid[i].xy; float h=lid[i].w, qx=e.x/(lid[i].z*1.06), bow=1.-qx*qx; if(bow>0.){ float r=sqrt(bow), top=-1.12*h*r, edge=mix(-.95,.62,lidk.x)*h*r, aa=.10*h; float in_=smoothstep(top-aa,top+aa,e.y)*(1.-smoothstep(edge-aa,edge+aa,e.y));
      vec3 sk=(texture(bg,vec2(s.x,lid[i].y+2.05*h)).rgb+texture(bg,vec2(s.x+.2*h,lid[i].y+2.4*h)).rgb+texture(bg,vec2(s.x-.2*h,lid[i].y+1.8*h)).rgb)/3.; sk*=mix(.86,.97,smoothstep(top,edge,e.y)); float lash=smoothstep(.26*h,.05*h,abs(e.y-edge+.04*h))*smoothstep(0.,.25,bow); lidc=mix(lidc,vec4(mix(sk,vec3(.07,.06,.06),lash*.92),1.),max(in_,lash*step(top,e.y))); } }   // eyelid: skin from under the eye, lashes on its edge
    float inside=0.; if(mth.z>0.&&lidk.y>.01){ vec2 e=s-mth.xy; float qx=e.x/mth.z, bow=1.-qx*qx; if(bow>0.&&e.y>0.){ float op=lidk.y*mth.w*bow; float aa=fwidth(e.y)*1.2; inside=1.-smoothstep(op-aa,op+aa,e.y); s.y-=op*(1.-clamp((e.y-op)/(mth.w*6.),0.,1.)); } }   // lower lip and chin
    vec3 c=mix(texture(bg,s).rgb,lidc.rgb,lidc.a); c=mix(c,vec3(.13,.075,.07),inside*.92);
    float n1=texture(nz,f*vec2(.6,.9)+vec2(t*.006,-t*.004)).r, n2=texture(nz,f*vec2(1.3,1.9)+vec2(-t*.011,-t*.003)).g;
    float mist=smoothstep(.38,.95,n1*.65+n2*.45)*fog*(1.-smoothstep(.45,.95,d)*.85); float lum=dot(c,vec3(.33)); c=mix(c,mix(c,vec3(.93,.91,.87)*mix(.45,1.,smoothstep(.0,.55,lum)),.75),mist); c=mix(c,veil.rgb,veil.a*(.75+.5*n1)*(1.-.55*smoothstep(.62,.82,s.y)));
    float L=0.; for(int i=0;i<5;i++) if(lamp[i].z>0.){ vec2 q=(f-lamp[i].xy)*vec2(1.778,1.)/lamp[i].z; float fl=.72+.28*(texture(nz,vec2(t*.11+float(i)*.37,.5)).r*1.3+texture(nz,vec2(t*.53,float(i)*.21)).b*.35); L+=exp(-dot(q,q))*lamp[i].w*fl; }
    L=1.-exp(-L); c+=c*L*lcol.rgb*.62+lcol.rgb*L*.07; c*=1.-lcol.w*(1.-clamp(L*1.4,0.,1.))*(.5+.5*texture(nz,vec2(t*.09,.13)).r);
    o=vec4(c*dim,1.);
  }`;
  // --- a moving clip (pre-rendered painting in motion) --------------------------------------------------------
  // --- bleed, paper, frame --------------------------------------------------------------------------------------
  const FS_OUT = HEAD + `uniform sampler2D A,B,nz,pp,br; uniform float m,kind,flash,dark; uniform vec4 rc; uniform vec2 res; uniform float port,pscale; uniform vec4 sl[3]; uniform vec4 slc[3];
  void main(){
    vec2 px=vec2(v.x,1.-v.y)*res; vec2 u=(px-rc.xy)/rc.zw; vec3 paper=vec3(.945,.925,.88);
    vec2 a=vec2(rc.z/rc.w,1.); float n=texture(nz,u*a*.42).g, n2=texture(nz,u*a*1.7+.3).b, n0=texture(nz,u*a*.21+.6).r;
    vec2 w=(vec2(n,n2)-.5); vec2 s=vec2(u.x,1.-u.y);
    vec3 c;
    if(m>=1.) c=texture(B,s).rgb;
    else if(kind<.5){                                     // slow wet bleed: the old painting washes out, the new one soaks in
      float f=n0*.55+n*.38+n2*.07; float e=m*1.36-.18; float r=smoothstep(e+.02,e-.10,f);
      vec3 ca=texture(A,s+w*.05*m).rgb, cb=texture(B,s+w*.035*(1.-m)).rgb;
      ca=mix(ca,paper,smoothstep(.0,.75,m)*.75); float wet=exp(-pow((f-e+.03)/.035,2.))*(1.-m)*.75;
      cb=mix(pow(max(cb,0.),vec3(1.5)),cb,smoothstep(.0,.16,e-f)); c=mix(ca,cb,r); c*=1.-wet*.6;
    } else { float r=smoothstep(0.,1.,m); vec3 ca=texture(A,s+w*.008*m).rgb, cb=texture(B,s+w*.012*(1.-m)).rgb; float f=smoothstep(r*1.3-.3,r*1.3,n0*.5+n*.5); c=mix(cb,ca,f); }
    for(int i=0;i<3;i++) if(slc[i].w>0.){                 // brush slashes: xy start, zw end, colour + ink left
      vec2 d=sl[i].zw-sl[i].xy; vec2 q=(u-sl[i].xy)*a; vec2 dn=d*a; float L=length(dn); dn/=L; float x=dot(q,dn)/L; float bow=(x-.5); float y=dot(q,vec2(-dn.y,dn.x))+.10*(bow*bow-.25);
      float th=.05*(1.-pow(abs(x*2.-1.),2.5)); vec2 bu=vec2(clamp(x,0.,1.)*.8,.5+.5*y/max(th,.0005)); float k=(x>0.&&x<1.&&abs(y)<th)?texture(br,bu).r:0.;
      c=mix(c,slc[i].rgb,k*smoothstep(0.,.35,slc[i].w)); }
    c=mix(c,paper,flash);
    float g=texture(pp,px/pscale/900.).r-.5; float lum=dot(c,vec3(.3,.5,.2)); c*=1.+g*mix(.34,.20,lum); c+=g*.035;
    // torn wash edge: soft corners on wide screens, a bled lower edge on phones
    vec2 e=min(u,1.-u)*a; float ed=(port>.5)?min((1.-u.y)*a.y,1.):1.; float fr=smoothstep(.015,.11,ed+(n-.5)*.13+(n2-.5)*.03);
    vec2 q=(u-.5); float vg=1.-dot(q,q)*.42; c*=vg; vec3 pc=paper*(1.+g*.20);
    c=mix(pc,c,(port>.5&&u.y>1.)?0.:fr); c*=1.-dark; o=vec4(c,1.);
  }`;
  // --- weather strokes: instanced quads --------------------------------------------------------------------------
  const VS_W = `#version 300 es
  in vec2 p; in vec4 s; uniform float t; uniform vec4 rc; uniform vec2 res; uniform float kind,amt; out vec2 v; out float al; out float id;
  float h(float x){ return fract(sin(x*127.1)*43758.5453); }
  void main(){ float z=.35+s.z*.65; vec2 c,sz; float r=0.; al=1.; id=s.w; float as=rc.z/rc.w;
    if(kind<.5){ float sp=(1.5+s.w*.5)*z; float y=fract(s.y+t*sp*.95); c=vec2(s.x*1.3-.15-(y-.5)*.16*z,y*1.3-.15); sz=vec2(.0011+.0008*z,.05+.085*z*(.5+s.w)); r=.12; al=(.13+.30*z*s.w)*step(s.w*.999,1.); }
    else if(kind<1.5){ float sp=.025+.035*z; float y=fract(s.y+t*sp); c=vec2(fract(s.x+t*.012*(1.+s.w)+.04*sin(t*.5+s.w*40.)),y*1.2-.1); sz=vec2(.0025+.004*z*s.w,.002+.0035*z*h(s.w*9.)); r=t*(.4+s.w)*(s.w>.5?1.:-1.)+s.w*9.; al=.75*smoothstep(0.,.12,y)*smoothstep(1.,.8,y); }
    else if(kind<2.5){ float sp=.045+.06*z; float y=fract(s.y+t*sp); c=vec2(fract(s.x+t*.02+.03*sin(t*.6+s.w*50.)),y*1.2-.1); float q=.0028+.0075*z*z*s.w; sz=vec2(q,q); al=.9*smoothstep(0.,.1,y)*smoothstep(1.,.86,y); }
    else { float sp=.035+.03*z; float y=fract(s.y+t*sp); c=vec2(fract(s.x+t*.035+.05*sin(t*.8+s.w*30.)),y*1.2-.1); float fl=.35+.65*abs(sin(t*(1.1+s.w)+s.w*20.)); sz=vec2(.008+.006*z,(.008+.006*z)*fl*.6); r=t*(.5+s.w*.6)+s.w*7.; al=.85*smoothstep(0.,.1,y)*smoothstep(1.,.85,y); }
    al*=step(s.x*.0+h(s.w*77.+s.x),amt)*min(1.,amt*2.);
    vec2 q=p*sz; float cs=cos(r),sn=sin(r); q=vec2(q.x*cs-q.y*sn,q.x*sn+q.y*cs); q.x/=as;
    vec2 u=c+q; vec2 px=rc.xy+u*rc.zw; v=p; gl_Position=vec4(px/res*2.-1.,0.,1.); gl_Position.y*=-1.; }`;
  const FS_W = `#version 300 es
  precision highp float; in vec2 v; in float al; in float id; out vec4 o; uniform sampler2D br,nz; uniform float kind; uniform vec3 acc; uniform float night;
  void main(){ float a; vec3 c;
    if(kind<.5){ a=texture(br,vec2(v.y*.5+.5,v.x*.5+.5)).r*(1.-abs(v.y)*.6); c=mix(vec3(.30,.32,.36),vec3(.88,.88,.86),step(mix(.62,.18,night),fract(id*7.3))); }
    else if(kind<1.5){ float n=texture(nz,v*.12+id*3.).g; a=smoothstep(1.,.55,length(v)+n*.7); c=fract(id*13.)>.86?acc:vec3(.12,.11,.11); }
    else if(kind<2.5){ float n=texture(nz,v*.09+id*5.).g; float d=length(v)+(n-.5)*.5; a=smoothstep(.95,.35,d); c=mix(vec3(.62,.65,.70),vec3(.99,.985,.96),smoothstep(.95,.6,d)); }
    else { vec2 q=v; float w=(1.-q.x*q.x)*.8; float n=texture(nz,v*.14+id*3.).g; a=smoothstep(.0,.16,w-abs(q.y)-n*.18); c=mix(acc,vec3(.16,.11,.08),smoothstep(.12,.0,abs(q.y))*.5+n*.35); }
    o=vec4(c*a*al,a*al); }`;

  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  function prog(vs, fs, attrs) {
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    (attrs || ['p']).forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  }
  function target(w, h) {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); wrap(false, false);
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h };
  }
  function wrap(rep, mip) { const c = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); }

  /* ---- art packs: base64 inside .js files, because file:// pages may not read image pixels directly ---- */
  const packs = {}, order = [];
  function pack(name) { return packs[name] || (packs[name] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'assets/' + name + '.js'; s.onload = res; s.onerror = () => { delete packs[name]; rej(new Error('missing assets/' + name + '.js')); }; document.head.appendChild(s); })); }
  async function texture(name, opt) {
    opt = opt || {}; const e = tex[name]; if (e) { e.used = now; return e.ready; }
    const me = tex[name] = { used: now, keep: !!opt.keep };
    me.ready = (async () => {
      const pk = window.ART_INDEX[name]; if (!pk) throw new Error('unknown painting ' + name); if (!window.ART[name]) await pack(pk);
      const im = new Image(); im.src = window.ART[name]; await im.decode();
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); wrap(!!opt.repeat, !!opt.mip); if (opt.mip) gl.generateMipmap(gl.TEXTURE_2D); me.t = t; me.w = im.width; me.h = im.height; trim(); return me;
    })();
    return me.ready;
  }
  function trim() { const l = Object.entries(tex).filter(([k, e]) => e.t && !e.keep && !inUse(k)).sort((a, b) => a[1].used - b[1].used); while (l.length > 12) { const [k, e] = l.shift(); gl.deleteTexture(e.t); delete tex[k]; } }
  const inUse = k => [cur, prev].some(s => s && s.def && k.split('__')[0] === s.def.bg);

  function resize() {
    const w = innerWidth, h = innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 2); let k = DPR; if (Math.max(w, h) * k > 1920) k = 1920 / Math.max(w, h); k *= quality;
    W = cv.width = Math.max(2, Math.round(w * k)); H = cv.height = Math.max(2, Math.round(h * k)); portrait = h > w * 1.05;
    rect = portrait ? { x: 0, y: 0, w: W, h: Math.round(Math.min(H * .60, W * 1.22)) } : { x: 0, y: 0, w: W, h: H };
    document.documentElement.style.setProperty('--pic', (rect.h / k) + 'px'); document.body.classList.toggle('portrait', portrait);
    [P.a, P.b].forEach(r => { if (r) { gl.deleteTexture(r.t); gl.deleteFramebuffer(r.f); } }); P.a = target(rect.w, rect.h); P.b = target(rect.w, rect.h);
  }
  let quality = 1;
  async function init(canvas) {
    cv = canvas; gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: !!window.TESTING, powerPreference: 'high-performance' }); if (!gl) throw new Error('webgl2');
    quad = gl.createVertexArray(); gl.bindVertexArray(quad); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    P.wv = gl.createVertexArray(); gl.bindVertexArray(P.wv); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const s = new Float32Array(420 * 4); let sd = 9; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < s.length; i++) s[i] = rnd();
    const ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); gl.bufferData(gl.ARRAY_BUFFER, s, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(1, 1); gl.bindVertexArray(null);
    P.shot = prog(VS, FS_SHOT); P.out = prog(VS, FS_OUT); P.w = prog(VS_W, FS_W, ['p', 's']);
    await Promise.all([texture('noise', { keep: 1, repeat: 1, mip: 1 }), texture('paper', { keep: 1, repeat: 1, mip: 1 }), texture('brush', { keep: 1, mip: 1 })]);
    resize(); addEventListener('resize', resize); requestAnimationFrame(loop);
  }

  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
  function bind(unit, t, loc) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); }
  function crop(def, aspect) {                             // how much of the 16:9 painting this screen shows, and where
    const pa = 16 / 9; let ax = 1, ay = 1; if (aspect < pa) ax = aspect / pa; else ay = pa / aspect; const f = def.focus == null ? .5 : def.focus;
    return { ax, ay, cx: Math.min(1 - ax / 2, Math.max(ax / 2, ax > .97 ? .5 : f)) };
  }
  // blinks: every few seconds, quick to shut, slower to open
  function blink(T) { const P = 4.3, n = Math.floor(T / P), h = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1, x = T - n * P - .6 - h * 3.0; return x < 0 || x > .30 ? 0 : x < .08 ? ease(x / .08) : x < .12 ? 1 : 1 - ease((x - .12) / .18); }
  // mouths: syllables, only while this character is the one speaking
  let speaking = null, sayT = 0, sayEnd = 0;
  function talk(d) { if (window.TEST_TALK != null) return window.TEST_TALK; if (!d.mouth || d.who !== speaking) return 0; const x = now - sayT, r = sayEnd - now; if (r < 0) return 0; const a = .5 * Math.sin(x * 25.1) + .34 * Math.sin(x * 38.3 + 1) + .28 * Math.sin(x * 9.7 + 2) + .30; return Math.max(0, Math.min(1, a)) * Math.min(1, x / .12) * Math.min(1, r / .2); }
  // Keep a camera move inside its painting: work out the furthest any corner looks, and ease the move inward until it fits.
  const mix = (a, b, k) => a + (b - a) * k, fits = new Map();
  function over(c) { const B = [(c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2]; let m = 0; for (const e of [0, .5, 1]) for (const d of [0, 1]) { const z = mix(c[2], c[5], e), r = z / B[2], h = .5 / (B[2] * mix(1 + (r - 1) * .35, r, d)); for (const a of [0, 1]) m = Math.max(m, Math.abs(B[a] + (mix(c[a], c[a + 3], e) - B[a]) * mix(.4, 1.1, d)) + h - .494); } return m; }
  function fit(d) { let c = fits.get(d); if (c) return c; c = [...(d.cam || [0, 0, 1.05, .01, 0, 1.12, 16])]; for (let i = 0; i < 80 && over(c) > 0; i++) { for (const a of [0, 1, 3, 4]) c[a] *= .95; if (i > 12) { c[2] = Math.max(c[2], 1.02) + .002; c[5] = Math.max(c[5], 1.02) + .002; } } fits.set(d, c); return c; }

  function drawShot(s, fb) {
    const d = s.def, u = P.shot.u, T = now - s.t0; if (d.draw) { d.draw(gl, fb, now, rect); return; }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.f); gl.viewport(0, 0, fb.w, fb.h); gl.disable(gl.BLEND); gl.useProgram(P.shot.p); gl.bindVertexArray(quad);
    bind(0, s.bg.t, u.bg); bind(1, (s.dp || s.bg).t, u.dp); bind(2, tex.noise.t, u.nz);
    const c = fit(d), k = 1 - Math.exp(-T / c[6]), e = k * k * (3 - 2 * k) * .35 + k * .65;   // eases away and never quite stops
    const nw = fb.w / fb.h, cr = crop(d.pan && nw < 1.2 ? { focus: d.pan[0] + (d.pan[1] - d.pan[0]) * ease(Math.min(1, Math.max(0, T - .6) / (d.pan[2] || 6))) } : d, nw), sx = shake ? Math.sin(now * 71) * shake : 0, sy = shake ? Math.sin(now * 83 + 1) * shake : 0;
    gl.uniform1f(u.t, now); gl.uniform1f(u.hasD, s.dp ? 1 : 0); gl.uniform1f(u.fog, d.fog == null ? .35 : d.fog); gl.uniform1f(u.dim, 1);
    gl.uniform4f(u.cam, c[0] + (c[3] - c[0]) * e + sx, c[1] + (c[4] - c[1]) * e + sy, c[2] + (c[5] - c[2]) * e, cr.cx); gl.uniform2f(u.asp, cr.ax, cr.ay); gl.uniform3f(u.base, (c[0] + c[3]) / 2, (c[1] + c[4]) / 2, (c[2] + c[5]) / 2);
    const bn = d.bones || [], B = new Float32Array(24), M = new Float32Array(24);
    bn.forEach((b, i) => { B.set([b.x, b.y, b.rx, b.ry], i * 4); const w = (f, ph) => Math.sin(now * f + ph), h = b.h || 0; M.set([(b.dx || 0) * (.7 * w(.53, h) + .3 * w(1.17, h + 2)), (b.dy || 0) * w(b.f || 1.45, h), (b.rot || 0) * (.65 * w(.41, h + 1) + .35 * w(.93, h)), (b.sc || 0) * w(b.f || 1.45, h)], i * 4); });
    gl.uniform1f(u.lift, (1 - cr.ay) * .5 * (d.lift == null ? .85 : d.lift));   // wide screens lose height: keep heads, not hems
    gl.uniform4fv(u.bone, B); gl.uniform4fv(u.mov, M); gl.uniform1i(u.nb, bn.length); const Wd = new Float32Array(12); (d.wind || []).forEach((w, i) => Wd.set(w, i * 4)); gl.uniform4fv(u.wind, Wd);
    const Lp = new Float32Array(20); (d.lamps || []).forEach((l, i) => Lp.set(l, i * 4)); gl.uniform4fv(u.lamp, Lp); gl.uniform4fv(u.lcol, d.glow || [1, .55, .2, 0]);
    const Ld = new Float32Array(8); (d.lids || []).forEach((l, i) => Ld.set(l, i * 4)); gl.uniform4fv(u.lid, Ld); const bl = window.TEST_BLINK != null ? window.TEST_BLINK : blink(T + 1.3); gl.uniform2f(u.lidk, bl, talk(d)); gl.uniform4fv(u.mth, d.mouth || [0, 0, 0, 0]); gl.uniform4fv(u.veil, d.veil || [0, 0, 0, 0]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function plate(def, fb, c) {
    const e = tex[def.bg]; if (!e || !e.t) return; const u = P.shot.u; gl.useProgram(P.shot.p); gl.uniform1f(u.lift, 0); gl.bindVertexArray(quad); bind(0, e.t, u.bg); bind(1, e.t, u.dp); bind(2, tex.noise.t, u.nz); const cr = crop({ focus: .5 }, fb.w / fb.h), sx = shake ? Math.sin(now * 71) * shake : 0, sy = shake ? Math.sin(now * 83 + 1) * shake : 0;
    gl.uniform1f(u.t, now); gl.uniform1f(u.hasD, 0); gl.uniform1f(u.fog, def.fog == null ? .5 : def.fog); gl.uniform1f(u.dim, 1); gl.uniform4f(u.cam, c[0] + sx, c[1] + sy, c[2], cr.cx); gl.uniform3f(u.base, 0, 0, 1); gl.uniform2f(u.asp, cr.ax, cr.ay); gl.uniform1i(u.nb, 0); gl.uniform4fv(u.wind, new Float32Array(12)); const Lp = new Float32Array(20); (def.lamps || []).forEach((l, i) => Lp.set(l, i * 4)); gl.uniform4fv(u.lamp, Lp); gl.uniform4fv(u.lcol, def.glow || [1, .55, .2, 0]); gl.uniform4fv(u.lid, new Float32Array(8)); gl.uniform4fv(u.mth, [0, 0, 0, 0]); gl.uniform4fv(u.veil, def.veil || [0, 0, 0, 0]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const KIND = { rain: 0, ash: 1, snow: 2, leaves: 3 };
  let perf = { n: 0, slow: 0 };
  function loop(ts) {
    if (!running) return; requestAnimationFrame(loop); const dt = Math.min(.1, (ts - last) / 1000 || 0); last = ts; const st = paused ? 0 : dt * (window.TESTING ? (window.TEST_SPEED || 1) : 1); now += st; frame(st);
    if (!window.TESTING && dt > 0) { perf.n++; if (dt > .024) perf.slow++; if (perf.n === 150) { if (perf.slow > 75 && quality > .5) { quality *= .8; resize(); } perf = { n: 0, slow: 0 }; } }  // slow machine: paint smaller, stay smooth
  }
  function frame(dt) {
    if (!cur) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(.94, .92, .875, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    shake *= Math.exp(-dt * 9); if (shake < 1e-4) shake = 0; flash *= Math.exp(-dt * 7);
    let m = 1; if (trans) { m = (now - trans.t0) / trans.dur; if (m >= 1) { m = 1; trans = null; prev = null; } }
    if (prev && m < 1) drawShot(prev, P.a); drawShot(cur, P.b);
    const u = P.out.u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); gl.useProgram(P.out.p); gl.bindVertexArray(quad);
    bind(0, P.a.t, u.A); bind(1, P.b.t, u.B); bind(2, tex.noise.t, u.nz); bind(3, tex.paper.t, u.pp); bind(4, tex.brush.t, u.br);
    gl.uniform1f(u.m, m >= 1 ? 1 : (trans.kind ? m : ease(m))); gl.uniform1f(u.kind, trans ? trans.kind : 0); gl.uniform1f(u.flash, flash); gl.uniform1f(u.dark, 0);
    gl.uniform4f(u.rc, rect.x, rect.y, rect.w, rect.h); gl.uniform2f(u.res, W, H); gl.uniform1f(u.port, portrait ? 1 : 0); gl.uniform1f(u.pscale, W / innerWidth);
    const A = new Float32Array(12), C = new Float32Array(12); slashes = slashes.filter(s => now - s.t0 < s.life); slashes.slice(-3).forEach((s, i) => { const g = Math.min(1, (now - s.t0) / s.draw), k = 1 - Math.pow(1 - g, 3), L = 1 - (now - s.t0) / s.life; A.set([s.a[0], s.a[1], s.a[0] + (s.b[0] - s.a[0]) * k, s.a[1] + (s.b[1] - s.a[1]) * k], i * 4); C.set([...s.c, L], i * 4); });
    gl.uniform4fv(u.sl, A); gl.uniform4fv(u.slc, C); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const want = cur.def.weather || null; if (want !== weather) { wAmt -= dt * 1.4; if (wAmt <= 0) { wAmt = 0; weather = want; } } else if (weather) wAmt = Math.min(cur.def.wAmt || 1, wAmt + dt * .7);
    if (weather in KIND && wAmt > 0) {
      const k = KIND[weather], w = P.w.u; gl.useProgram(P.w.p); gl.bindVertexArray(P.wv); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.SCISSOR_TEST); gl.scissor(rect.x, H - rect.y - Math.round(rect.h * (portrait ? .93 : 1)), rect.w, rect.h);
      bind(0, tex.brush.t, w.br); bind(1, tex.noise.t, w.nz); gl.uniform1f(w.t, now); gl.uniform1f(w.kind, k); gl.uniform1f(w.amt, wAmt); gl.uniform1f(w.night, cur.def.night ? 1 : 0); gl.uniform4f(w.rc, rect.x, rect.y, rect.w, rect.h); gl.uniform2f(w.res, W, H); gl.uniform3fv(w.acc, cur.def.acc || [.85, .38, .12]);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, [260, 110, 190, 26][k]); gl.disable(gl.SCISSOR_TEST);
    }
  }
  const has = n => window.ART_INDEX[n];
  async function ready(def) { const r = await Promise.all([texture(def.bg), has(def.bg + '__d') && texture(def.bg + '__d')]); return { def, bg: r[0], dp: r[1] || null }; }
  async function show(name, opt) {
    opt = opt || {}; const def = typeof name === 'string' ? window.SHOTS[name] : name; if (!def) throw new Error('unknown shot ' + name); if (cur && cur.def === def) return;
    const s = await ready(def); s.t0 = now; if (!cur) flash = 1; const same = cur && cur.def.place && cur.def.place === def.place;
    prev = cur; cur = s; trans = prev ? { t0: now, dur: opt.cut ? .16 : same ? .5 : 1.7, kind: opt.cut || same ? 1 : 0 } : null;
  }
  function slash(a, b, c, o) { o = o || {}; slashes.push({ a, b, c: c || [.06, .055, .05], t0: now, draw: o.draw || .11, life: o.life || .75 }); }
  window.Stage = { speak(who, sec) { speaking = who; sayT = now; sayEnd = now + (sec || 0); }, init, show, slash, preload: n => { const d = window.SHOTS[n]; if (d) ready(d).catch(() => {}); }, texture, prog, target, bind, plate, shotProg: () => P.shot, get paused() { return paused; }, set paused(v) { paused = v; }, wrap, crop, VS, HEAD,
    shake: v => { shake = Math.max(shake, v); }, flash: v => { flash = Math.max(flash, v); },
    get now() { return now; }, get gl() { return gl; }, get rect() { return rect; }, get portrait() { return portrait; }, get cur() { return cur; }, get tex() { return tex; }, get quad() { return quad; },
    // for tests: step time by hand
    manual() { running = false; }, step(dt) { now += dt; frame(dt); } };
})();
