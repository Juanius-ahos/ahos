import { useEffect, useRef } from "react";

/**
 * One living background behind the whole page, instead of one per section, so nothing has an edge.
 * It drifts with the scroll, bends around the pointer (or a finger) and ripples where you press.
 *
 * The dark ground is liquid metal; a section marked data-look="contours" turns it into glowing map lines.
 * Orange and cream sections (marked data-dome) are not boxes: the shader paints their ground between the
 * section's top and bottom, and each has its own way in and out:
 *   orange  pours in as a glossy liquid and drips away
 *   cream   is laid in tiles, the square from the AHOS logo, and burns away at the bottom
 *
 * Without WebGL 2, on data saver or on a weak device it never starts, and the CSS grounds stay.
 */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 R, M; uniform vec3 P; uniform vec4 B[3]; uniform float T, S, D, E, C;
out vec4 o;
const vec3 INK = vec3(.033,.032,.034), OR = vec3(1.,.416,.102), HOT = vec3(1.,.80,.58), PAPER = vec3(.937,.914,.875);
vec2 h2(vec2 p){ p = vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453)*2.-1.; }
float h1(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p), u=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(dot(h2(i),f), dot(h2(i+vec2(1,0)),f-vec2(1,0)),u.x), mix(dot(h2(i+vec2(0,1)),f-vec2(0,1)), dot(h2(i+1.),f-1.),u.x),u.y)*1.4; }
float fbm(vec2 p){ return n(p)*.6 + n(p*2.03+7.)*.27 + n(p*4.1+3.)*.13; }
float lines(float v, float w){ return 1.-clamp(abs(fract(v-.5)-.5)/max(fwidth(v),1e-4)/w, 0., 1.); }

void main(){
  vec2 px = vec2(gl_FragCoord.x, R.y-gl_FragCoord.y)/D;
  float H = R.y/D, W = R.x/D;
  vec2 uv = vec2(px.x, px.y + S*.45)/900.;
  vec2 md = px - M;
  float near = exp(-dot(md,md)/(230.*230.)) * E;
  float rd = length(px-P.xy) - P.z*620.;
  float rip = sin(rd*.035)*exp(-abs(rd)/80.)*exp(-P.z*1.5);
  // light falls from a place that wanders as you scroll
  vec2 L = vec2(W*(.62+.34*cos(S*.0011)), H*(.40+.32*sin(S*.0016+.6)));
  float lamp = exp(-dot(px-L,px-L)/(W*W*.085+9e4));

  // the liquid: one height field, lit, that the dark ground and the orange both read
  vec2 p = uv*1.15 - md/900.*near*.9;
  vec2 w = vec2(fbm(p+vec2(0.,T*.05)), fbm(p+vec2(5.2,-T*.04)));
  float v = fbm(p + w*1.7 + vec2(T*.02, 0.)) + rip*.10;

  // the map: the dark ground turns into it, and the cream is drawn on it
  float hill = fbm(uv*.95 + vec2(T*.022,-T*.016)) + near*.42 + rip*.09;
  float l = hill*13., ink = lines(l,1.2), major = step(.5, 1.-abs(mod(floor(l+.5),4.)));

  vec3 col = INK + OR*lamp*.07;
  if (C < .99) {
    float ridge = pow(clamp(1.-abs(v)*2.6,0.,1.), 7.), sheen = pow(clamp(1.-abs(v-.09)*4.6,0.,1.), 16.);
    float a = .15 + lamp*.42 + near*.7;
    col += (OR*ridge*a*.58 + HOT*sheen*a*.36)*(1.-C);
  }
  if (C > .01) {
    col += mix(PAPER*.7, mix(OR,HOT,near*.5), clamp(lamp*1.5+near*1.6,0.,1.))*ink*(.10+major*.10+lamp*.36+near*.9)*C + OR*near*.09*C;
  }

  for (int i=0;i<3;i++) {
    vec4 b = B[i];
    if (b.y < -260. || b.x > H+260. || b.z < .5) continue;
    if (b.z < 1.5) {
      // orange: a thick liquid with a rounded lip, running into drips where it leaves
      float wob = n(vec2(px.x*.0032, T*.22))*56. + n(vec2(px.x*.011, T*.4+9.))*14. + near*60. + rip*26.;
      float dr = n(vec2(px.x*.0105+31., 4.)), drip = pow(max(dr+.12,0.),1.6)*230.*(.8+.2*sin(T*.5+px.x*.01));
      float q = max(b.x - (px.y + wob), px.y - drip + n(vec2(px.x*.004,T*.2+40.))*26. - b.y);
      float in_ = 1.-smoothstep(-1.,1.,q);
      float hgt = v*.9 + (1.-exp(min(q,0.)/24.))*.16;
      vec2 g = vec2(dFdx(hgt),-dFdy(hgt))*D*170.;
      vec3 N = normalize(vec3(-g,1.));
      vec3 l1 = normalize(vec3((L-px)/W*1.2, .8)), l2 = normalize(vec3(-md/260., .9));
      float df = dot(N,l1), s1 = pow(max(dot(reflect(-l1,N),vec3(0,0,1)),0.),46.), s2 = pow(max(dot(reflect(-l2,N),vec3(0,0,1)),0.),30.)*near;
      vec3 c = OR*(.80+.24*df) + vec3(1.,.72,.42)*s1*.22 + HOT*s2*.34;
      c = mix(c, OR*vec3(.82,.62,.5), smoothstep(.1,.9,length(g))*.28);
      col += OR*exp(-max(q,0.)/80.)*.34*(1.-in_);
      col = mix(col, c, in_) + HOT*exp(-abs(q+3.)/4.)*.34;
    } else {
      // cream: laid tile by tile at the top ...
      float c = W < 700. ? 36. : 46.;
      vec2 gp = vec2(px.x, px.y - b.x), id = floor(gp/c), f = fract(gp/c)-.5;
      float ty = (id.y+.5)*c, rnd = h1(id+vec2(3.,17.));
      vec2 cp = vec2((id.x+.5)*c, b.x+ty), cd = cp-M;
      float k = clamp((ty + 118. - rnd*180. - exp(-dot(cd,cd)/(150.*150.))*E*110.)/95., 0., 1.);
      k = min(k*k*(3.-2.*k)*1.1, 1.);
      float an = (1.-k)*(rnd-.5)*3.2; vec2 r = abs(mat2(cos(an),-sin(an),sin(an),cos(an))*f);
      float sz = k*.515, aa = fwidth(gp.x)/c;
      float tile = k>.001 ? 1.-smoothstep(sz-aa,sz+aa,max(r.x,r.y)) : 0.;
      // ... and burning away at the bottom
      float e = px.y - b.y + fbm(vec2(px.x, px.y-b.y)*.0065 + vec2(0.,T*.012))*190. + n(vec2(px.x,px.y-b.y)*.045)*12. - near*70.;
      float keep = b.w > .5 ? 1. : 1.-smoothstep(-1.,1.,e);
      vec3 pc = PAPER*(1.-.05*v) - vec3(.03,.06,.10)*lamp*.5;
      pc = mix(pc, mix(PAPER*.74, OR, clamp(near*2.2,0.,1.)), ink*(.42+major*.25+near*.6));
      pc = mix(mix(OR,HOT,.75), pc, smoothstep(.55,1.,k));
      if (b.w < .5) {
        pc = mix(pc, vec3(.30,.15,.06), smoothstep(-64.,-14.,e)*.85); pc = mix(pc, vec3(.02), smoothstep(-22.,-5.,e));
        float fl = .75+.25*n(vec2(px.x*.03,T*2.2));
        float out_ = 1.-keep;
        col += (OR*exp(-max(e,0.)/46.)*.55 + HOT*exp(-abs(e)/5.)*.9)*fl*out_*step(-400.,e);
        vec2 eg = vec2(px.x+sin(px.y*.02+T)*9., px.y+T*46.), ei = floor(eg/26.), ef = fract(eg/26.)-.5-(h2(ei)*.3);
        col += mix(OR,HOT,.4)*step(.86,h1(ei))*(1.-smoothstep(.03,.10,length(ef)))*exp(-max(e,0.)/120.)*out_*step(0.,e)*fl;
        pc += OR*exp(-abs(e)/4.)*1.1*fl;
      }
      col = mix(col, pc, tile*keep);
    }
  }
  col += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/190.; // no banding in the dark
  o = vec4(col,1.);
}`;

export function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData || (navigator.hardwareConcurrency || 4) < 4) return;
    const gl = cv.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) return;
    const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
    const pr = gl.createProgram()!;
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error(gl.getProgramInfoLog(pr)); return; }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(["R", "M", "B", "P", "T", "S", "D", "E", "C"].map((k) => [k, gl.getUniformLocation(pr, k)]));

    const root = document.documentElement;
    const touch = matchMedia("(pointer: coarse)").matches, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    root.classList.add("bd");
    let D = touch ? 1 : Math.min(devicePixelRatio || 1, 1.25), w = 0, h = 0;
    const size = () => { w = cv.clientWidth; h = cv.clientHeight; cv.width = Math.round(w * D); cv.height = Math.round(h * D); gl.viewport(0, 0, cv.width, cv.height); };
    const ro = new ResizeObserver(size);
    ro.observe(cv); size();

    let mx = w * 0.72, my = h * 0.4, x = mx, y = my, e = 0, want = 0, rx = 0, ry = 0, rt = -99, raf = 0, sy = scrollY, c = 0, last = 0, slow = 0, seen = 0;
    const bands = new Float32Array(12);
    const move = (ev: PointerEvent) => { mx = ev.clientX; my = ev.clientY; want = 1; };
    const down = (ev: PointerEvent) => { move(ev); rx = ev.clientX; ry = ev.clientY; rt = performance.now() / 1000; };
    const out = () => { want = 0; };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const t = now / 1000, dt = now - last;
      last = now;
      // a machine that cannot keep up gets a softer picture, never a slow page
      if (dt < 200 && D > 0.5) { seen++; if (dt > 24) slow++; if (seen >= 50) { if (slow > 25) { D = Math.max(0.5, D * 0.78); size(); } seen = slow = 0; } }
      x += (mx - x) * 0.09; y += (my - y) * 0.09; e += (want - e) * 0.05; sy += (scrollY - sy) * 0.14;

      let k = 0, look = 0, prev = -1;
      bands.fill(0);
      document.querySelectorAll<HTMLElement>("main [data-dome], main [data-look]").forEach((s) => {
        const r = s.getBoundingClientRect();
        if (s.dataset.look && r.top < h * 0.6 && r.bottom > h * 0.4) look = 1;
        if (!s.hasAttribute("data-dome") || r.bottom < -260 || r.top > h + 260 || k > 2) return;
        // a ground that meets the next one runs on beneath it, so the second one's edge opens onto the first
        if (prev >= 0 && Math.abs(bands[prev * 4 + 1] - r.top) < 4) { bands[prev * 4 + 1] += 320; bands[prev * 4 + 3] = 1; }
        bands.set([r.top, r.bottom, s.classList.contains("on-orange") ? 1 : 2, 0], k * 4);
        prev = k++;
      });
      c += (look - c) * 0.045;
      gl.uniform2f(u.R, cv.width, cv.height); gl.uniform1f(u.D, D); gl.uniform2f(u.M, x, y); gl.uniform4fv(u.B, bands); gl.uniform1f(u.C, c);
      gl.uniform3f(u.P, rx, ry, still ? 99 : t - rt); gl.uniform1f(u.T, still ? 20 : t % 4000); gl.uniform1f(u.S, sy); gl.uniform1f(u.E, e);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    raf = requestAnimationFrame(frame);
    addEventListener("pointermove", move, { passive: true }); addEventListener("pointerdown", down, { passive: true });
    root.addEventListener("pointerleave", out);
    if (touch) { addEventListener("pointerup", out); addEventListener("pointercancel", out); }
    const lost = () => { cancelAnimationFrame(raf); root.classList.remove("bd"); };
    cv.addEventListener("webglcontextlost", lost);
    return () => {
      lost(); ro.disconnect(); cv.removeEventListener("webglcontextlost", lost);
      removeEventListener("pointermove", move); removeEventListener("pointerdown", down);
      root.removeEventListener("pointerleave", out); removeEventListener("pointerup", out); removeEventListener("pointercancel", out);
    };
  }, []);

  return <canvas ref={ref} className="backdrop" aria-hidden="true" />;
}
