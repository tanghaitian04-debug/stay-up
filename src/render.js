import {
  Object3D,
  Matrix4,
  Vector3,
  PerspectiveCamera,
  BoxGeometry,
  SphereGeometry,
  CylinderGeometry,
  TorusGeometry,
  LatheGeometry,
  PlaneGeometry,
  Vector2,
  Color,
  Frustum,
  Sphere,
} from "./three.js";
export const V = (...a) => new Vector3(...a),
  root = new Object3D(),
  camera = new PerspectiveCamera(53, 1, 0.04, 36),
  Y = V(0, 1, 0),
  clamp = (x, l = -1, h = 1) => Math.min(h, Math.max(l, x));
const cache = new Map(),
  part = (p, x, y, z) => {
    let a = new Object3D();
    p.add(a);
    a.position.set(x, y, z);
    return a;
  };
export function joint(p = root, x = 0, y = 0, z = 0) {
  let a = part(p, x, y, z);
  a.bone = true;
  return a;
}
function shape(p, g, c, x, y, z, w, h, d, k = 0) {
  let a = part(p, x, y, z);
  a.scale.set(w, h, d);
  a.geo = g;
  a.color = new Color(c);
  a.kind = k;
  return a;
}
let cube = new BoxGeometry(),
  plane = new PlaneGeometry();
function reuse(key, fn) {
  if (!cache.has(key)) cache.set(key, fn());
  return cache.get(key);
}
export const box = (p, c, x, y, z, w, h, d, k) =>
    shape(p, cube, c, x, y, z, w, h, d, k),
  oval = (p, c, x, y, z, w, h, d, n = 10, k) =>
    shape(
      p,
      reuse(
        "s" + n,
        () => new SphereGeometry(1, n, Math.max(4, (n * 0.65) | 0)),
      ),
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      k,
    ),
  rod = (p, c, x, y, z, r, h, k = 0, r2 = r) =>
    shape(
      p,
      reuse(
        "c" + r2 / r + "-" + k,
        () => new CylinderGeometry(1, r2 / r, 1, 12, 1, k === 5),
      ),
      c,
      x,
      y,
      z,
      r,
      h,
      r,
      k,
    ),
  ring = (p, c, x, y, z, r, t) =>
    shape(
      p,
      reuse("r" + t / r, () => new TorusGeometry(1, t / r, 6, 16)),
      c,
      x,
      y,
      z,
      r,
      r,
      r,
    ),
  loft = (p, c, profile, d = 1, n = 12) =>
    shape(
      p,
      reuse(
        "l" + profile + "_" + n,
        () =>
          new LatheGeometry(
            profile.map(([y, r]) => new Vector2(r, y)),
            n,
          ),
      ),
      c,
      0,
      0,
      0,
      1,
      1,
      d,
    );
let atlas =
  typeof document !== "undefined" ? document.createElement("canvas") : {};
atlas.width = atlas.height = 1024;
let ctx = atlas.getContext && atlas.getContext("2d"),
  row = 0;
export function sign(p, x, y, z, w, h, txt, bg, fg, ry = 0) {
  let i = row++;
  ctx.fillStyle = bg;
  ctx.fillRect(0, i * 128, 1024, 128);
  ctx.fillStyle = fg;
  ctx.font = "bold 84px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(txt, 512, i * 128 + 95, 980);
  let a = shape(p, plane, 0xffffff, x, y, z, w, h, 1, 10 + i);
  a.rotation.y = ry;
  return a;
}
const vs = `attribute vec3 p,n,c;attribute vec4 meta;uniform mat4 vp,b[26];varying vec3 N,P,C,T;
void main(){mat4 m=b[int(meta.x)];vec4 w=m*vec4(p,1.);P=w.xyz;N=mat3(m)*n;C=c;T=meta.yzw;gl_Position=w.w==0.?vec4(2.,2.,2.,1.):vp*w;}`;
const fs = `precision highp float;varying vec3 N,P,C,T;uniform vec3 eye;uniform float travel,arrive;uniform vec3 feet[10];uniform sampler2D atlas;
void main(){
 vec3 n=normalize(N),v=normalize(eye-P);float k=floor(T.x+.5);
 vec3 l=normalize(vec3(-.45,.85,.55));float f=dot(n,l);
 vec3 rgb=C*(vec3(.65,.66,.715)+vec3(.42,.39,.32)*max(f,0.)+.105*n.y+.07*n.z);
 float a=max(0.,1.-abs(dot(v,n)));float rim=a*a*a;
 float h=max(dot(n,normalize(v+l)),0.);h*=h;h*=h;h*=h;rgb+=vec3(.09,.14,.18)*rim+.048*h*h;
 if(k==1.)rgb=vec3(.31,.38,.45)+.5*pow(abs(n.x*.8+n.z*.6),10.)+.23*sin(n.x*8.+n.y*5.)+.14*rim;
 if(k==2.)rgb=C;
 if(k==3.){float b=mod(P.z+travel,5.);rgb=C+vec3(.33,.49,.61)*(1.-smoothstep(.06,.24,abs(b-2.)))*(.7+.3*arrive)+.1*rim+.13*arrive+.08*step(.94,fract(P.z*.53+P.y*.32));}
 if(k==4.){rgb*=.94+.1*fract(sin(dot(floor(P.xz*270.),vec2(27.1,77.4)))*421.);rgb+=vec3(.13,.13,.12)*exp(-8.*abs(abs(P.x)-.56));for(int i=0;i<10;i++){vec2 d=(P.xz-feet[i].xy)*vec2(1.,1.6);float t=max(0.,1.-dot(d,d)*5.);rgb*=1.-feet[i].z*t*t;}}
 if(k>=10.)rgb=texture2D(atlas,vec2(T.y,(k-10.+1.-T.z)/8.)).rgb;
 gl_FragColor=vec4(mix(rgb,vec3(.55,.67,.79),smoothstep(3.6,15.,length(eye-P))*.7),1.);}`;
export function renderer(canvas) {
  let gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return null;
  let prog = gl.createProgram();
  for (let [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    let s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
    gl.deleteShader(s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0.61, 0.71, 0.77, 1);
  let tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
  gl.generateMipmap(gl.TEXTURE_2D);
  let u = {},
    groups = [],
    data = new Float32Array(26 * 16),
    vp = new Matrix4(),
    fr = new Frustum();
  for (let key of ["vp", "b", "eye", "feet", "travel", "arrive", "atlas"])
    u[key] = gl.getUniformLocation(prog, key);
  let attrs = ["p", "n", "c", "meta"].map((k) => gl.getAttribLocation(prog, k));
  function upload(a, type) {
    let b = gl.createBuffer();
    gl.bindBuffer(type, b);
    gl.bufferData(type, a, gl.STATIC_DRAW);
    return b;
  }
  root.updateMatrixWorld(true);
  root.traverse((owner) => {
    if (!owner.batch) return;
    let bones = [],
      vertices = [],
      idx = [],
      lite = [];
    function flush() {
      if (idx.length)
        groups.push({
          owner,
          bones,
          v: upload(new Float32Array(vertices), gl.ARRAY_BUFFER),
          i: upload(new Uint16Array(idx), gl.ELEMENT_ARRAY_BUFFER),
          count: idx.length,
          lite: upload(new Uint16Array(lite), gl.ELEMENT_ARRAY_BUFFER),
          low: lite.length,
        });
      bones = [];
      vertices = [];
      idx = [];
      lite = [];
    }
    owner.traverse((a) => {
      if (!a.geo) return;
      let bone = a.parent;
      while (!bone.bone) bone = bone.parent;
      let g = a.geo;
      if (
        (bones.length == 26 && !bones.includes(bone)) ||
        vertices.length / 13 + g.attributes.position.count > 65535
      )
        flush();
      if (!bones.includes(bone)) bones.push(bone);
      let m = bone.matrixWorld.clone().invert().multiply(a.matrixWorld),
        off = vertices.length / 13,
        pt = V();
      for (let i of g.index.array) idx.push(i + off);
      // Coarser sphere grid for skin details and distant commuters.
      let columns = g.parameters.widthSegments,
        rows = g.parameters.heightSegments;
      if (
        g.type === "SphereGeometry" &&
        columns >= 7 &&
        owner.bound &&
        (owner.bound.z < 0 || columns >= 16)
      ) {
        let at = (i, j) => off + j * (columns + 1) + i;
        for (let j = 0; j < rows; j += 2)
          for (let i = 0; i < columns; i += 2) {
            let u = Math.min(i + 2, columns),
              v = Math.min(j + 2, rows);
            lite.push(
              at(u, j),
              at(i, j),
              at(u, v),
              at(i, j),
              at(i, v),
              at(u, v),
            );
          }
      } else if (g.type === "TorusGeometry") {
        let at = (i, j) => off + j * 17 + i;
        for (let j = 0; j < 6; j += 2)
          for (let i = 0; i < 16; i += 2)
            lite.push(
              at(i, j),
              at(i + 2, j),
              at(i, j + 2),
              at(i + 2, j),
              at(i + 2, j + 2),
              at(i, j + 2),
            );
      } else for (let i of g.index.array) lite.push(i + off);
      for (let i = 0; i < g.attributes.position.count; i++) {
        pt.fromBufferAttribute(g.attributes.position, i).applyMatrix4(m);
        vertices.push(pt.x, pt.y, pt.z);
        pt.fromBufferAttribute(g.attributes.normal, i).applyNormalMatrix(
          normal.getNormalMatrix(m),
        );
        vertices.push(
          pt.x,
          pt.y,
          pt.z,
          a.color.r,
          a.color.g,
          a.color.b,
          bones.indexOf(bone),
          a.kind,
          g.attributes.uv.getX(i),
          g.attributes.uv.getY(i),
        );
      }
    });
    flush();
  });
  root.traverse((a) => {
    if (a.geo) a.matrixAutoUpdate = false;
  });
  groups.sort((a, b) => Number(!!b.owner.bound) - Number(!!a.owner.bound));
  let sphere = new Sphere();
  return {
    dispose() {
      groups.forEach((g) => {
        gl.deleteBuffer(g.v);
        gl.deleteBuffer(g.i);
        gl.deleteBuffer(g.lite);
      });
      gl.deleteProgram(prog);
      gl.deleteTexture(tex);
    },
    draw(travel, arrive, feet, quality) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      root.updateMatrixWorld();
      camera.updateMatrixWorld();
      vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      fr.setFromProjectionMatrix(vp);
      gl.uniformMatrix4fv(u.vp, false, vp.elements);
      gl.uniform3f(
        u.eye,
        camera.position.x,
        camera.position.y,
        camera.position.z,
      );
      gl.uniform1f(u.travel, travel);
      gl.uniform1f(u.arrive, arrive);
      gl.uniform3fv(u.feet, feet);
      let tris = 0,
        calls = 0;
      for (let g of groups) {
        if (
          g.owner.bound &&
          !fr.intersectsSphere(sphere.set(g.owner.bound, 1.3))
        )
          continue;
        g.bones.forEach((b, i) => {
          if (b.visible) b.matrixWorld.toArray(data, i * 16);
          else data.fill(0, i * 16, i * 16 + 16);
        });
        gl.uniformMatrix4fv(u.b, false, data);
        gl.bindBuffer(gl.ARRAY_BUFFER, g.v);
        let count = quality ? g.count : g.low;
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, quality ? g.i : g.lite);
        attrs.forEach((a, i) => {
          gl.enableVertexAttribArray(a);
          gl.vertexAttribPointer(
            a,
            i == 3 ? 4 : 3,
            gl.FLOAT,
            false,
            52,
            i * 12,
          );
        });
        gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
        calls++;
        tris += count / 3;
      }
      return { calls, tris };
    },
  };
}
import { Matrix3 } from "./three.js";
let normal = new Matrix3();
