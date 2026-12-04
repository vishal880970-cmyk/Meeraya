import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Download,
  Layers,
  RotateCw,
  ShoppingBag,
  Sun,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  FABRIC_FINISHES,
  MODEL_3D_CATALOG,
  getFabricById,
  type Model3DId,
} from '../data/catalog';
import type { ThemeConfig } from '../data/themes';
import {
  applyExplodeToCoutureGroup,
  applyFabricToCoutureGroup,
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

type CameraPresetId = 'hero' | 'front' | 'detail' | 'overhead';
type LightingModeId = 'atelier' | 'spotlight' | 'candlelight';

const LIGHTING_MODES: Record<
  LightingModeId,
  {
    label: string;
    exposure: number;
    keyMul: number;
    hemiMul: number;
    rimMul: number;
    keyTint: number | null;
    rimTint: number | null;
  }
> = {
  atelier: {
    label: 'Daylight',
    exposure: 1.06,
    keyMul: 1.0,
    hemiMul: 1.0,
    rimMul: 1.0,
    keyTint: null,
    rimTint: null,
  },
  spotlight: {
    label: 'Runway',
    exposure: 1.1,
    keyMul: 1.45,
    hemiMul: 0.55,
    rimMul: 1.55,
    keyTint: null,
    rimTint: null,
  },
  candlelight: {
    label: 'Candlelight',
    exposure: 1.15,
    keyMul: 1.25,
    hemiMul: 0.72,
    rimMul: 1.7,
    keyTint: 0xffb968,
    rimTint: 0xffd27d,
  },
};

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  hero: { label: '3/4 Atelier', pos: [1.85, 1.55, 2.55], target: [0, 0.95, 0] },
  front: { label: 'Front', pos: [0, 1.25, 2.95], target: [0, 0.95, 0] },
  detail: { label: 'Zari Craft', pos: [0.85, 1.45, 1.45], target: [0, 1.22, 0] },
  overhead: { label: 'Ghera Top', pos: [0.15, 3.05, 1.2], target: [0, 0.75, 0] },
};

const _targetCamPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _zoomDir = new THREE.Vector3();

interface Atelier3DCanvasProps {
  theme: ThemeConfig;
  modelId: Model3DId;
  fabricId: string;
  onSelectModel?: (id: Model3DId) => void;
  onSelectFabric?: (id: string) => void;
  onShopModel?: (id: Model3DId) => void;
  compact?: boolean;
  showModelSwitcher?: boolean;
  embedded?: boolean;
  paused?: boolean;
}

export default function Atelier3DCanvas({
  theme,
  modelId,
  fabricId,
  onSelectModel,
  onSelectFabric,
  onShopModel,
  compact = false,
  showModelSwitcher = true,
  embedded = true,
  paused = false,
}: Atelier3DCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [explode, setExplode] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('hero');
  const [lightingMode, setLightingMode] = useState<LightingModeId>('atelier');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [contextLost, setContextLost] = useState(false);

  const explodeTargetRef = useRef(0);
  const explodeCurrentRef = useRef({ value: 0 });
  const autoSpinRef = useRef(true);
  const isVisibleRef = useRef(true);
  const pausedRef = useRef(paused);
  const camTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(1.85, 1.55, 2.55),
    target: new THREE.Vector3(0, 0.95, 0),
  });

  const sceneRefs = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    keyLight: THREE.DirectionalLight;
    hemiLight: THREE.HemisphereLight;
    rimLight: THREE.DirectionalLight;
    pedestalMesh: THREE.Mesh;
    pedestalRim: THREE.Mesh;
    floor: THREE.Mesh;
    haveli: {
      group: THREE.Group;
      stoneMat: THREE.MeshStandardMaterial;
      brassMat: THREE.MeshStandardMaterial;
    } | null;
    motes: {
      points: THREE.Points;
      material: THREE.PointsMaterial;
      basePositions: Float32Array;
    } | null;
    bundle: CoutureModelBundle | null;
    maxAnisotropy: number;
    isSoftwareGl: boolean;
    requestRender: () => void;
    resumeLoop: () => void;
  } | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused) sceneRefs.current?.resumeLoop();
  }, [paused]);

  useEffect(() => {
    explodeTargetRef.current = explode;
    sceneRefs.current?.requestRender();
  }, [explode]);

  useEffect(() => {
    autoSpinRef.current = autoSpin;
    if (sceneRefs.current) {
      sceneRefs.current.controls.autoRotate =
        autoSpin && !sceneRefs.current.isSoftwareGl;
      sceneRefs.current.requestRender();
    }
  }, [autoSpin]);

  useEffect(() => {
    if (compact) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key.toLowerCase() === 'h' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [compact]);

  useEffect(() => {
    const mountEl = mountRef.current;
    const containerEl = containerRef.current;
    if (!mountEl || !containerEl) return;

    const isSoftwareGl = detectSoftwareGl();
    const { renderer, envTexture } = initStudioRenderer(mountEl, isSoftwareGl);
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Prevent embedded canvas from trapping mobile touch scrolling
    if (embedded) {
      renderer.domElement.style.touchAction = 'pan-y';
    }

    const scene = new THREE.Scene();
    scene.environment = envTexture;
    scene.background = new THREE.Color(theme.studio3D.sceneBg);
    scene.fog = new THREE.FogExp2(theme.studio3D.fogColor, 0.062);

    const width = mountEl.clientWidth || 640;
    const height = mountEl.clientHeight || 520;
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 45);
    camera.position.set(1.85, 1.55, 2.55);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.95, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    // CRITICAL: Disable wheel zoom on embedded canvases so page scrolling NEVER gets stuck!
    controls.enableZoom = !embedded;
    controls.minDistance = 1.35;
    controls.maxDistance = 4.6;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.51;
    controls.autoRotate = autoSpinRef.current && !isSoftwareGl;
    controls.autoRotateSpeed = 1.15;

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
    keyLight.position.set(3.2, 4.8, 3.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 14;
    keyLight.shadow.camera.left = -2.2;
    keyLight.shadow.camera.right = 2.2;
    keyLight.shadow.camera.top = 2.6;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(
      theme.studio3D.rimLightColor,
      theme.studio3D.rimLightIntensity,
    );
    rimLight.position.set(-2.8, 2.9, -2.6);
    scene.add(rimLight);

    const pedestalMat = new THREE.MeshStandardMaterial({
      color: theme.studio3D.pedestalColor,
      roughness: 0.72,
      metalness: 0.05,
    });
    const pedestalMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.15, 0.16, 40),
      pedestalMat,
    );
    pedestalMesh.position.y = -0.08;
    pedestalMesh.receiveShadow = true;
    scene.add(pedestalMesh);

    const pedestalRimMat = new THREE.MeshStandardMaterial({
      color: theme.studio3D.pedestalRimColor,
      roughness: 0.25,
      metalness: 0.85,
    });
    const pedestalRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.06, 0.014, 10, 48),
      pedestalRimMat,
    );
    pedestalRim.rotation.x = Math.PI / 2;
    pedestalRim.position.y = 0.002;
    scene.add(pedestalRim);

    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.1, 2.1),
      new THREE.MeshBasicMaterial({
        map: getContactShadowTexture(),
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      }),
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0.012;
    scene.add(shadowPlane);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(14, 40),
      new THREE.MeshStandardMaterial({
        color: theme.studio3D.sceneBg,
        roughness: 0.92,
        metalness: 0.02,
      }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.162;
    floor.receiveShadow = true;
    scene.add(floor);

    const haveli = !compact
      ? buildHaveliBackdrop(
          theme.studio3D.pedestalColor,
          theme.studio3D.pedestalRimColor,
        )
      : null;
    if (haveli) {
      scene.add(haveli.group);
    }

    const motes = !compact
      ? createGoldenMotes(theme.studio3D.pedestalRimColor)
      : null;
    if (motes) {
      scene.add(motes.points);
    }

    const initialFabric = getFabricById(fabricId);
    const initialBundle = buildCoutureModel(
      modelId,
      initialFabric,
      maxAnisotropy,
      isSoftwareGl,
    );
    scene.add(initialBundle.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let renderBusy = false;
    let renderDirty = false;
    let loopRunning = false;
    const continuousMode = !isSoftwareGl;

    const handleControlStart = () => {
      camTransitionRef.current.active = false;
    };
    controls.addEventListener('start', handleControlStart);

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
        const now = performance.now();
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const bundle = sceneRefs.current?.bundle;
        let needsMore = false;
        if (bundle) {
          needsMore = applyExplodeToCoutureGroup(
            bundle.group,
            explodeTargetRef.current,
            explodeCurrentRef.current,
            dt,
          );
        }
        if (camTransitionRef.current.active) {
          camera.position.lerp(camTransitionRef.current.pos, 0.2);
          controls.target.lerp(camTransitionRef.current.target, 0.2);
          if (camera.position.distanceTo(camTransitionRef.current.pos) < 0.015) {
            camera.position.copy(camTransitionRef.current.pos);
            controls.target.copy(camTransitionRef.current.target);
            camTransitionRef.current.active = false;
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

      const bundle = sceneRefs.current?.bundle;
      if (bundle) {
        applyExplodeToCoutureGroup(
          bundle.group,
          explodeTargetRef.current,
          explodeCurrentRef.current,
          dt,
        );
        if (bundle.animatedParts.wheel) {
          bundle.animatedParts.wheel.rotation.z -= dt * 1.15;
        }
        if (bundle.animatedParts.earrings) {
          const sway = Math.sin(now * 0.002) * 0.045;
          bundle.animatedParts.earrings.forEach((e, idx) => {
            e.rotation.z = sway * (idx === 0 ? 1 : -1);
          });
        }
        if (bundle.animatedParts.dupatta) {
          bundle.animatedParts.dupatta.rotation.z = Math.sin(now * 0.0014) * 0.025;
          bundle.animatedParts.dupatta.rotation.x = Math.cos(now * 0.0011) * 0.016;
        }
        if (bundle.animatedParts.tassels) {
          bundle.animatedParts.tassels.forEach((t, idx) => {
            t.rotation.z = Math.sin(now * 0.0022 + idx * 0.9) * 0.065;
          });
        }
      }

      const activeMotes = sceneRefs.current?.motes;
      if (activeMotes) {
        const posAttr = activeMotes.points.geometry.getAttribute(
          'position',
        ) as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        const base = activeMotes.basePositions;
        const timeSec = now * 0.00055;
        for (let i = 0; i < arr.length; i += 3) {
          const phase = i * 0.17;
          arr[i] = base[i] + Math.sin(timeSec + phase) * 0.09;
          arr[i + 1] = ((base[i + 1] + timeSec * 0.22 + phase * 0.05) % 2.6) + 0.08;
          arr[i + 2] = base[i + 2] + Math.cos(timeSec * 0.8 + phase) * 0.09;
        }
        posAttr.needsUpdate = true;
      }

      if (camTransitionRef.current.active) {
        _targetCamPos.copy(camTransitionRef.current.pos);
        _targetLook.copy(camTransitionRef.current.target);
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, 7, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, 7, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, 7, dt);

        if (camera.position.distanceTo(_targetCamPos) < 0.015) {
          camTransitionRef.current.active = false;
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

    const handleControlChange = () => {
      if (!continuousMode) requestRender();
    };
    controls.addEventListener('change', handleControlChange);

    sceneRefs.current = {
      renderer,
      scene,
      camera,
      controls,
      keyLight,
      hemiLight,
      rimLight,
      pedestalMesh,
      pedestalRim,
      floor,
      haveli,
      motes,
      bundle: initialBundle,
      maxAnisotropy,
      isSoftwareGl,
      requestRender,
      resumeLoop,
    };

    // Pause when scrolled off-screen to keep page scrolling buttery smooth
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

    if (continuousMode) {
      resumeLoop();
    } else {
      requestRender();
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 100);
        const h = Math.max(entry.contentRect.height, 100);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        requestRender();
      }
    });
    resizeObserver.observe(mountEl);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      resumeLoop();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObject3DTree(scene);
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === mountEl) {
        mountEl.removeChild(renderer.domElement);
      }
      sceneRefs.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [embedded]);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    if (refs.bundle) {
      refs.scene.remove(refs.bundle.group);
      disposeObject3DTree(refs.bundle.group);
    }
    const fabric = getFabricById(fabricId);
    const nextBundle = buildCoutureModel(
      modelId,
      fabric,
      refs.maxAnisotropy,
      refs.isSoftwareGl,
    );
    refs.scene.add(nextBundle.group);
    refs.bundle = nextBundle;
    explodeCurrentRef.current.value = explodeTargetRef.current;
    applyExplodeToCoutureGroup(
      nextBundle.group,
      explodeTargetRef.current,
      explodeCurrentRef.current,
      0.016,
    );
    refs.requestRender();
  }, [modelId, fabricId]);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs?.bundle) return;
    applyFabricToCoutureGroup(
      refs.bundle.group,
      getFabricById(fabricId),
      refs.maxAnisotropy,
    );
    refs.requestRender();
  }, [fabricId]);

  useEffect(() => {
    const refs = sceneRefs.current;
    if (!refs) return;
    const s = theme.studio3D;
    const mode = LIGHTING_MODES[lightingMode];

    (refs.scene.background as THREE.Color).setHex(s.sceneBg);
    if (refs.scene.fog instanceof THREE.FogExp2) {
      refs.scene.fog.color.setHex(s.fogColor);
    }

    refs.renderer.toneMappingExposure = mode.exposure;
    refs.keyLight.color.setHex(mode.keyTint ?? s.keyLightColor);
    refs.keyLight.intensity = s.keyLightIntensity * mode.keyMul;
    refs.hemiLight.color.setHex(s.hemiSkyColor);
    refs.hemiLight.groundColor.setHex(s.hemiGroundColor);
    refs.hemiLight.intensity = s.hemiIntensity * mode.hemiMul;
    refs.rimLight.color.setHex(mode.rimTint ?? s.rimLightColor);
    refs.rimLight.intensity = s.rimLightIntensity * mode.rimMul;

    (refs.pedestalMesh.material as THREE.MeshStandardMaterial).color.setHex(
      s.pedestalColor,
    );
    (refs.pedestalRim.material as THREE.MeshStandardMaterial).color.setHex(
      s.pedestalRimColor,
    );
    (refs.floor.material as THREE.MeshStandardMaterial).color.setHex(s.sceneBg);

    if (refs.haveli) {
      refs.haveli.stoneMat.color.setHex(s.pedestalColor);
      refs.haveli.brassMat.color.setHex(s.pedestalRimColor);
    }
    if (refs.motes) {
      refs.motes.material.color.setHex(s.pedestalRimColor);
    }
    refs.requestRender();
  }, [theme, lightingMode]);

  const handleCameraPreset = (presetId: CameraPresetId) => {
    setActivePreset(presetId);
    const preset = CAMERA_PRESETS[presetId];
    camTransitionRef.current.pos.set(...preset.pos);
    camTransitionRef.current.target.set(...preset.target);
    camTransitionRef.current.active = true;
    sceneRefs.current?.requestRender();
  };

  const handleZoomStep = (delta: number) => {
    const refs = sceneRefs.current;
    if (!refs) return;
    _zoomDir.copy(refs.camera.position).sub(refs.controls.target);
    const dist = _zoomDir.length();
    const nextDist = THREE.MathUtils.clamp(dist + delta, 1.35, 4.6);
    _zoomDir.normalize().multiplyScalar(nextDist);
    camTransitionRef.current.pos.copy(refs.controls.target).add(_zoomDir);
    camTransitionRef.current.target.copy(refs.controls.target);
    camTransitionRef.current.active = true;
    refs.requestRender();
  };

  const activeIdx = MODEL_3D_CATALOG.findIndex((m) => m.id === modelId);
  const activeModelSpec =
    MODEL_3D_CATALOG[activeIdx >= 0 ? activeIdx : 0];

  const cycleModel = (dir: number) => {
    if (!onSelectModel) return;
    const nextIdx =
      (activeIdx + dir + MODEL_3D_CATALOG.length) % MODEL_3D_CATALOG.length;
    onSelectModel(MODEL_3D_CATALOG[nextIdx].id);
  };

  const handleCaptureSnapshot = () => {
    const refs = sceneRefs.current;
    if (!refs) return;
    refs.renderer.render(refs.scene, refs.camera);
    const dataUrl = refs.renderer.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `meeraya-${modelId}-${fabricId}.png`;
    link.click();
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[460px] rounded-xl overflow-hidden border"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: 'var(--bg-surface)',
      }}
    >
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        aria-label={`Interactive 3D viewport of ${activeModelSpec.name}`}
      />

      {contextLost && (
        <div
          className="absolute inset-0 flex items-center justify-center p-6 text-center"
          style={{ backgroundColor: 'var(--bg-surface)' }}
        >
          <div>
            <p className="font-display text-2xl font-semibold">
              Restoring 3D Atelier View
            </p>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Your graphics context is reinitializing smoothly.
            </p>
          </div>
        </div>
      )}

      {/* Top-left editorial specimen caption + quick Prev/Next arrows */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-start justify-between gap-3 pointer-events-none">
        <div
          className="pointer-events-auto px-3.5 py-2.5 rounded-lg border max-w-[360px]"
          style={{
            backgroundColor: 'var(--bg-dock)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <p className="font-display text-xl font-semibold leading-tight">
            {activeModelSpec.name}
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {activeModelSpec.partCountLabel} · {activeModelSpec.craftTechnique}
          </p>
          {onShopModel &&
            modelId !== 'charkha_loom' &&
            modelId !== 'lehenga_bridal' && (
              <button
                type="button"
                onClick={() => onShopModel(modelId)}
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4 cursor-pointer"
                style={{ color: 'var(--accent)' }}
              >
                <ShoppingBag className="w-3 h-3" />
                Shop Matching Piece
              </button>
            )}
          {modelId === 'lehenga_bridal' && (
            <p className="mt-1.5 text-[11px] font-medium" style={{ color: 'var(--accent)' }}>
              Atelier Bridal Exclusive · Made to Measure
            </p>
          )}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCaptureSnapshot}
            aria-label="Save 3D studio snapshot"
            title="Save Snapshot PNG"
            className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--bg-dock)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <Download className="w-4 h-4" />
          </button>

          {showModelSwitcher && onSelectModel && (
            <>
              <button
                type="button"
                onClick={() => cycleModel(-1)}
                aria-label="Previous 3D model"
                className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-dock)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => cycleModel(1)}
                aria-label="Next 3D model"
                className="w-9 h-9 rounded-lg border flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--bg-dock)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className="absolute left-1/2 bottom-3 z-20 transition-transform duration-200"
        style={{
          width: compact ? 'min(540px, 94%)' : 'min(790px, 95%)',
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        <div className="flex justify-center mb-1.5">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium border shadow-sm cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--bg-dock)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="w-3.5 h-3.5" />
                Show 3D Controls
              </>
            ) : (
              <>
                <ChevronDown className="w-3.5 h-3.5" />
                Hide Controls
              </>
            )}
          </button>
        </div>

        <div
          className="rounded-xl border p-3 shadow-lg space-y-2.5"
          style={{
            backgroundColor: 'var(--bg-dock)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {showModelSwitcher && onSelectModel && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {MODEL_3D_CATALOG.map((item) => {
                const active = item.id === modelId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectModel(item.id)}
                    className="px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border"
                    style={{
                      backgroundColor: active ? 'var(--accent)' : 'var(--bg-surface)',
                      color: active ? 'var(--accent-fg)' : 'var(--text-primary)',
                      borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                    }}
                  >
                    {item.name}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
            <label className="flex items-center gap-2 text-xs font-medium">
              <Layers className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
              <span className="whitespace-nowrap">Explode</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={explode}
                onChange={(e) => setExplode(parseFloat(e.target.value))}
                className="w-20 accent-amber-700 cursor-pointer"
                aria-label="Explode garment layers"
              />
              <span className="font-mono-tabular text-[11px] w-8 text-right">
                {Math.round(explode * 100)}%
              </span>
            </label>

            {onSelectFabric && (
              <div className="flex items-center gap-1.5" role="group" aria-label="Fabric finishes">
                {FABRIC_FINISHES.map((fab) => {
                  const active = fab.id === fabricId;
                  return (
                    <button
                      key={fab.id}
                      type="button"
                      onClick={() => onSelectFabric(fab.id)}
                      title={`${fab.name} — ${fab.weave}`}
                      aria-label={`Select ${fab.name} fabric`}
                      className="w-6 h-6 rounded-full border-2 transition-transform cursor-pointer shrink-0"
                      style={{
                        backgroundColor: fab.primaryColor,
                        borderColor: active ? 'var(--accent)' : 'var(--border-subtle)',
                        transform: active ? 'scale(1.14)' : 'scale(1)',
                        boxShadow: active ? `0 0 0 2px var(--bg-elevated)` : 'none',
                      }}
                    />
                  );
                })}
              </div>
            )}

          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
              <div className="flex items-center gap-1" role="group" aria-label="Studio lighting mood">
                <Sun className="w-3.5 h-3.5 mr-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
                {(Object.keys(LIGHTING_MODES) as LightingModeId[]).map((modeKey) => {
                  const active = lightingMode === modeKey;
                  return (
                    <button
                      key={modeKey}
                      type="button"
                      onClick={() => setLightingMode(modeKey)}
                      className="px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'transparent',
                        color: active ? 'var(--accent-fg)' : 'var(--text-secondary)',
                      }}
                    >
                      {LIGHTING_MODES[modeKey].label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 mr-0.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
                {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((presetKey) => {
                  const active = activePreset === presetKey;
                  return (
                    <button
                      key={presetKey}
                      type="button"
                      onClick={() => handleCameraPreset(presetKey)}
                      className="px-2 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--text-primary)' : 'transparent',
                        color: active ? 'var(--bg-canvas)' : 'var(--text-secondary)',
                      }}
                    >
                      {CAMERA_PRESETS[presetKey].label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => handleZoomStep(-0.55)}
                  aria-label="Zoom in 3D model"
                  title="Zoom in"
                  className="p-1.5 rounded border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <ZoomIn className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoomStep(0.55)}
                  aria-label="Zoom out 3D model"
                  title="Zoom out"
                  className="p-1.5 rounded border cursor-pointer"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <ZoomOut className="w-3 h-3" />
                </button>

                <button
                  type="button"
                  onClick={() => setAutoSpin((s) => !s)}
                  aria-label="Toggle 360 auto-rotation"
                  className="ml-0.5 inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium border cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: autoSpin ? 'var(--accent)' : 'var(--bg-surface)',
                    color: autoSpin ? 'var(--accent-fg)' : 'var(--text-primary)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <RotateCw className="w-3 h-3" />
                  Spin
                </button>
              </div>
            </div>
        </div>
      </div>
    </div>
  );
}
