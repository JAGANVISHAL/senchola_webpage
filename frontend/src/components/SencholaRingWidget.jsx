import React, { useEffect, useRef } from 'react';

const SET = {
  gold: 0xdcae66,
  arrowColor: 0xf0c880,
  idleSpin: 0.38,
  dragSpeed: 4.6,
  smoothness: 11,
  friction: 1.9,
  hoverTilt: 0.22,
};

const ARROW = [
  [
    [-0.385, 0.965],
    [0.774, -0.203],
    [0.974, -0.004],
    [0.924, 0.077],
    [0.843, 0.168],
    [0.154, 0.856],
    [0.053, 0.946],
    [0.017, 0.969],
    [-0.023, 0.986],
    [-0.063, 0.995],
    [-0.118, 1.0],
    [-0.289, 0.997],
    [-0.336, 0.986],
  ],
  [
    [-0.974, 0.965],
    [0.217, -0.294],
    [-0.385, -0.964],
    [-0.307, -0.992],
    [-0.217, -1.0],
    [-0.068, -0.996],
    [-0.023, -0.986],
    [0.018, -0.97],
    [0.067, -0.937],
    [0.121, -0.891],
    [0.556, -0.457],
    [0.634, -0.371],
    [0.684, -0.294],
    [0.631, -0.215],
    [0.552, -0.128],
    [-0.428, 0.85],
    [-0.521, 0.934],
    [-0.562, 0.961],
    [-0.598, 0.978],
    [-0.639, 0.989],
    [-0.684, 0.995],
    [-0.873, 0.997],
    [-0.921, 0.987],
  ],
];

export default function SencholaRingWidget() {
  const boxRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const box = boxRef.current;
    if (!box) return undefined;

    let disposed = false;
    let initialized = false;
    let bootObserver = null;
    let cleanup = null;

    const startThreeScene = () => {
      if (disposed || initialized) return;
      initialized = true;
      Promise.all([
        import('three'),
        import('three/examples/jsm/geometries/ConvexGeometry.js'),
        import('three/examples/jsm/modifiers/TessellateModifier.js'),
      ])
        .then(([THREE, { ConvexGeometry }, { TessellateModifier }]) => {
          if (disposed || !box) return;

          let renderer;
          try {
            renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
          } catch {
            return;
          }

          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.setClearColor(0x000000, 0);
        box.querySelectorAll('canvas').forEach((el) => el.remove());
        box.prepend(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);

        // Studio lighting panels
        {
          const env = new THREE.Scene();
          env.background = new THREE.Color(0x030201);
          const panel = (w, h, x, y, z, color, power) => {
            const m = new THREE.Mesh(
              new THREE.PlaneGeometry(w, h),
              new THREE.MeshBasicMaterial({
                color: new THREE.Color(color).multiplyScalar(power),
                side: THREE.DoubleSide,
              })
            );
            m.position.set(x, y, z);
            m.lookAt(0, 0, 0);
            env.add(m);
          };
          panel(7, 3, 0, 8, 3, 0xfff1dc, 4.2);
          panel(1.3, 9, -8, 1, 2, 0xffd9a0, 5.5);
          panel(0.7, 8, 8, 0, 1, 0xfff6ea, 6);
          panel(6, 0.8, 2, -7, 4, 0xffbd70, 2.2);
          panel(5, 5, 4, 3, -8, 0xffc27a, 1.1);
          panel(1.0, 5, -5, 2, -7, 0xffffff, 3);
          panel(3, 2, -3, 3, 9, 0xfff0d8, 0.9);
          let s = 11;
          const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
          for (let i = 0; i < 16; i += 1) {
            const v = new THREE.Vector3().randomDirection();
            v.set(rnd() * 2 - 1, rnd() * 2 - 0.7, rnd() * 2 - 1)
              .normalize()
              .multiplyScalar(9);
            panel(0.35, 0.35, v.x, v.y, v.z, 0xffffff, 3 + rnd() * 7);
          }
          const pm = new THREE.PMREMGenerator(renderer);
          scene.environment = pm.fromScene(env, 0.015).texture;
          pm.dispose();
        }
        const key = new THREE.DirectionalLight(0xffe6c0, 0.7);
        key.position.set(-3, 5, 4);
        scene.add(key);

        // Materials
        const gold = new THREE.MeshStandardMaterial({ color: SET.gold, metalness: 1, roughness: 0.2 });
        const enamel = new THREE.MeshPhysicalMaterial({
          color: 0x040404,
          metalness: 0.2,
          roughness: 0.22,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          envMapIntensity: 0.7,
        });
        const arrowGold = new THREE.MeshStandardMaterial({
          color: SET.arrowColor,
          metalness: 0.85,
          roughness: 0.38,
          emissive: SET.arrowColor,
          emissiveIntensity: 0.07,
        });

        function canvasTex(w, h, draw) {
          const c = document.createElement('canvas');
          c.width = w;
          c.height = h;
          draw(c.getContext('2d'));
          const t = new THREE.CanvasTexture(c);
          t.colorSpace = THREE.SRGBColorSpace;
          t.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 4);
          return t;
        }
        const lettered = (map) =>
          new THREE.MeshStandardMaterial({
            map,
            metalness: 1,
            roughness: 0.24,
            emissive: 0xffffff,
            emissiveMap: map,
            emissiveIntensity: 0.16,
          });

        // Ring band
        const N = 3.2;
        const RIN = 1;
        const shape = (a) => {
          const s = Math.pow((1 + Math.sin(a)) / 2, 2.6);
          return { w: 0.24 + 0.47 * s, t: 0.17 + 0.23 * s };
        };
        const outerR = (a, z) => {
          const { w, t } = shape(a);
          const q = Math.min(Math.abs(z / w), 0.999);
          return RIN + t / 2 + (t / 2) * Math.pow(1 - q ** N, 1 / N);
        };
        const at = (a, r, z) => new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, z);
        const ring = new THREE.Group();
        {
          const U = 180;
          const V = 48;
          const pos = [];
          const idx = [];
          const se = (c) => Math.sign(c) * Math.pow(Math.abs(c), 2 / N);
          for (let i = 0; i < U; i += 1) {
            const a = (i / U) * Math.PI * 2;
            const { w, t } = shape(a);
            for (let j = 0; j < V; j += 1) {
              const f = (j / V) * Math.PI * 2;
              const p = at(a, RIN + t / 2 + (t / 2) * se(Math.sin(f)), w * se(Math.cos(f)));
              pos.push(p.x, p.y, p.z);
            }
          }
          for (let i = 0; i < U; i += 1) {
            for (let j = 0; j < V; j += 1) {
              const a = i * V + j;
              const b = ((i + 1) % U) * V + j;
              const c = ((i + 1) % U) * V + ((j + 1) % V);
              const d = i * V + ((j + 1) % V);
              idx.push(a, d, b, b, d, c);
            }
          }
          const g = new THREE.BufferGeometry();
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setIndex(idx);
          g.computeVertexNormals();
          ring.add(new THREE.Mesh(g, gold));
        }

        // Enamel side panels with arrow
        for (const side of [1, -1]) {
          const centre = side === 1 ? 36 : 144;
          const half = 29;
          const aOf = (v) => THREE.MathUtils.degToRad(centre + side * v * half);
          const frac = (v) => 0.8 - 0.3 * ((1 - v) / 2) ** 2;
          const point = (u, v, lift) => {
            const a = aOf(v);
            const z = -side * u * frac(v) * shape(a).w;
            return at(a, outerR(a, z) + lift, z);
          };
          const g = new THREE.PlaneGeometry(2, 2, 48, 64);
          const p = g.attributes.position;
          for (let i = 0; i < p.count; i += 1) {
            const q = point(p.getX(i), p.getY(i), 0.008);
            p.setXYZ(i, q.x, q.y, q.z);
          }
          g.computeVertexNormals();
          ring.add(new THREE.Mesh(g, enamel));

          const edge = [];
          for (let k = 0; k <= 40; k += 1) edge.push(point(-1 + k / 20, 1, 0.012));
          for (let k = 1; k <= 40; k += 1) edge.push(point(1, 1 - k / 20, 0.012));
          for (let k = 1; k <= 40; k += 1) edge.push(point(1 - k / 20, -1, 0.012));
          for (let k = 1; k < 40; k += 1) edge.push(point(-1, -1 + k / 20, 0.012));
          const curve = new THREE.CatmullRomCurve3(edge, true, 'centripetal');
          ring.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.027, 10, true), gold));

          const size = 0.28;
          const mid = THREE.MathUtils.degToRad(centre + side * 3);
          const shapes = ARROW.map((pts) => new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0], q[1]))));
          let a3 = new THREE.ExtrudeGeometry(shapes, {
            depth: 0.16,
            bevelEnabled: true,
            bevelSize: 0.025,
            bevelThickness: 0.06,
            bevelSegments: 3,
          });
          a3 = new TessellateModifier(0.09, 8).modify(a3);
          const ap = a3.attributes.position;
          for (let i = 0; i < ap.count; i += 1) {
            const x = ap.getX(i) * size;
            const y = ap.getY(i) * size;
            const d = (ap.getZ(i) + 0.06) * 0.18;
            const a = mid + (side * y) / 1.3;
            const z = -side * x;
            const q = at(a, outerR(a, z) + 0.008 + d, z);
            ap.setXYZ(i, q.x, q.y, q.z);
          }
          a3.computeVertexNormals();
          ring.add(new THREE.Mesh(a3, arrowGold));
        }

        // Inner engraving
        {
          const map = canvasTex(2048, 66, (c) => {
            c.fillStyle = '#2b1a07';
            c.font = '600 44px Georgia, serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.letterSpacing = '10px';
            c.fillText('SENCHOLA', 512, 35);
            c.fillText('SENCHOLA', 1536, 35);
          });
          map.wrapS = THREE.RepeatWrapping;
          map.repeat.x = -1;
          const m = new THREE.Mesh(
            new THREE.CylinderGeometry(0.995, 0.995, 0.2, 96, 1, true),
            new THREE.MeshStandardMaterial({
              map,
              transparent: true,
              metalness: 0.8,
              roughness: 0.45,
              side: THREE.BackSide,
              depthWrite: false,
            })
          );
          m.rotation.x = Math.PI / 2;
          ring.add(m);
        }

        // Head: bezel, lettering, beads, ray-traced diamond, star glints
        let twinkle = () => {};
        const head = new THREE.Group();
        head.position.y = 1.22;
        ring.add(head);
        {
          const prof = [
            [0.01, 0],
            [0.64, 0],
            [0.75, 0.05],
            [0.775, 0.085],
            [0.765, 0.09],
            [0.765, 0.295],
            [0.8, 0.31],
            [0.8, 0.35],
            [0.755, 0.4],
            [0.69, 0.41],
            [0.455, 0.41],
            [0.43, 0.45],
            [0.405, 0.5],
            [0.36, 0.505],
            [0.33, 0.47],
            [0.01, 0.46],
          ].map((pt) => new THREE.Vector2(...pt));
          for (let i = 0; i < prof.length - 1; i += 1) {
            head.add(new THREE.Mesh(new THREE.LatheGeometry([prof[i], prof[i + 1]], 84), gold));
          }

          const wall = canvasTex(2048, 90, (c) => {
            c.fillStyle = '#080603';
            c.fillRect(0, 0, 2048, 90);
            c.fillStyle = '#f0c77e';
            c.font = '700 54px Georgia, serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.letterSpacing = '14px';
            for (let i = 0; i < 4; i += 1) {
              c.fillText('SENCHOLA', 256 + i * 512, 48);
              c.fillText('◆', i * 512 + 6, 46);
            }
          });
          const wMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.771, 0.771, 0.2, 96, 1, true), lettered(wall));
          wMesh.position.y = 0.1925;
          head.add(wMesh);

          const top = canvasTex(1024, 1024, (c) => {
            c.fillStyle = '#080603';
            c.fillRect(0, 0, 1024, 1024);
            c.translate(512, 512);
            c.strokeStyle = c.fillStyle = '#f0c77e';
            c.lineWidth = 9;
            for (const r of [503, 350]) {
              c.beginPath();
              c.arc(0, 0, r, 0, 7);
              c.stroke();
            }
            c.font = '700 92px Georgia, serif';
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            const text = 'SENCHOLA ◆ SENCHOLA ◆ ';
            const widths = [...text].map((ch) => c.measureText(ch).width + 12);
            const total = widths.reduce((a, b) => a + b, 0);
            let run = 0;
            [...text].forEach((ch, i) => {
              c.save();
              c.rotate(((run + widths[i] / 2) / total) * Math.PI * 2);
              c.fillText(ch, 0, -427);
              c.restore();
              run += widths[i];
            });
          });
          const tMesh = new THREE.Mesh(new THREE.RingGeometry(0.455, 0.69, 96, 1), lettered(top));
          tMesh.rotation.x = -Math.PI / 2;
          tMesh.position.y = 0.414;
          head.add(tMesh);

          const beads = (count, radius, y, size) => {
            const m = new THREE.InstancedMesh(new THREE.SphereGeometry(size, 10, 8), gold, count);
            const o = new THREE.Object3D();
            for (let i = 0; i < count; i += 1) {
              const a = (i / count) * Math.PI * 2;
              o.position.set(Math.cos(a) * radius, y, Math.sin(a) * radius);
              o.updateMatrix();
              m.setMatrixAt(i, o.matrix);
            }
            head.add(m);
          };
          beads(64, 0.722, 0.41, 0.031);
          beads(44, 0.383, 0.51, 0.024);

          // Brilliant-cut diamond: internal ray tracing
          const R = 0.358;
          const girdleGap = 0.02;
          const V = (r, y, deg) =>
            new THREE.Vector3(Math.cos((deg * Math.PI) / 180) * r * R, y, Math.sin((deg * Math.PI) / 180) * r * R);
          const pts = [new THREE.Vector3(0, -0.86 * R, 0)];
          for (let i = 0; i < 16; i += 1) {
            pts.push(V(1, 0, i * 22.5), V(1, girdleGap, i * 22.5));
          }
          for (let i = 0; i < 8; i += 1) {
            pts.push(
              V(0.56, girdleGap + 0.4 * R, i * 45),
              V(0.771, girdleGap + 0.4 * R * 0.656, i * 45 + 22.5),
              V(0.25, -0.661 * R, i * 45 + 22.5)
            );
          }
          const geo = new ConvexGeometry(pts);
          const planes = [];
          const pa = geo.attributes.position;
          const tri = new THREE.Triangle();
          for (let i = 0; i < pa.count; i += 3) {
            tri.a.fromBufferAttribute(pa, i);
            tri.b.fromBufferAttribute(pa, i + 1);
            tri.c.fromBufferAttribute(pa, i + 2);
            const n = tri.getNormal(new THREE.Vector3());
            const d = n.dot(tri.a);
            if (!planes.some((pl) => pl.x * n.x + pl.y * n.y + pl.z * n.z > 0.9995 && Math.abs(pl.w - d) < 0.002)) {
              planes.push(new THREE.Vector4(n.x, n.y, n.z, d));
            }
          }

          const diamond = new THREE.ShaderMaterial({
            uniforms: {
              planes: { value: planes },
              camL: { value: new THREE.Vector3() },
              toWorld: { value: new THREE.Matrix3() },
            },
            vertexShader: `varying vec3 vP; varying vec3 vN;
              void main(){ vP = position; vN = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
            fragmentShader: `#define COUNT ${planes.length}
              uniform vec4 planes[COUNT]; uniform vec3 camL; uniform mat3 toWorld; varying vec3 vP; varying vec3 vN;
              float lamp(vec3 d, vec3 l, float k){ return pow(max(dot(d, normalize(l)), 0.0), k); }
              vec3 studio(vec3 local){
                vec3 d = normalize(toWorld * local);
                float c = 0.02 + 0.16 * smoothstep(-0.35, 0.9, d.y);
                float bars = sin(d.x*11.0 + d.y*4.0) * sin(d.y*9.0 - d.z*6.0 + 1.7) * sin(d.z*10.0 + d.x*3.0 + 0.6);
                c += 2.4 * smoothstep(0.2, 0.5, bars);
                c *= 1.0 - 0.92 * smoothstep(0.02, 0.22, -bars);
                c += 7.0*lamp(d, vec3(-0.6,0.7,0.4), 90.0) + 5.0*lamp(d, vec3(0.7,0.3,0.65), 160.0) + 3.5*lamp(d, vec3(0.1,0.9,-0.4), 40.0) + 1.3*lamp(d, vec3(0.0,0.2,1.0), 12.0);
                return c * vec3(0.95, 0.98, 1.05);
              }
              void main(){
                vec3 n = normalize(vN), rd = normalize(vP - camL);
                float F = 0.17 + 0.83 * pow(1.0 - max(dot(-rd, n), 0.0), 5.0);
                vec3 col = F * studio(reflect(rd, n));
                vec3 dir = refract(rd, n, 1.0/2.42), p = vP;
                float w = 1.0 - F;
                for (int b = 0; b < 4; b++) {
                  float t = 1e5; vec3 hit = vec3(0.0, 1.0, 0.0);
                  for (int i = 0; i < COUNT; i++) {
                    float den = dot(planes[i].xyz, dir);
                    if (den > 1e-4) { float k = (planes[i].w - dot(planes[i].xyz, p)) / den; if (k < t) { t = k; hit = planes[i].xyz; } }
                  }
                  p += dir * max(t, 0.0);
                  vec3 gv = refract(dir, -hit, 2.42);
                  if (dot(gv, gv) > 0.0) {
                    vec3 r = refract(dir, -hit, 2.37), bl = refract(dir, -hit, 2.49);
                    if (dot(r, r) == 0.0) r = gv;
                    if (dot(bl, bl) == 0.0) bl = gv;
                    float f = 0.17 + 0.83 * pow(1.0 - dot(gv, hit), 5.0);
                    col += w * (1.0 - f) * vec3(studio(r).r, studio(gv).g, studio(bl).b);
                    w *= f;
                  }
                  dir = reflect(dir, hit);
                }
                col += w * studio(dir);
                col = pow(col, vec3(1.5)) * 0.95;
                gl_FragColor = vec4(col, 1.0);
                #include <tonemapping_fragment>
                #include <colorspace_fragment>
              }`,
          });

          const stone = new THREE.Mesh(geo, diamond);
          stone.position.y = 0.52;
          head.add(stone);
          const inv = new THREE.Matrix4();
          stone.onBeforeRender = () => {
            diamond.uniforms.camL.value.copy(camera.position).applyMatrix4(inv.copy(stone.matrixWorld).invert());
            diamond.uniforms.toWorld.value.setFromMatrix4(stone.matrixWorld);
          };

          // Star glints that flash as the stone catches the light
          const star = canvasTex(256, 256, (c) => {
            const glow = (rx, ry, a) => {
              c.save();
              c.translate(128, 128);
              c.scale(rx, ry);
              const gr = c.createRadialGradient(0, 0, 0, 0, 0, 1);
              gr.addColorStop(0, `rgba(255,255,255,${a})`);
              gr.addColorStop(0.25, `rgba(220,240,255,${a * 0.35})`);
              gr.addColorStop(1, 'rgba(200,225,255,0)');
              c.fillStyle = gr;
              c.beginPath();
              c.arc(0, 0, 1, 0, 7);
              c.fill();
              c.restore();
            };
            glow(34, 34, 1);
            glow(126, 3.5, 1);
            glow(3.5, 126, 1);
          });

          const tickFns = [];
          const wp = new THREE.Vector3();
          const glintUp = new THREE.Vector3();
          const eye = new THREE.Vector3();
          [
            [V(0.56, girdleGap + 0.4 * R, 45), 0.0],
            [V(0.771, 0.115, 157.5), 2.1],
            [V(0.56, girdleGap + 0.4 * R, 270), 4.2],
          ].forEach(([posAt, seed]) => {
            const sp = new THREE.Sprite(
              new THREE.SpriteMaterial({
                map: star,
                transparent: true,
                depthWrite: false,
                depthTest: false,
                blending: THREE.AdditiveBlending,
              })
            );
            sp.position.copy(posAt);
            stone.add(sp);
            tickFns.push((cam, time) => {
              sp.getWorldPosition(wp);
              glintUp.set(0, 1, 0).transformDirection(stone.matrixWorld);
              eye.copy(cam.position).sub(wp).normalize();
              const facing = THREE.MathUtils.smoothstep(glintUp.dot(eye), 0.12, 0.45);
              const flash = Math.pow(0.5 + 0.5 * Math.sin(time * 1.5 + seed + (glintUp.x * 9 + glintUp.z * 7)), 8);
              sp.material.opacity = facing * flash;
              sp.scale.setScalar(0.18 + 0.42 * flash);
            });
          });
          twinkle = (time) => tickFns.forEach((fn) => fn(camera, time));
        }

        const spinner = new THREE.Group();
        const tilt = new THREE.Group();
        ring.position.y = -0.36;
        spinner.add(ring);
        tilt.add(spinner);
        scene.add(tilt);
        spinner.quaternion.setFromEuler(new THREE.Euler(0.32, -0.95, 0, 'XYZ'));

        const X = new THREE.Vector3(1, 0, 0);
        const Y = new THREE.Vector3(0, 1, 0);
        const tq = new THREE.Quaternion();
        const rotate = (dx, dy) => {
          spinner.quaternion
            .premultiply(tq.setFromAxisAngle(Y, dx))
            .premultiply(tq.setFromAxisAngle(X, dy))
            .normalize();
        };

        let dragging = false;
        let last = null;
        let idle = 10;
        const pend = new THREE.Vector2();
        const vel = new THREE.Vector2();
        const hover = new THREE.Vector2();

        let cachedRect = box.getBoundingClientRect();
        let hovering = false;

        const refreshBoxRect = () => {
          cachedRect = box.getBoundingClientRect();
        };

        const onPointerEnter = () => {
          hovering = true;
          refreshBoxRect();
        };

        const onPointerDown = (e) => {
          if (e.button !== 0) return;
          box.setPointerCapture(e.pointerId);
          refreshBoxRect();
          dragging = true;
          idle = 0;
          box.classList.add('used');
          last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
          vel.set(0, 0);
          pend.set(0, 0);
        };

        const onPointerMove = (e) => {
          const r = cachedRect;
          if (!r || r.width <= 0 || r.height <= 0) return;
          hovering = true;
          if (e.pointerType === 'mouse') {
            hover.set((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
          }
          if (!dragging || !last) return;
          const dx = ((e.clientX - last.x) / r.width) * SET.dragSpeed;
          const dy = ((e.clientY - last.y) / r.width) * SET.dragSpeed;
          const dt = Math.max((e.timeStamp - last.t) / 1000, 1 / 120);
          pend.x += dx;
          pend.y += dy;
          vel.lerp(new THREE.Vector2(dx / dt, dy / dt), 0.35).clampLength(0, 9);
          last = { x: e.clientX, y: e.clientY, t: e.timeStamp };
        };

        const release = (e) => {
          if (!dragging) return;
          dragging = false;
          if (last && e.timeStamp - last.t > 90) vel.set(0, 0);
        };

        const onPointerLeave = () => {
          hovering = false;
          hover.set(0, 0);
        };
        const onKeyDown = (e) => {
          const k = {
            ArrowLeft: [-0.35, 0],
            ArrowRight: [0.35, 0],
            ArrowUp: [0, -0.35],
            ArrowDown: [0, 0.35],
          }[e.key];
          if (k) {
            e.preventDefault();
            pend.x += k[0];
            pend.y += k[1];
            idle = 0;
            box.classList.add('used');
          }
        };

        box.addEventListener('pointerenter', onPointerEnter);
        box.addEventListener('pointerdown', onPointerDown);
        box.addEventListener('pointermove', onPointerMove);
        box.addEventListener('pointerup', release);
        box.addEventListener('pointercancel', release);
        box.addEventListener('lostpointercapture', release);
        box.addEventListener('pointerleave', onPointerLeave);
        box.addEventListener('keydown', onKeyDown);

        const upTarget = new THREE.Vector3(0, 1, 0.34).normalize();
        const up = new THREE.Vector3();
        const fix = new THREE.Quaternion();
        function update(dt) {
          const k = 1 - Math.exp(-dt * SET.smoothness);
          const sx = pend.x * k;
          const sy = pend.y * k;
          pend.x -= sx;
          pend.y -= sy;
          rotate(sx, sy);
          if (!dragging) {
            idle += dt;
            rotate(vel.x * dt, vel.y * dt);
            vel.multiplyScalar(Math.exp(-dt * SET.friction));
            const w = THREE.MathUtils.smoothstep(idle, 1.2, 3.5);
            if (w > 0) {
              up.set(0, 1, 0).applyQuaternion(spinner.quaternion);
              fix.setFromUnitVectors(up, upTarget);
              spinner.quaternion.premultiply(tq.identity().slerp(fix, 1 - Math.exp(-dt * 0.9 * w)));
              rotate(SET.idleSpin * w * dt, 0);
            }
          }
          const h = 1 - Math.exp(-dt * 4);
          const on = dragging ? 0 : SET.hoverTilt;
          tilt.rotation.y += (hover.x * on - tilt.rotation.y) * h;
          tilt.rotation.x += (hover.y * on - tilt.rotation.x) * h;
        }

        const ro = new ResizeObserver(() => {
          const w = box.clientWidth;
          const h = box.clientHeight;
          if (!w || !h) return;
          refreshBoxRect();
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.position.set(0, 0, 2.2 / (Math.tan(THREE.MathUtils.degToRad(14)) * Math.min(1, w / h)));
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);
        });
        ro.observe(box);

        let prev = 0;
        let lastRender = 0;
        const tick = (now) => {
          const isIdle = !dragging && !hovering && pend.lengthSq() < 0.0001 && vel.lengthSq() < 0.0004;
          if (isIdle && lastRender && now - lastRender < 32) {
            return;
          }
          lastRender = now;
          const dt = Math.min((now - prev) / 1000 || 0.016, 0.05);
          prev = now;
          update(dt);
          scene.updateMatrixWorld();
          twinkle(now / 1000);
          renderer.render(scene, camera);
          box.classList.add('ready');
        };

        let inViewport = true;
        const syncLoopState = () => {
          const shouldAnimate = inViewport && !document.hidden;
          renderer.setAnimationLoop(shouldAnimate ? tick : null);
        };

        const io = new IntersectionObserver(([entry]) => {
          inViewport = Boolean(entry.isIntersecting);
          syncLoopState();
        });
        io.observe(box);
        document.addEventListener('visibilitychange', syncLoopState);

        cleanup = () => {
          io.disconnect();
          ro.disconnect();
          document.removeEventListener('visibilitychange', syncLoopState);
          renderer.setAnimationLoop(null);
          box.removeEventListener('pointerenter', onPointerEnter);
          box.removeEventListener('pointerdown', onPointerDown);
          box.removeEventListener('pointermove', onPointerMove);
          box.removeEventListener('pointerup', release);
          box.removeEventListener('pointercancel', release);
          box.removeEventListener('lostpointercapture', release);
          box.removeEventListener('pointerleave', onPointerLeave);
          box.removeEventListener('keydown', onKeyDown);
          if (scene.environment) scene.environment.dispose();
          scene.traverse((obj) => {
            if (obj.geometry) obj.geometry.dispose();
            const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
            mats.forEach((m) => {
              if (m.map) m.map.dispose();
              if (m.emissiveMap) m.emissiveMap.dispose();
              m.dispose();
            });
          });
          renderer.domElement.remove();
          renderer.dispose();
        };
      })
      .catch(() => {
        // Ignore non-WebGL / SSR load failure gracefully
      });
    };

    if (typeof IntersectionObserver !== 'undefined') {
      bootObserver = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            bootObserver?.disconnect();
            bootObserver = null;
            startThreeScene();
          }
        },
        { rootMargin: '320px 0px' }
      );
      bootObserver.observe(box);
    } else {
      startThreeScene();
    }

    return () => {
      disposed = true;
      if (bootObserver) bootObserver.disconnect();
      if (cleanup) cleanup();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      className="sen-sc-ring"
      tabIndex={0}
      role="img"
      aria-label="Senchola 3D ring. Drag or use arrow keys to rotate."
    >
      <div className="sen-sc-hint">Drag to rotate</div>
    </div>
  );
}
