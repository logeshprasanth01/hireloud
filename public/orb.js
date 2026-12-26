// The living gradient. It moves with the real sound: the agent's voice while it speaks, the microphone while you do.
const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAGMENT = `precision highp float;
uniform vec2 size;uniform float t,loud,yours,busy;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-size)/min(size.x,size.y);
  float r=length(uv),s=t*.42;
  vec2 dir=uv/max(r,.001);
  float at=atan(uv.y,uv.x);
  float edge=.62+loud*.07+(sin(at*2.+s*2.1)+sin(at*3.-s*2.7+1.3)*.7+sin(at*5.+s*3.3)*.25*loud)*(.006+loud*.028);
  float turn=busy*(1.-r)*2.2+s*.18;
  vec2 q=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*uv/edge;
  float lens=1.-sqrt(max(0.,1.-min(1.,dot(q,q)))); // bends the colours toward the edge, so it reads as a ball of light
  vec2 w=q*(1.+lens*.9)*1.25;
  for(float i=1.;i<5.;i++){
    w.x+=(.62+loud*.22)/i*sin(i*1.55*w.y+s*(1.1+i*.17)+i*1.9);
    w.y+=(.56+loud*.22)/i*cos(i*1.35*w.x-s*(.9+i*.13)+i*2.7);
  }
  float a=.5+.5*sin(w.x*1.15+w.y*.55),b=.5+.5*cos(w.y*1.25-w.x*.5+1.1),lift=uv.y*.5+.5;
  vec3 plum=mix(vec3(.47,.10,.36),vec3(.93,.36,.20),yours),rose=mix(vec3(.93,.18,.42),vec3(.99,.55,.26),yours),coral=mix(vec3(1.,.47,.36),vec3(1.,.74,.32),yours),amber=mix(vec3(1.,.77,.42),vec3(1.,.90,.58),yours),milk=vec3(1.,.955,.90);
  vec3 c=mix(plum,rose,smoothstep(.0,.48,a+lift*.22));
  c=mix(c,coral,smoothstep(.30,.95,b*.8+lift*.25));
  c=mix(c,amber,smoothstep(.55,1.15,a*b+lift*.55));
  c=mix(c,milk,smoothstep(.72,1.30,a*b*.7+lift*.62+loud*.12)*.9);
  float rim=smoothstep(.62,1.,r/edge);
  c=mix(c,milk,rim*rim*.34);
  float inside=smoothstep(edge+.012,edge-.012,r);
  float glow=exp(-max(r-edge,0.)*mix(8.,5.,loud))*(.34+loud*.4)*smoothstep(1.,.78,r)*(1.-inside);
  vec3 halo=mix(vec3(.93,.25,.40),vec3(1.,.68,.32),yours);
  float grain=(hash(gl_FragCoord.xy+t)-.5)*.012;
  gl_FragColor=vec4((c+grain)*inside+halo*glow,inside+glow);
}`;
const still = matchMedia("(prefers-reduced-motion:reduce)");

// read() gives {level: 0 to 1, yours, busy}. on() says whether the canvas is still being shown.
export function startOrb(canvas, read, on) {
  canvas.stop?.();
  const gl = canvas.gl ??= canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
  if (!gl) return void canvas.classList.add("plain");
  if (!canvas.program) {
    const program = canvas.program = gl.createProgram();
    for (const [kind, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) { const s = gl.createShader(kind); gl.shaderSource(s, source); gl.compileShader(s); gl.attachShader(program, s); }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.program = null; return void canvas.classList.add("plain"); }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(program, "p"), 2, gl.FLOAT, false, 0, 0);
    canvas.spots = Object.fromEntries(["size", "t", "loud", "yours", "busy"].map((n) => [n, gl.getUniformLocation(program, n)]));
  }
  const now = { loud: 0, yours: 0, busy: 0, t: canvas.time ?? Math.random() * 40 };
  let going = true, last = performance.now();
  canvas.stop = () => { going = false; };
  const frame = (time) => {
    if (!going || !on()) return;
    const want = read(), gap = Math.min(0.05, (time - last) / 1000);
    last = time;
    const ease = (k, to, speed) => { now[k] += (to - now[k]) * (1 - Math.exp(-gap * speed)); };
    ease("loud", want.level, want.level > now.loud ? 16 : 6); ease("yours", want.yours ? 1 : 0, 3.2); ease("busy", want.busy ? 1 : 0, 2.5);
    now.t += gap * (still.matches ? 0.08 : 0.9 + now.loud * 1.5 + now.busy * 0.9);
    canvas.time = now.t;
    const side = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (side) {
      if (canvas.width !== side) canvas.width = canvas.height = side;
      gl.viewport(0, 0, side, side);
      gl.uniform2f(canvas.spots.size, side, side);
      for (const k of ["t", "loud", "yours", "busy"]) gl.uniform1f(canvas.spots[k], now[k]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
