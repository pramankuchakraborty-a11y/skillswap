import { useEffect, useRef } from "react";
import * as THREE from "three";

type SceneRefs = {
  canvas: HTMLCanvasElement;
  frame: number;
  observer?: IntersectionObserver;
  cleanup: () => void;
};

function createRibbon(points: THREE.Vector3[], color: number, radius: number, opacity: number) {
  const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.68);
  const geometry = new THREE.TubeGeometry(curve, 96, radius, 16, false);
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.2,
    metalness: 0.08,
    transmission: 0.28,
    thickness: 1.2,
    ior: 1.33,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

function createGlassSphere(radius: number, color: number, opacity: number) {
  const geometry = new THREE.SphereGeometry(radius, 32, 24);
  const material = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.12,
    metalness: 0.05,
    transmission: 0.68,
    thickness: 0.8,
    ior: 1.45,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  return new THREE.Mesh(geometry, material);
}

export default function CinematicScene() {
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
    const pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.25 : 1.65);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
    camera.position.set(0, 0.12, 10);

    scene.add(new THREE.HemisphereLight(0xfff7ee, 0x5a3026, 1.9));
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 3.4);
    keyLight.position.set(-4, 5, 7);
    scene.add(keyLight);
    const coralLight = new THREE.PointLight(0xf16b4e, 5.5, 13, 2);
    coralLight.position.set(4, -1, 4);
    scene.add(coralLight);
    const peachLight = new THREE.PointLight(0xf5b49d, 4.5, 11, 2);
    peachLight.position.set(-4, 1.5, 2);
    scene.add(peachLight);

    const environment = new THREE.Group();
    environment.position.set(1.1, 0.1, -1.5);
    environment.rotation.z = -0.06;
    scene.add(environment);

    const ribbonA = createRibbon([
      new THREE.Vector3(4.7, 2.55, -0.8),
      new THREE.Vector3(3.35, 1.6, 0.15),
      new THREE.Vector3(1.95, 0.45, 0.65),
      new THREE.Vector3(2.9, -0.65, 0.05),
      new THREE.Vector3(4.1, -1.75, -0.55),
      new THREE.Vector3(1.8, -2.7, -0.2),
    ], 0xf16b4e, compact ? 0.12 : 0.17, 0.34);
    ribbonA.rotation.y = 0.18;
    environment.add(ribbonA);

    const ribbonB = createRibbon([
      new THREE.Vector3(4.4, 1.4, -1.3),
      new THREE.Vector3(2.5, 1.05, -0.05),
      new THREE.Vector3(1.45, -0.25, 0.45),
      new THREE.Vector3(2.1, -1.35, 0.3),
      new THREE.Vector3(3.35, -2.0, -0.8),
      new THREE.Vector3(0.9, -2.75, -0.4),
    ], 0xf5b49d, compact ? 0.08 : 0.12, 0.29);
    ribbonB.rotation.y = -0.2;
    environment.add(ribbonB);

    const objects = new THREE.Group();
    environment.add(objects);
    const sphereOne = createGlassSphere(compact ? 0.28 : 0.4, 0xffd6c5, 0.58);
    sphereOne.position.set(3.8, 1.9, 1.25);
    objects.add(sphereOne);
    const sphereTwo = createGlassSphere(compact ? 0.18 : 0.27, 0xf16b4e, 0.5);
    sphereTwo.position.set(0.6, 1.9, 0.8);
    objects.add(sphereTwo);
    if (!compact) {
      const sphereThree = createGlassSphere(0.2, 0xffeee3, 0.5);
      sphereThree.position.set(4.35, -1.15, 0.5);
      objects.add(sphereThree);
      const coin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.055, 32),
        new THREE.MeshPhysicalMaterial({ color: 0xe75c40, roughness: 0.22, metalness: 0.34, clearcoat: 0.8 }),
      );
      coin.rotation.set(0.4, 0.2, 0.7);
      coin.position.set(1.8, 2.2, 0.7);
      objects.add(coin);
    }

    const target = new THREE.Vector2();
    const pointer = new THREE.Vector2();
    const scrollTarget = { value: 0 };
    const scrollCurrent = { value: 0 };
    let visible = true;
    let disposed = false;
    let last = performance.now();
    let elapsed = 0;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (coarsePointer || reducedMotion) return;
      const rect = host.getBoundingClientRect();
      target.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -(((event.clientY - rect.top) / rect.height) * 2 - 1));
    };
    const onScroll = () => {
      scrollTarget.value = Math.min(1, Math.max(0, window.scrollY / Math.max(window.innerHeight, 1)));
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.01 });

    resize();
    observer.observe(host);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    host.addEventListener("pointermove", onPointerMove, { passive: true });

    const render = (now: number) => {
      if (disposed) return;
      const delta = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible) {
        elapsed += delta;
        pointer.lerp(target, 1 - Math.pow(0.001, delta));
        scrollCurrent.value += (scrollTarget.value - scrollCurrent.value) * Math.min(1, delta * 2.4);
        environment.rotation.y = pointer.x * 0.055 + scrollCurrent.value * 0.035;
        environment.rotation.x = pointer.y * 0.028;
        environment.position.y = 0.1 - scrollCurrent.value * 0.28;
        objects.position.x = pointer.x * 0.12;
        objects.position.y = pointer.y * 0.08;
        if (!reducedMotion) {
          ribbonA.rotation.x = Math.sin(elapsed * 0.28) * 0.045;
          ribbonB.rotation.x = Math.cos(elapsed * 0.24) * 0.04;
          sphereOne.position.y = 1.9 + Math.sin(elapsed * 0.55) * 0.12;
          sphereTwo.position.y = 1.9 + Math.cos(elapsed * 0.72) * 0.09;
          coralLight.position.x = 4 + Math.sin(elapsed * 0.25) * 0.5;
        }
        renderer.render(scene, camera);
      }
      if (!reducedMotion || visible) frame = requestAnimationFrame(render);
    };
    let frame = requestAnimationFrame(render);
    if (reducedMotion) renderer.render(scene, camera);

    const cleanup = () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      host.removeEventListener("pointermove", onPointerMove);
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
    return cleanup;
  }, []);

  return <div ref={hostRef} className="hero-3d-scene" aria-hidden="true" />;
}
