import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface SeekSpatialCore3DProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
  scrollVelocityRef?: React.MutableRefObject<number>;
  effectivenessRate: number;
  isEffective: boolean;
  reducedMotion: boolean;
}

const _targetRot = new THREE.Vector2();

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ??
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function hasWebGLSupport(): boolean {
  try {
    const c = document.createElement('canvas');
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Architectural 3D centerpiece representing the SEEK Evaluation Prism & Orbital Network.
 * Uses pure procedural geometry, RoomEnvironment IBL, software-WebGL pacing, and zero 404s.
 */
export const SeekSpatialCore3D: React.FC<SeekSpatialCore3DProps> = ({
  pointerRef,
  scrollProgressRef,
  scrollVelocityRef,
  effectivenessRate,
  isEffective,
  reducedMotion,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [webglUnavailable, setWebglUnavailable] = useState(false);
  const metricsRef = useRef({ effectivenessRate, isEffective });

  useEffect(() => {
    metricsRef.current = { effectivenessRate, isEffective };
  }, [effectivenessRate, isEffective]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!hasWebGLSupport()) {
      setWebglUnavailable(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = false;
    renderer.setClearColor(0x000000, 0);

    const canvasEl = renderer.domElement;
    canvasEl.style.width = '100%';
    canvasEl.style.height = '100%';
    canvasEl.style.display = 'block';
    canvasEl.setAttribute('aria-hidden', 'true');
    container.appendChild(canvasEl);

    const scene = new THREE.Scene();

    // Procedural Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRenderTarget.texture;
    pmremGenerator.dispose();

    const width = Math.max(240, container.clientWidth || 360);
    const height = Math.max(240, container.clientHeight || 360);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.25, 6.2);
    renderer.setSize(width, height, false);

    // Three-point warm/cool studio lighting
    const hemiLight = new THREE.HemisphereLight(0xeef5fb, 0xd6e7f5, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff9f0, 1.85);
    keyLight.position.set(4.5, 5.5, 5.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa7c7e7, 1.35);
    rimLight.position.set(-4.5, -2.5, -3.5);
    scene.add(rimLight);

    // Composite 3D SEEK Evaluation Architecture Group (9 distinct parts)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const disposables: { dispose: () => void }[] = [envRenderTarget];

    // 1. Primary Architectural Navy Frame Ring
    const outerRingGeo = new THREE.TorusGeometry(1.75, 0.032, 16, 96);
    const navyMetalMat = new THREE.MeshPhysicalMaterial({
      color: 0x142d4e,
      metalness: 0.78,
      roughness: 0.24,
      clearcoat: 0.6,
      clearcoatRoughness: 0.18,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, navyMetalMat);
    outerRing.rotation.x = Math.PI * 0.14;
    outerRing.rotation.y = -Math.PI * 0.12;
    rootGroup.add(outerRing);
    disposables.push(outerRingGeo, navyMetalMat);

    // 2. Secondary Evaluation Threshold Ring (85% Standard Ring)
    const thresholdRingGeo = new THREE.TorusGeometry(1.36, 0.024, 14, 84);
    const skyBlueMat = new THREE.MeshPhysicalMaterial({
      color: 0xa7c7e7,
      metalness: 0.42,
      roughness: 0.32,
      clearcoat: 0.4,
    });
    const thresholdRing = new THREE.Mesh(thresholdRingGeo, skyBlueMat);
    thresholdRing.rotation.x = -Math.PI * 0.28;
    thresholdRing.rotation.z = Math.PI * 0.18;
    rootGroup.add(thresholdRing);
    disposables.push(thresholdRingGeo, skyBlueMat);

    // 3. Inner Equatorial Precision Ring
    const innerRingGeo = new THREE.TorusGeometry(1.04, 0.015, 12, 72);
    const mutedNavyMat = new THREE.MeshStandardMaterial({
      color: 0x365c7d,
      metalness: 0.65,
      roughness: 0.38,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, mutedNavyMat);
    innerRing.rotation.x = Math.PI * 0.42;
    rootGroup.add(innerRing);
    disposables.push(innerRingGeo, mutedNavyMat);

    // 4. Central Optical Evaluation Prism (Glass Core)
    const prismGeo = new THREE.OctahedronGeometry(0.74, 0);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xeef5fb,
      metalness: 0.04,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: isSoftwareGl ? 0.52 : 0.94,
      ior: 1.48,
      thickness: 1.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      attenuationColor: new THREE.Color(0xa7c7e7),
      attenuationDistance: 1.8,
    });
    const centralPrism = new THREE.Mesh(prismGeo, glassMat);
    centralPrism.scale.set(0.92, 1.24, 0.92);
    rootGroup.add(centralPrism);
    disposables.push(prismGeo, glassMat);

    // 5. Wireframe Lattice around Central Prism for Analytical Precision
    const prismEdgesGeo = new THREE.EdgesGeometry(prismGeo);
    const edgeLineMat = new THREE.LineBasicMaterial({
      color: 0x1f4268,
      transparent: true,
      opacity: 0.42,
    });
    const prismEdges = new THREE.LineSegments(prismEdgesGeo, edgeLineMat);
    prismEdges.scale.copy(centralPrism.scale).multiplyScalar(1.03);
    rootGroup.add(prismEdges);
    disposables.push(prismEdgesGeo, edgeLineMat);

    // 6-8. Three Dimensional KPI Pillar Bars Inside/Flanking the Core
    const pillarGroup = new THREE.Group();
    const pillarConfigs = [
      { x: -0.34, h: 0.56, color: 0xd6e7f5, rough: 0.45, metal: 0.15 },
      { x: 0, h: 0.84, color: 0x1f4268, rough: 0.22, metal: 0.68 },
      { x: 0.34, h: 0.72, color: 0xa7c7e7, rough: 0.3, metal: 0.35 },
    ];
    const pillarMeshes: THREE.Mesh[] = [];
    pillarConfigs.forEach((cfg) => {
      const barGeo = new THREE.BoxGeometry(0.16, cfg.h, 0.16);
      const barMat = new THREE.MeshStandardMaterial({
        color: cfg.color,
        roughness: cfg.rough,
        metalness: cfg.metal,
      });
      const mesh = new THREE.Mesh(barGeo, barMat);
      mesh.position.set(cfg.x, -0.1 + cfg.h * 0.15, 0.08);
      pillarGroup.add(mesh);
      pillarMeshes.push(mesh);
      disposables.push(barGeo, barMat);
    });
    rootGroup.add(pillarGroup);

    // 9. Instanced Orbital Stakeholder / Channel Nodes (28 nodes)
    const nodeCount = 28;
    const nodeGeo = new THREE.SphereGeometry(0.044, 12, 12);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.3,
    });
    const nodesInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodesInstanced.frustumCulled = false;

    const dummy = new THREE.Object3D();
    const colorA = new THREE.Color(0x142d4e);
    const colorB = new THREE.Color(0xa7c7e7);
    const colorC = new THREE.Color(0xd6e7f5);
    const nodeParams = Array.from({ length: nodeCount }, (_, idx) => {
      const orbitRing = idx % 3;
      const radius = orbitRing === 0 ? 1.75 : orbitRing === 1 ? 1.36 : 1.98;
      const angle = (idx / nodeCount) * Math.PI * 2;
      const tilt = orbitRing === 0 ? 0.35 : orbitRing === 1 ? -0.52 : 0.18;
      const speed = (orbitRing === 0 ? 0.12 : orbitRing === 1 ? -0.16 : 0.09);
      const scale = 0.8 + (idx % 4) * 0.16;

      nodesInstanced.setColorAt(
        idx,
        idx % 5 === 0 ? colorA : idx % 2 === 0 ? colorB : colorC
      );

      return { radius, angle, tilt, speed, scale, phase: idx * 0.45 };
    });
    if (nodesInstanced.instanceColor) {
      nodesInstanced.instanceColor.needsUpdate = true;
    }
    rootGroup.add(nodesInstanced);
    disposables.push(nodeGeo, nodeMat);

    // Pre-warm shaders once on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    canvasEl.addEventListener('webglcontextlost', handleContextLost);
    canvasEl.addEventListener('webglcontextrestored', handleContextRestored);

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(220, container.clientWidth);
      const h = Math.max(220, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(handleResize)
        : null;
    resizeObserver?.observe(container);
    window.addEventListener('resize', handleResize);

    let frameId = 0;
    let isDisposed = false;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isDisposed) return;
          const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const updateScene = (dt: number) => {
      elapsed += dt;
      const scrollP = scrollProgressRef.current;
      const rawVel = scrollVelocityRef?.current ?? 0;
      const clampedVel = Math.max(-2.5, Math.min(2.5, rawVel * 0.04));

      // Responsive pointer parallax + gentle scroll tilt + inertial velocity response
      const px = reducedMotion ? 0 : pointerRef.current.x;
      const py = reducedMotion ? 0 : pointerRef.current.y;

      _targetRot.set(
        py * 0.42 - scrollP * 0.28 + clampedVel * 0.08,
        px * 0.62 + (reducedMotion ? 0.35 : elapsed * 0.16) + scrollP * 0.72 + clampedVel * 0.14
      );

      rootGroup.rotation.x = THREE.MathUtils.damp(
        rootGroup.rotation.x,
        _targetRot.x,
        5.5,
        dt
      );
      rootGroup.rotation.y = THREE.MathUtils.damp(
        rootGroup.rotation.y,
        _targetRot.y,
        5.5,
        dt
      );
      rootGroup.position.x = THREE.MathUtils.damp(
        rootGroup.position.x,
        px * 0.32,
        5.0,
        dt
      );
      rootGroup.position.y = THREE.MathUtils.damp(
        rootGroup.position.y,
        (reducedMotion ? 0 : Math.sin(elapsed * 0.9) * 0.08 - py * 0.22) + scrollP * 0.42,
        4.8,
        dt
      );

      // Gentle counter-rotation on orbital rings
      if (!reducedMotion) {
        outerRing.rotation.z = elapsed * 0.08 + clampedVel * 0.06;
        thresholdRing.rotation.y = -elapsed * 0.11 - clampedVel * 0.08;
        innerRing.rotation.z = elapsed * 0.14;
        centralPrism.rotation.y = -elapsed * 0.18;
        prismEdges.rotation.y = centralPrism.rotation.y;
      }

      // Scale middle evaluation pillar softly to reflect real effectiveness rate
      const rateScale = Math.max(
        0.55,
        Math.min(1.25, metricsRef.current.effectivenessRate / 95)
      );
      if (pillarMeshes[1]) {
        pillarMeshes[1].scale.y = THREE.MathUtils.damp(
          pillarMeshes[1].scale.y,
          rateScale,
          3.5,
          dt
        );
      }

      // Update instanced orbital nodes without GC
      for (let i = 0; i < nodeCount; i++) {
        const p = nodeParams[i];
        const theta = p.angle + (reducedMotion ? 0 : elapsed * p.speed);
        const x = Math.cos(theta) * p.radius;
        const z = Math.sin(theta) * p.radius;
        const y =
          Math.sin(theta * 1.4 + p.phase) * p.tilt +
          (reducedMotion ? 0 : Math.cos(elapsed * 0.8 + p.phase) * 0.05);

        dummy.position.set(x, y, z);
        dummy.scale.setScalar(p.scale);
        dummy.updateMatrix();
        nodesInstanced.setMatrixAt(i, dummy.matrix);
      }
      nodesInstanced.instanceMatrix.needsUpdate = true;
    };

    if (reducedMotion) {
      updateScene(0.016);
      renderer.render(scene, camera);
    } else {
      const tick = (now: number) => {
        if (isDisposed) return;
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
        lastTime = now;
        updateScene(dt);
        renderer.render(scene, camera);
        if (isSoftwareGl) {
          afterDraw(() => {
            if (!isDisposed) frameId = requestAnimationFrame(tick);
          });
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      isDisposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      canvasEl.removeEventListener('webglcontextlost', handleContextLost);
      canvasEl.removeEventListener('webglcontextrestored', handleContextRestored);

      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (canvasEl.parentElement === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [reducedMotion]);

  if (webglUnavailable || contextLost) {
    return (
      <div
        aria-hidden="true"
        className="flex h-full w-full items-center justify-center"
      >
        <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-[#A7C7E7] bg-[#EEF5FB]/85">
          <div className="h-40 w-40 rounded-full border border-dashed border-[#365C7D]/45" />
          <div className="absolute flex h-24 w-24 rotate-45 items-center justify-center rounded-lg border border-[#142D4E]/35 bg-[#FFFFFF]/90 shadow-sm">
            <span className="-rotate-45 text-lg font-bold tracking-[0.08em] text-[#142D4E]">
              SEEK
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="h-full w-full select-none"
    />
  );
};
