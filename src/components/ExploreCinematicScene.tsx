import { useEffect, useRef } from "react";
import * as THREE from "three";

function ribbon(points: THREE.Vector3[], color: number, radius: number, opacity: number) {
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.72);
  const geometry = new THREE.TubeGeometry(curve, 128, radius, 18, false);
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.18,
    metalness: 0.08,
    transmission: 0.34,
    thickness: 1.5,
    ior: 1.34,
    clearcoat: 0.82,
    clearcoatRoughness: 0.11,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  return new THREE.Mesh(geometry, material);
}

function sphere(radius: number, color: number, opacity: number) {
  const geometry = new THREE.SphereGeometry(radius, 28, 20);
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.1,
    metalness: 0.04,
    transmission: 0.78,
    thickness: 0.9,
    ior: 1.46,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  return new THREE.Mesh(geometry, material);
}

function makeParticles(compact: boolean) {
  const count = compact ? 24 : 58;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 4 - 1;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0xf1a084, size: compact ? 0.035 : 0.045, transparent: true, opacity: 0.48, depthWrite: false });
  return new THREE.Points(geometry, material);
}

export default function ExploreCinematicScene() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    host.appendChild(canvas);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      canvas.remove();
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const compact = window.innerWidth < 720;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.15 : 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 0, 14);
    scene.add(new THREE.HemisphereLight(0xfff7ee, 0x6c3a2d, 2));
    const key = new THREE.DirectionalLight(0xfff4e6, 3.2);
    key.position.set(-5, 6, 8);
    scene.add(key);
    const coral = new THREE.PointLight(0xf16b4e, 5, 16, 2);
    coral.position.set(5, 1, 5);
    scene.add(coral);
    const peach = new THREE.PointLight(0xf8c1a9, 4, 14, 2);
    peach.position.set(-5, -2, 3);
    scene.add(peach);

    const world = new THREE.Group();
    world.position.set(0.7, 0, -1.4);
    scene.add(world);
    const ribbonOne = ribbon([
      new THREE.Vector3(-8, 2.8, -1.4),
      new THREE.Vector3(-5.3, 3.4, 0.1),
      new THREE.Vector3(-2.2, 1.6, 0.7),
      new THREE.Vector3(0.4, 2.8, 0.1),
      new THREE.Vector3(3.7, 1.6, -0.4),
      new THREE.Vector3(7.4, 2.3, -1),
    ], 0xf16b4e, compact ? 0.11 : 0.17, 0.28);
    world.add(ribbonOne);
    const ribbonTwo = ribbon([
      new THREE.Vector3(-7.2, -2.5, -0.9),
      new THREE.Vector3(-4.4, -1.3, 0.3),
      new THREE.Vector3(-1.5, -2.2, 0.8),
      new THREE.Vector3(1.4, -0.8, 0.2),
      new THREE.Vector3(4.1, -1.7, -0.7),
      new THREE.Vector3(7.3, -0.8, -1.1),
    ], 0xf5b49d, compact ? 0.08 : 0.13, 0.26);
    world.add(ribbonTwo);

    const objects = new THREE.Group();
    world.add(objects);
    const sphereOne = sphere(compact ? 0.23 : 0.37, 0xffd8c7, 0.56);
    sphereOne.position.set(-4.8, 1.55, 1.1);
    objects.add(sphereOne);
    const sphereTwo = sphere(compact ? 0.18 : 0.28, 0xf16b4e, 0.5);
    sphereTwo.position.set(4.6, 1.2, 0.5);
    objects.add(sphereTwo);
    if (!compact) {
      const sphereThree = sphere(0.18, 0xffeee4, 0.52);
      sphereThree.position.set(5.2, -1.9, 0.2);
      objects.add(sphereThree);
    }
    const particles = makeParticles(compact);
    world.add(particles);

    const target = new THREE.Vector2();
    const pointer = new THREE.Vector2();
    const scrollTarget = { value: 0 };
    const scrollCurrent = { value: 0 };
    let visible = true;
    let disposed = false;
    let elapsed = 0;
    let last = performance.now();
    let frame = 0;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      camera.aspect = Math.max(1, rect.width) / Math.max(1, rect.height);
      camera.updateProjectionMatrix();
      renderer.setSize(Math.max(1, rect.width), Math.max(1, rect.height), false);
    };
    const move = (event: PointerEvent) => {
      if (coarsePointer || reducedMotion) return;
      const rect = host.getBoundingClientRect();
      target.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1));
    };
    const scroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      scrollTarget.value = Math.min(1, Math.max(0, window.scrollY / max));
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.01 });
    resize();
    observer.observe(host);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", scroll, { passive: true });
    host.addEventListener("pointermove", move, { passive: true });

    const render = (now: number) => {
      if (disposed) return;
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible) {
        elapsed += delta;
        pointer.lerp(target, 1 - Math.pow(0.001, delta));
        scrollCurrent.value += (scrollTarget.value - scrollCurrent.value) * Math.min(1, delta * 2.2);
        world.rotation.y = pointer.x * 0.045 + scrollCurrent.value * 0.04;
        world.rotation.x = pointer.y * 0.022;
        world.position.y = -scrollCurrent.value * 0.65;
        objects.position.x = pointer.x * 0.2;
        objects.position.y = pointer.y * 0.12;
        if (!reducedMotion) {
          ribbonOne.rotation.z = Math.sin(elapsed * 0.22) * 0.035;
          ribbonTwo.rotation.z = Math.cos(elapsed * 0.19) * 0.04;
          sphereOne.position.y = 1.55 + Math.sin(elapsed * 0.48) * 0.11;
          sphereTwo.position.y = 1.2 + Math.cos(elapsed * 0.62) * 0.1;
          particles.rotation.y = elapsed * 0.018;
          coral.position.x = 5 + Math.sin(elapsed * 0.24) * 0.55;
        }
        renderer.render(scene, camera);
      }
      if (!reducedMotion || visible) frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    if (reducedMotion) renderer.render(scene, camera);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", scroll);
      host.removeEventListener("pointermove", move);
      scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
      canvas.remove();
    };
  }, []);

  return <div ref={hostRef} className="explore-3d-scene" aria-hidden="true" />;
}
