/* 仕上げの質感（WebGL2）。スタイルごとに量だけ変える：粒子・周辺減光・走査線・樽形・色ズレ・滲み・色調・映写の揺れ */
function POST(cv, src) {
  cv.width = src.width; cv.height = src.height;
  const g = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }); if (!g) throw new Error('webgl2');
  const VS = `#version 300 es
in vec2 p; out vec2 u; void main(){ u = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
  const FS = `#version 300 es
precision highp float; in vec2 u; out vec4 o; uniform sampler2D s;
uniform float t, grain, grainSize, vig, scan, barrel, chroma, bloom, sat, weave, roll, tear, flick, lift; uniform vec3 tint, vigCol;
float h(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
vec3 tx(vec2 q){ return texture(s, clamp(q, vec2(.0005), vec2(.9995))).rgb; }
void main(){
  vec2 q = u, c = u-.5; float fr = floor(t*24.+.001);
  if (weave>0.) q += weave*vec2(h(vec2(fr,3.))-.5, h(vec2(fr,7.))-.5)/vec2(1080.,1920.);
  float edge = 1.;
  if (barrel>0.) { float r2 = dot(c*vec2(1.,1.25),c*vec2(1.,1.25)); q = .5 + c*(1.+barrel*r2*1.15)*(1.-barrel*.16); vec2 b = smoothstep(vec2(0.),vec2(.006,.0035),q)*smoothstep(vec2(0.),vec2(.006,.0035),1.-q); edge = b.x*b.y; }
  if (tear>0.) { float band = smoothstep(.0,.02,q.y-roll)*smoothstep(.16,.10,q.y-roll); q.x += tear*band*(n2(vec2(q.y*90.,fr))-.5)*.10 + tear*(n2(vec2(q.y*9.,fr*3.))-.5)*.012; }
  vec3 col;
  if (chroma>0.) { float k = chroma/1080.*(1.+2.*dot(c,c)); col = vec3(tx(q+vec2(k,0.)).r, tx(q).g, tx(q-vec2(k,0.)).b); } else col = tx(q);
  if (bloom>0.) { vec3 b=vec3(0.); float w=0.; for(int i=0;i<16;i++){ float a=float(i)*2.39996, r=sqrt(float(i)+.5)*.0058; vec2 d=vec2(cos(a),sin(a)*.5625)*r; vec3 x=tx(q+d); float l=1.-float(i)/20.; b+=x*x*l; w+=l; } col += bloom*b/w; }
  float l = dot(col, vec3(.299,.587,.114)); col = mix(vec3(l), col, sat); col = mix(col, col*tint, 1.); col = col*(1.-lift)+lift;
  if (scan>0.) { float y=q.y*1920.; col *= 1.-scan*(.5+.5*sin(y*3.14159*2./5.)); col *= 1.+scan*.25*(sin(q.x*1080.*3.14159*2./3.)); }
  if (grain>0.) { vec2 gp = u*vec2(1080.,1920.)/grainSize; float a = n2(gp+vec2(fr*17.3,fr*9.1))-.5, b2 = h(floor(gp*1.3)+fr)-.5; col += grain*(a*.75+b2*.45)*(1.15-l*.6); }
  if (flick>0.) col *= 1.-flick*h(vec2(fr,1.7));
  float v = smoothstep(.38,.92,length(c*vec2(.92,1.))); col = mix(col, col*vigCol, v*vig);
  o = vec4(clamp(col,0.,1.)*edge,1.);
}`;
  const sh = (ty, x) => { const k = g.createShader(ty); g.shaderSource(k, x); g.compileShader(k); if (!g.getShaderParameter(k, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(k)); return k; };
  const P = g.createProgram(); g.attachShader(P, sh(g.VERTEX_SHADER, VS)); g.attachShader(P, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(P); g.useProgram(P);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b);
  const D = { grain: 0, grainSize: 1.6, vig: 0, scan: 0, barrel: 0, chroma: 0, bloom: 0, sat: 1, weave: 0, roll: .5, tear: 0, flick: 0, lift: 0, tint: [1, 1, 1], vigCol: [.35, .35, .38] }, U = {}; for (const k in D) U[k] = g.getUniformLocation(P, k); const ut = g.getUniformLocation(P, 't');
  return (o, t) => {
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); g.uniform1f(ut, t);
    for (const k in D) { const v = o[k] === undefined ? D[k] : o[k]; Array.isArray(v) ? g.uniform3f(U[k], ...v) : g.uniform1f(U[k], v); }
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
}
