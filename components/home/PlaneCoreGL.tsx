"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/** fallbacks, only used if the tokens cannot be read (they always can) */
const RAMP = ["#8870ff", "#a95cff", "#d34deb", "#e43cbb", "#e52f75"];

const CORE_R = 0.92;
const ORBIT_R = 2.92;
/** the plane orbit is tipped so the front marker sits below the core, not on it */
const ORBIT_TILT = -0.32;
/** the enclosing shell — everything else lives inside this */
const FABRIC_R = 3.25;

type Plane = { label: string; ramp: number };

/**
 * The trust fabric, as a WebGL scene.
 *
 * One core, four planes orbiting it, and a great deal of traffic moving around
 * the whole thing. Scrolling the section turns the world so the plane being
 * read is the one facing you — the object never changes, only your angle on it,
 * which is the argument the section is making.
 *
 * The composition is deliberately *full*. An earlier pass had a small object
 * adrift in the middle of a large canvas, which reads as a diagram rather than
 * as a place: the camera now sits close enough that the enclosing shell reaches
 * the edges of the frame, and there is enough motion at every radius that no
 * part of it is ever still.
 *
 * Colours are read from the CSS custom properties at mount rather than
 * duplicated here, so the ramp has exactly one definition (app/globals.css) and
 * the scene cannot drift from the rest of the site.
 *
 * Labels are DOM, not textures. Text in a canvas is a bitmap that goes soft the
 * moment it is scaled, and it is invisible to a screen reader; these are real
 * spans, positioned each frame by projecting the marker's world position to the
 * screen. That also means they take the site's type and tokens for free.
 *
 * Everything is unlit — `MeshBasicMaterial`, additive points. A PBR setup needs
 * a light rig tuned by eye, and this scene is emissive by nature: it is signal
 * on a dark stage, not an object in a room.
 */
export default function PlaneCoreGL({
  active,
  planes,
  className = "",
}: {
  active: number;
  planes: readonly Plane[];
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<(HTMLSpanElement | null)[]>([]);
  // the loop reads this rather than closing over the prop, so a change of plane
  // never means tearing down a WebGL context and rebuilding it
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---- palette, straight from the design tokens ----
    const css = getComputedStyle(document.documentElement);
    const ramp = RAMP.map((fallback, i) => {
      const token = css.getPropertyValue(`--brand-${i + 1}`).trim();
      return new THREE.Color(token || fallback);
    });

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);
    Object.assign(renderer.domElement.style, {
      width: "100%",
      height: "100%",
      display: "block",
    });

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 8.2);

    /** everything that turns with the carousel */
    const world = new THREE.Group();
    scene.add(world);

    const disposables: { dispose(): void }[] = [];
    const track = <T extends { dispose(): void }>(x: T) => {
      disposables.push(x);
      return x;
    };

    // ---- a soft round sprite, so points are dots and not squares ----
    const dotCanvas = document.createElement("canvas");
    dotCanvas.width = dotCanvas.height = 64;
    const dctx = dotCanvas.getContext("2d")!;
    const grad = dctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.4, "rgba(255,255,255,0.6)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    dctx.fillStyle = grad;
    dctx.fillRect(0, 0, 64, 64);
    const dot = track(new THREE.CanvasTexture(dotCanvas));

    const additive = (color: THREE.Color, size: number, opacity: number) =>
      track(
        new THREE.PointsMaterial({
          size,
          map: dot,
          color,
          transparent: true,
          opacity,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      );

    /** points spread evenly over a spherical shell, squashed on Y */
    const shellPoints = (count: number, rMin: number, rMax: number, flatten = 1) => {
      const pos = new Float32Array(count * 3);
      const col = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const r = rMin + Math.random() * (rMax - rMin);
        const theta = Math.random() * Math.PI * 2;
        // acos of a uniform sample spreads points evenly over the sphere
        // rather than bunching them at the poles
        const phi = Math.acos(2 * Math.random() - 1);
        pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        pos[i * 3 + 1] = r * Math.cos(phi) * flatten;
        pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
        const c = ramp[Math.floor(Math.random() * ramp.length)];
        col[i * 3] = c.r;
        col[i * 3 + 1] = c.g;
        col[i * 3 + 2] = c.b;
      }
      const geo = track(new THREE.BufferGeometry());
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      return geo;
    };

    // ---- the enclosing fabric ----
    // A geodesic shell around everything. It is what turns a floating object
    // into an interior: at this camera distance its silhouette reaches the
    // corners of the frame.
    const fabric = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(FABRIC_R, 2)),
      track(
        new THREE.MeshBasicMaterial({
          color: ramp[1],
          wireframe: true,
          transparent: true,
          opacity: 0.09,
          depthWrite: false,
        }),
      ),
    );
    world.add(fabric);

    // ---- the core ----
    const core = new THREE.Group();
    world.add(core);

    const coreBall = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(CORE_R * 0.6, 4)),
      track(new THREE.MeshBasicMaterial({ color: ramp[2] })),
    );
    core.add(coreBall);

    const coreShell = new THREE.Mesh(
      track(new THREE.IcosahedronGeometry(CORE_R, 1)),
      track(
        new THREE.MeshBasicMaterial({
          color: ramp[0],
          wireframe: true,
          transparent: true,
          opacity: 0.7,
        }),
      ),
    );
    core.add(coreShell);

    const coreHalo = new THREE.Sprite(
      track(
        new THREE.SpriteMaterial({
          map: dot,
          color: ramp[2],
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      ),
    );
    coreHalo.scale.setScalar(5.5);
    core.add(coreHalo);

    // the dial: 72 ticks on a ring around the core, turning steadily
    const tickCount = 72;
    const tickPos = new Float32Array(tickCount * 3);
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      tickPos[i * 3] = Math.cos(a) * 1.32;
      tickPos[i * 3 + 1] = 0;
      tickPos[i * 3 + 2] = Math.sin(a) * 1.32;
    }
    const tickGeo = track(new THREE.BufferGeometry());
    tickGeo.setAttribute("position", new THREE.BufferAttribute(tickPos, 3));
    const ticks = new THREE.Points(tickGeo, additive(ramp[3], 0.055, 0.9));
    ticks.rotation.x = 1.1;
    core.add(ticks);

    // ---- orbit shells ----
    // Three inclinations rather than three concentric circles, so they read as
    // a sphere of orbits instead of a flat target.
    const rings: THREE.Mesh[] = [];
    (
      [
        { r: 1.85, rot: [0, 0, 0], c: 0 },
        { r: 2.35, rot: [Math.PI / 2.2, 0, 0.5], c: 2 },
        { r: 2.95, rot: [0.35, Math.PI / 2.5, 0], c: 4 },
      ] as const
    ).forEach((spec) => {
      const ring = new THREE.Mesh(
        track(new THREE.TorusGeometry(spec.r, 0.005, 6, 220)),
        track(
          new THREE.MeshBasicMaterial({
            color: ramp[spec.c],
            transparent: true,
            opacity: 0.45,
          }),
        ),
      );
      ring.rotation.set(spec.rot[0], spec.rot[1], spec.rot[2]);
      world.add(ring);
      rings.push(ring);
    });

    // ---- streaks ----
    // Partial rings at scattered inclinations, each turning on its own axis at
    // its own rate. These are what keep every radius of the scene alive rather
    // than only the middle of it.
    const streaks: { mesh: THREE.Mesh; axis: THREE.Vector3; rate: number }[] = [];
    for (let i = 0; i < 7; i++) {
      const r = 1.5 + Math.random() * 1.8;
      const mesh = new THREE.Mesh(
        track(new THREE.TorusGeometry(r, 0.011, 6, 110, 0.5 + Math.random() * 1.1)),
        track(
          new THREE.MeshBasicMaterial({
            color: ramp[i % ramp.length],
            transparent: true,
            opacity: 0.55,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      );
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      world.add(mesh);
      streaks.push({
        mesh,
        axis: new THREE.Vector3(Math.random(), Math.random(), Math.random()).normalize(),
        rate: 0.25 + Math.random() * 0.6,
      });
    }

    // ---- the traffic field ----
    const fields: THREE.Points[] = [
      new THREE.Points(shellPoints(460, 1.6, 3.2, 0.75), additive(ramp[1], 0.055, 0.85)),
      new THREE.Points(shellPoints(340, 2.6, 4.3, 0.5), additive(ramp[4], 0.075, 0.6)),
      new THREE.Points(shellPoints(200, 0.9, 2.0, 1), additive(ramp[2], 0.04, 0.9)),
    ];
    fields.forEach((f) => world.add(f));

    // ---- the four planes ----
    const orbit = new THREE.Group();
    orbit.rotation.x = ORBIT_TILT;
    world.add(orbit);

    const markers: THREE.Object3D[] = [];
    const haloes: THREE.Sprite[] = [];
    const swarms: THREE.Points[] = [];
    const collars: THREE.Mesh[] = [];
    const packets: {
      mesh: THREE.Mesh;
      curve: THREE.QuadraticBezierCurve3;
      material: THREE.MeshBasicMaterial;
      phase: number;
    }[] = [];

    planes.forEach((plane, i) => {
      const angle = (i / planes.length) * Math.PI * 2;
      const colour = ramp[plane.ramp % ramp.length];

      const node = new THREE.Group();
      node.position.set(Math.sin(angle) * ORBIT_R, 0, Math.cos(angle) * ORBIT_R);
      orbit.add(node);

      const marker = new THREE.Mesh(
        track(new THREE.IcosahedronGeometry(0.2, 2)),
        track(new THREE.MeshBasicMaterial({ color: colour })),
      );
      node.add(marker);
      markers.push(marker);

      const collar = new THREE.Mesh(
        track(new THREE.TorusGeometry(0.38, 0.009, 6, 80)),
        track(
          new THREE.MeshBasicMaterial({
            color: colour,
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      );
      node.add(collar);
      collars.push(collar);

      const halo = new THREE.Sprite(
        track(
          new THREE.SpriteMaterial({
            map: dot,
            color: colour,
            transparent: true,
            opacity: 0.85,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          }),
        ),
      );
      halo.scale.setScalar(1.7);
      node.add(halo);
      haloes.push(halo);

      // a swarm around each plane, revolving with its own group
      const n = 44;
      const sp = new Float32Array(n * 3);
      for (let k = 0; k < n; k++) {
        const r = 0.4 + Math.random() * 0.42;
        const t = Math.random() * Math.PI * 2;
        const p = Math.acos(2 * Math.random() - 1);
        sp[k * 3] = r * Math.sin(p) * Math.cos(t);
        sp[k * 3 + 1] = r * Math.cos(p);
        sp[k * 3 + 2] = r * Math.sin(p) * Math.sin(t);
      }
      const sgeo = track(new THREE.BufferGeometry());
      sgeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
      const swarm = new THREE.Points(sgeo, additive(colour, 0.05, 0.95));
      node.add(swarm);
      swarms.push(swarm);

      // ---- the link ----
      // An arc rather than a straight line: a chord through the middle of the
      // scene reads as a wire, a bowed one reads as a path around an object.
      const end = node.position.clone();
      const mid = end.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 0.95, 0));
      const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, end);
      const tube = new THREE.Mesh(
        track(new THREE.TubeGeometry(curve, 60, 0.009, 6, false)),
        track(new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.4 })),
      );
      orbit.add(tube);

      // Every link carries traffic, not only the live one — the fabric is
      // always working. The live plane's packet simply runs brighter and faster.
      const material = track(
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }),
      );
      const packet = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 10, 10)), material);
      orbit.add(packet);
      packets.push({ mesh: packet, curve, material, phase: i / planes.length });
    });

    // ---- pointer parallax ----
    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    // ---- only run while it is on screen ----
    let onScreen = true;
    const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting), {
      rootMargin: "120px",
    });
    io.observe(host);

    // ---- the loop ----
    const step = 360 / planes.length;
    const v = new THREE.Vector3();
    let raf = 0;
    const clock = new THREE.Clock();

    const placeLabels = () => {
      const { clientWidth: w, clientHeight: h } = host;
      markers.forEach((marker, i) => {
        const el = labelsRef.current[i];
        if (!el) return;
        marker.getWorldPosition(v);
        const depth = v.z;
        v.project(camera);
        const x = (v.x * 0.5 + 0.5) * w;
        const y = (-v.y * 0.5 + 0.5) * h;
        // lifted clear of its own marker so the plate never covers the node
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) translateY(-30px)`;
        // a marker behind the core should read as behind it
        const near = THREE.MathUtils.clamp((depth + ORBIT_R) / (ORBIT_R * 2), 0, 1);
        el.style.opacity = String(0.2 + near * 0.8);
        el.style.zIndex = String(Math.round(near * 10));
      });
    };

    const render = () => {
      const t = clock.getElapsedTime();
      const live = activeRef.current;

      // turn the world so the live plane faces the viewer
      const targetY = -THREE.MathUtils.degToRad(live * step);
      world.rotation.y += (targetY - world.rotation.y) * 0.05;

      // pointer parallax, damped
      world.rotation.x += (pointer.y * 0.14 - world.rotation.x) * 0.05;
      camera.position.x += (pointer.x * 0.55 - camera.position.x) * 0.05;
      camera.lookAt(0, 0, 0);

      fabric.rotation.y = t * 0.03;
      fabric.rotation.x = t * 0.017;

      coreShell.rotation.y = t * 0.24;
      coreShell.rotation.x = t * 0.15;
      const pulse = 1 + Math.sin(t * 1.5) * 0.07;
      coreBall.scale.setScalar(pulse);
      coreHalo.scale.setScalar(5.5 * pulse);
      ticks.rotation.y = t * 0.5;

      rings[0].rotation.z = t * 0.09;
      rings[1].rotation.z = -t * 0.13;
      rings[2].rotation.y = Math.PI / 2.5 + t * 0.07;

      streaks.forEach((s) => s.mesh.rotateOnAxis(s.axis, s.rate * 0.016));

      fields[0].rotation.y = t * 0.05;
      fields[1].rotation.y = -t * 0.033;
      fields[1].rotation.x = t * 0.02;
      fields[2].rotation.y = t * 0.11;
      fields[2].rotation.z = -t * 0.07;

      swarms.forEach((swarm, i) => {
        swarm.rotation.y = t * (0.55 + i * 0.14);
        swarm.rotation.x = t * 0.33;
      });

      collars.forEach((collar, i) => {
        collar.rotation.y = t * (i === live ? 1.6 : 0.5);
        collar.rotation.x = t * 0.4;
      });

      packets.forEach((packet, i) => {
        const isLive = i === live;
        const speed = isLive ? 0.5 : 0.16;
        packet.mesh.position.copy(packet.curve.getPoint((packet.phase + t * speed) % 1));
        packet.material.opacity += ((isLive ? 1 : 0.35) - packet.material.opacity) * 0.08;
        const want = isLive ? 1.4 : 0.7;
        packet.mesh.scale.setScalar(packet.mesh.scale.x + (want - packet.mesh.scale.x) * 0.08);
      });

      markers.forEach((marker, i) => {
        const want = i === live ? 1.55 : 0.8;
        marker.scale.setScalar(marker.scale.x + (want - marker.scale.x) * 0.08);
      });
      haloes.forEach((halo, i) => {
        const want = i === live ? 2.6 : 1.2;
        halo.scale.setScalar(halo.scale.x + (want - halo.scale.x) * 0.08);
      });

      renderer.render(scene, camera);
      placeLabels();
    };

    if (reduced) {
      // one frame, correctly composed, and then nothing moves
      world.rotation.y = -THREE.MathUtils.degToRad(active * step);
      render();
    } else {
      const loop = () => {
        raf = requestAnimationFrame(loop);
        if (onScreen) render();
      };
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      io.disconnect();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Built once. Plane changes reach the loop through `activeRef`, because
    // rebuilding a WebGL context on every scroll step is not a thing to do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planes]);

  return (
    <div className={`relative ${className}`}>
      <div ref={hostRef} className="absolute inset-0" />

      {/* Labels ride on top of the canvas, positioned from the projected marker
          positions each frame. Real text: crisp at any scale, and readable. */}
      <div className="pointer-events-none absolute inset-0">
        {planes.map((plane, i) => (
          <span
            key={plane.label}
            ref={(el) => {
              labelsRef.current[i] = el;
            }}
            className="absolute left-0 top-0 whitespace-nowrap rounded-lg border border-white/12 bg-[#0a0612]/70 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/85 backdrop-blur-sm will-change-transform"
          >
            {plane.label}
          </span>
        ))}
      </div>
    </div>
  );
}
