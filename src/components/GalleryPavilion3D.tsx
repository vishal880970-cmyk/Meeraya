import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ArrowRight, Eye, ShoppingBag, ZoomIn, ZoomOut } from 'lucide-react';
import {
  PRODUCTS,
  formatInr,
  getFabricById,
  type Model3DId,
  type Product,
} from '../data/catalog';
import type { ThemeConfig } from '../data/themes';
import {
  buildCoutureModel,
  buildHaveliBackdrop,
  createGoldenMotes,
  type CoutureModelBundle,
} from '../three/coutureModels';
import { getContactShadowTexture } from '../three/proceduralTextures';
import {
  detectSoftwareGl,
  disposeObject3DTree,
  initStudioRenderer,
  scheduleAfterSoftwareDraw,
} from '../three/studioEngine';

interface PavilionSlot {
  id: string;
  modelId: Model3DId;
  fabricId: string;
  productId: string;
  x: number;
  z: number;
  title: string;
}

const PAVILION_SLOTS: PavilionSlot[] = [
  {
    id: 'slot-kurti',
    modelId: 'short_kurti',
    fabricId: 'indigo_block',
    productId: 'noor-short-kurti',
    x: -4.45,
    z: 0.65,
    title: 'Bagru Kurti',
  },
  {
    id: 'slot-kurta-set',
    modelId: 'kurta_set',
    fabricId: 'chanderi_ivory',
    productId: 'aanya-kurta-set',
    x: -2.65,
    z: -0.05,
    title: '3-Piece Set',
  },
  {
    id: 'slot-anarkali',
    modelId: 'anarkali',
    fabricId: 'jaipur_terracotta',
    productId: 'jashn-gota-anarkali',
    x: -0.9,
    z: -0.46,
    title: '16-Kali Anarkali',
  },
  {
    id: 'slot-lehenga',
    modelId: 'lehenga_bridal',
    fabricId: 'jaipur_terracotta',
    productId: 'rajwada-bridal-lehenga',
    x: 0.9,
    z: -0.46,
    title: 'Bridal Lehenga',
  },
  {
    id: 'slot-saree',
    modelId: 'saree',
    fabricId: 'banarasi_emerald',
    productId: 'kashi-katan-saree',
    x: 2.65,
    z: -0.05,
    title: 'Banarasi Saree',
  },
  {
    id: 'slot-bridal',
    modelId: 'jhumka_bridal',
    fabricId: 'jashn_obsidian',
    productId: 'nazakat-chandbali-suite',
    x: 4.45,
    z: 0.65,
    title: 'Kundan Suite',
  },
];

const _zoomVec = new THREE.Vector3();

interface GalleryPavilion3DProps {
  theme: ThemeConfig;
  paused?: boolean;
  onInspectProduct: (product: Product) => void;
  onAddToBag: (product: Product) => void;
}

export default function GalleryPavilion3D({
  theme,
  paused = false,
  onInspectProduct,
  onAddToBag,
}: GalleryPavilion3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(2);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const selectedIdxRef = useRef(2);
  const hoveredIdxRef = useRef<number | null>(null);
  const isVisibleRef = useRef(false);
  const pausedRef = useRef(paused);

  const camFocusRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(0, 2.25, 6.6),
    target: new THREE.Vector3(0, 1.0, -0.1),
  });

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    rimLight: THREE.DirectionalLight;
    plinths: THREE.Mesh[];
    rims: THREE.Mesh[];
    floor: THREE.Mesh;
    runwayRing: THREE.Mesh;
    haveli: {
      group: THREE.Group;
      stoneMat: THREE.MeshStandardMaterial;
      brassMat: THREE.MeshStandardMaterial;
    };
    motes: {
      points: THREE.Points;
      material: THREE.PointsMaterial;
      basePositions: Float32Array;
    };
    requestRender: () => void;
    resumeLoop: () => void;
  } | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) sceneRefs.current?.resumeLoop();
  }, [paused]);

  useEffect(() => {
    selectedIdxRef.current = selectedIndex;
    sceneRefs.current?.requestRender();
  }, [selectedIndex]);

  useEffect(() => {
    hoveredIdxRef.current = hoveredIndex;
    sceneRefs.current?.requestRender();
  }, [hoveredIndex]);

  useEffect(() => {
    const mountEl = mountRef.current;
    const containerEl = containerRef.current;
    if (!mountEl || !containerEl) return;

    const isSoftwareGl = detectSoftwareGl();
    const { renderer, envTexture } = initStudioRenderer(mountEl, isSoftwareGl);
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    renderer.domElement.style.touchAction = 'pan-y';

    const scene = new THREE.Scene();
    scene.environment = envTexture;
    scene.background = new THREE.Color(theme.studio3D.sceneBg);
    scene.fog = new THREE.FogExp2(theme.studio3D.fogColor, 0.042);

    const w = mountEl.clientWidth || 1000;
    const h = mountEl.clientHeight || 460;
    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 65);
    camera.position.set(0, 2.35, 7.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.0, -0.1);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    // CRITICAL: Keep enableZoom false so wheel scroll ALWAYS scrolls the webpage cleanly!
    controls.enableZoom = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 12;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.49;

    const hemiLight = new THREE.HemisphereLight(
      theme.studio3D.hemiSkyColor,
      theme.studio3D.hemiGroundColor,
      theme.studio3D.hemiIntensity,
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(
      theme.studio3D.keyLightColor,
      theme.studio3D.keyLightIntensity,
    );
    keyLight.position.set(4, 7, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.left = -6.5;
    keyLight.shadow.camera.right = 6.5;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      theme.studio3D.rimLightColor,
      theme.studio3D.rimLightIntensity,
    );
    rimLight.position.set(-4, 4, -5);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(22, 48),
      new THREE.MeshStandardMaterial({
        color: theme.studio3D.sceneBg,
        roughness: 0.88,
        metalness: 0.03,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.18;
    floor.receiveShadow = true;
    scene.add(floor);

    const runwayRing = new THREE.Mesh(
      new THREE.RingGeometry(4.15, 4.24, 72),
      new THREE.MeshStandardMaterial({
        color: theme.studio3D.pedestalRimColor,
        roughness: 0.3,
        metalness: 0.85,
      }),
    );
    runwayRing.rotation.x = -Math.PI / 2;
    runwayRing.position.set(0, -0.174, 3.6);
    scene.add(runwayRing);

    const haveli = buildHaveliBackdrop(
      theme.studio3D.pedestalColor,
      theme.studio3D.pedestalRimColor,
    );
    haveli.group.scale.setScalar(1.48);
    haveli.group.position.set(0, 0, -1.65);
    scene.add(haveli.group);

    const motes = createGoldenMotes(theme.studio3D.pedestalRimColor);
    motes.points.scale.set(2.4, 1.15, 1.35);
    scene.add(motes.points);

    const plinths: THREE.Mesh[] = [];
    const rims: THREE.Mesh[] = [];
    const modelHolders: THREE.Group[] = [];
    const bundles: CoutureModelBundle[] = [];
    const raycastProxies: THREE.Mesh[] = [];
    const shadowTex = getContactShadowTexture();

    PAVILION_SLOTS.forEach((slot, idx) => {
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(0.76, 0.84, 0.18, 28),
        new THREE.MeshStandardMaterial({
          color: theme.studio3D.pedestalColor,
          roughness: 0.72,
          metalness: 0.06,
        }),
      );
      plinth.position.set(slot.x, -0.09, slot.z);
      plinth.receiveShadow = true;
      scene.add(plinth);
      plinths.push(plinth);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.77, 0.015, 8, 36),
        new THREE.MeshStandardMaterial({
          color: theme.studio3D.pedestalRimColor,
          roughness: 0.25,
          metalness: 0.85,
        }),
      );
      rim.rotation.x = Math.PI / 2;
      rim.position.set(slot.x, 0.002, slot.z);
      scene.add(rim);
      rims.push(rim);

      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5),
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.42,
          depthWrite: false,
        }),
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(slot.x, 0.01, slot.z);
      scene.add(shadow);

      const bundle = buildCoutureModel(
        slot.modelId,
        getFabricById(slot.fabricId),
        maxAnisotropy,
        isSoftwareGl,
      );
      bundle.group.position.set(slot.x, 0, slot.z);
      scene.add(bundle.group);
      modelHolders.push(bundle.group);
      bundles.push(bundle);

      const proxy = new THREE.Mesh(
        new THREE.CylinderGeometry(0.78, 0.78, 2.2, 10),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      proxy.position.set(slot.x, 1.05, slot.z);
      proxy.layers.set(1);
      proxy.userData.slotIndex = idx;
      scene.add(proxy);
      raycastProxies.push(proxy);
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let lastRaycastMs = 0;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastRaycastMs < 55) return;
      lastRaycastMs = now;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastProxies, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.slotIndex as number;
        renderer.domElement.style.cursor = 'pointer';
        setHoveredIndex(idx);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredIndex(null);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
      camFocusRef.current.active = false;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y,
      );
      if (dist > 6) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastProxies, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.slotIndex as number;
        focusSlotCamera(idx);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;
    let loopRunning = false;
    const continuousMode = !isSoftwareGl;

    const focusSlotCamera = (idx: number) => {
      setSelectedIndex(idx);
      const slot = PAVILION_SLOTS[idx];
      camFocusRef.current.pos.set(slot.x * 0.85, 1.85, slot.z + 3.5);
      camFocusRef.current.target.set(slot.x, 1.0, slot.z);
      camFocusRef.current.active = true;
      requestRender();
    };

    const requestRender = () => {
      if (disposed) return;
      if (continuousMode) {
        resumeLoop();
        return;
      }
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        let needsMore = false;
        if (camFocusRef.current.active) {
          camera.position.lerp(camFocusRef.current.pos, 0.2);
          controls.target.lerp(camFocusRef.current.target, 0.2);
          if (camera.position.distanceTo(camFocusRef.current.pos) < 0.02) {
            camFocusRef.current.active = false;
          } else {
            needsMore = true;
          }
        }
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) requestRender();
        };
        if (isSoftwareGl) {
          frameId = scheduleAfterSoftwareDraw(renderer, done);
        } else {
          done();
        }
      });
    };

    const tickGpu = () => {
      if (disposed) return;
      if (!isVisibleRef.current || pausedRef.current) {
        loopRunning = false;
        return;
      }

      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      modelHolders.forEach((holder, idx) => {
        const isHighlighted =
          idx === selectedIdxRef.current || idx === hoveredIdxRef.current;
        const targetY = isHighlighted ? 0.14 : 0;
        const targetScale = isHighlighted ? 1.06 : 1.0;
        holder.position.y = THREE.MathUtils.damp(holder.position.y, targetY, 7, dt);
        const s = THREE.MathUtils.damp(holder.scale.x, targetScale, 7, dt);
        holder.scale.setScalar(s);
        holder.rotation.y += dt * (idx === selectedIdxRef.current ? 0.56 : 0.16);

        const b = bundles[idx];
        if (b?.animatedParts.dupatta) {
          b.animatedParts.dupatta.rotation.z = Math.sin(now * 0.0014 + idx) * 0.024;
        }
        if (b?.animatedParts.tassels) {
          b.animatedParts.tassels.forEach((t, tIdx) => {
            t.rotation.z = Math.sin(now * 0.0022 + tIdx * 0.9) * 0.06;
          });
        }
        if (b?.animatedParts.earrings) {
          b.animatedParts.earrings.forEach((e, eIdx) => {
            e.rotation.z = Math.sin(now * 0.002) * 0.045 * (eIdx === 0 ? 1 : -1);
          });
        }
      });

      const posAttr = motes.points.geometry.getAttribute(
        'position',
      ) as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const base = motes.basePositions;
      const timeSec = now * 0.0005;
      for (let i = 0; i < arr.length; i += 3) {
        const phase = i * 0.19;
        arr[i] = base[i] + Math.sin(timeSec + phase) * 0.08;
        arr[i + 1] = ((base[i + 1] + timeSec * 0.2 + phase * 0.04) % 2.6) + 0.08;
        arr[i + 2] = base[i + 2] + Math.cos(timeSec * 0.8 + phase) * 0.08;
      }
      posAttr.needsUpdate = true;

      if (camFocusRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          camFocusRef.current.pos.x,
          6,
          dt,
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          camFocusRef.current.pos.y,
          6,
          dt,
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          camFocusRef.current.pos.z,
          6,
          dt,
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          camFocusRef.current.target.x,
          6,
          dt,
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          camFocusRef.current.target.y,
          6,
          dt,
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          camFocusRef.current.target.z,
          6,
          dt,
        );
        if (camera.position.distanceTo(camFocusRef.current.pos) < 0.02) {
          camFocusRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tickGpu);
    };

    const resumeLoop = () => {
      if (disposed) return;
      if (!continuousMode) {
        requestRender();
        return;
      }
      if (!loopRunning && isVisibleRef.current && !pausedRef.current) {
        loopRunning = true;
        lastTime = performance.now();
        frameId = requestAnimationFrame(tickGpu);
      }
    };

    const onControlsChange = () => {
      if (!continuousMode) requestRender();
    };
    controls.addEventListener('change', onControlsChange);

    sceneRefs.current = {
      scene,
      camera,
      controls,
      keyLight,
      hemiLight,
      rimLight,
      plinths,
      rims,
      floor,
      runwayRing,
      haveli,
      motes,
      requestRender,
      resumeLoop,
    };

    // Render one initial frame immediately, then let IntersectionObserver drive continuous animation
    renderer.render(scene, camera);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          resumeLoop();
        }
      },
      { threshold: 0.04 },
    );
    io.observe(containerEl);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const rw = Math.max(entry.contentRect.width, 100);
        const rh = Math.max(entry.contentRect.height, 100);
        camera.aspect = rw / rh;
        camera.updateProjectionMatrix();
        renderer.setSize(rw, rh);
        if (!continuousMode) requestRender();
        else renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(mountEl);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      disposeObject3DTree(scene);
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const s = theme.studio3D;
    (refs.scene.background as THREE.Color).setHex(s.sceneBg);
    if (refs.scene.fog instanceof THREE.FogExp2) {
      refs.scene.fog.color.setHex(s.fogColor);
    }
    refs.keyLight.color.setHex(s.keyLightColor);
    refs.keyLight.intensity = s.keyLightIntensity;
    refs.hemiLight.color.setHex(s.hemiSkyColor);
    refs.hemiLight.groundColor.setHex(s.hemiGroundColor);
    refs.rimLight.color.setHex(s.rimLightColor);
    (refs.floor.material as THREE.MeshStandardMaterial).color.setHex(s.sceneBg);
    (refs.runwayRing.material as THREE.MeshStandardMaterial).color.setHex(
      s.pedestalRimColor,
    );
    refs.haveli.stoneMat.color.setHex(s.pedestalColor);
    refs.haveli.brassMat.color.setHex(s.pedestalRimColor);
    refs.motes.material.color.setHex(s.pedestalRimColor);
    refs.plinths.forEach((p) => {
      (p.material as THREE.MeshStandardMaterial).color.setHex(s.pedestalColor);
    });
    refs.rims.forEach((r) => {
      (r.material as THREE.MeshStandardMaterial).color.setHex(s.pedestalRimColor);
    });
    refs.requestRender();
  }, [theme]);

  const activeSlot = PAVILION_SLOTS[selectedIndex];
  const activeProduct =
    PRODUCTS.find((p) => p.id === activeSlot.productId) ?? PRODUCTS[0];

  const handleSelectPlinth = (idx: number) => {
    setSelectedIndex(idx);
    const slot = PAVILION_SLOTS[idx];
    camFocusRef.current.pos.set(slot.x * 0.85, 1.85, slot.z + 3.5);
    camFocusRef.current.target.set(slot.x, 1.0, slot.z);
    camFocusRef.current.active = true;
    sceneRefs.current?.requestRender();
  };

  const handleResetOverview = () => {
    camFocusRef.current.pos.set(0, 2.35, 7.6);
    camFocusRef.current.target.set(0, 1.0, -0.1);
    camFocusRef.current.active = true;
    sceneRefs.current?.requestRender();
  };

  const handleZoom = (delta: number) => {
    const refs = sceneRefs.current;
    if (!refs) return;
    _zoomVec.copy(refs.camera.position).sub(refs.controls.target);
    const nextDist = THREE.MathUtils.clamp(_zoomVec.length() + delta, 2.8, 10.5);
    _zoomVec.normalize().multiplyScalar(nextDist);
    camFocusRef.current.pos.copy(refs.controls.target).add(_zoomVec);
    camFocusRef.current.target.copy(refs.controls.target);
    camFocusRef.current.active = true;
    refs.requestRender();
  };

  return (
    <div
      ref={containerRef}
      className="rounded-xl border overflow-hidden"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div className="relative h-[420px] md:h-[490px] w-full">
        <div
          ref={mountRef}
          className="w-full h-full"
          aria-label="Meeraya 3D Runway Pavilion featuring 6 sculpted couture pieces"
        />

        {/* Top-right Zoom buttons (never traps page scroll!) */}
        <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleZoom(-0.9)}
            aria-label="Zoom in pavilion"
            className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-dock)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(0.9)}
            aria-label="Zoom out pavilion"
            className="w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-dock)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Plinth Selector Dock */}
        <div
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5 px-2.5 py-2 rounded-xl border max-w-[94%] overflow-x-auto"
          style={{
            backgroundColor: 'var(--bg-dock)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {PAVILION_SLOTS.map((slot, idx) => {
            const active = idx === selectedIndex;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => handleSelectPlinth(idx)}
                className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'var(--accent-fg)' : 'var(--text-primary)',
                }}
              >
                0{idx + 1}. {slot.title}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleResetOverview}
            className="px-2.5 py-1.5 rounded-md text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer ml-1"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-secondary)',
            }}
          >
            Full Gallery
          </button>
        </div>
      </div>

      {/* Selected Piece Bar */}
      <div
        className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-6 py-4 border-t"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {activeProduct.category} · {activeProduct.craftOrigin} · {activeProduct.fabricNote}
          </p>
          <div className="flex items-baseline gap-3 mt-1">
            <h3 className="font-display text-2xl font-semibold">
              {activeProduct.name}
            </h3>
            <span className="text-base font-semibold tabular-nums" style={{ color: 'var(--accent)' }}>
              {formatInr(activeProduct.priceInr)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onInspectProduct(activeProduct)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
              backgroundColor: 'var(--bg-surface)',
            }}
          >
            <Eye className="w-3.5 h-3.5" />
            Inspect 360° Model
          </button>
          <button
            type="button"
            onClick={() => onAddToBag(activeProduct)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-fg)',
            }}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add to Bag
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
