import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function createParticleTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(252, 213, 53, 0.85)');
    grad.addColorStop(0.65, 'rgba(240, 185, 11, 0.22)');
    grad.addColorStop(1, 'rgba(11, 14, 17, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const Ambient3DBackground: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = Math.max(320, window.innerWidth);
    const height = Math.max(320, window.innerHeight);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0e11);
    scene.fog = new THREE.FogExp2(0x0b0e11, 0.044);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 80);
    camera.position.set(0, 0.4, 11.5);

    let renderer: THREE.WebGLRenderer;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = false;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';

      container.appendChild(renderer.domElement);

      // Mandatory Studio PMREM Environment Reflection
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmremGenerator.dispose();
    } catch {
      return;
    }

    // Warm/Cool Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x8aa8ff, 0x0b0e11, 0.55);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe194, 2.2);
    keyLight.position.set(6, 8, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x0ecb81, 1.15);
    rimLight.position.set(-7, -3, -5);
    scene.add(rimLight);

    // 1. Infinite Scrolling 3D Perspective Hashrate Floor & Ceiling Grids
    const floorGrid = new THREE.GridHelper(64, 32, 0xf0b90b, 0x1e2329);
    floorGrid.position.set(0, -4.4, -8);
    if (Array.isArray(floorGrid.material)) {
      floorGrid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.28;
      });
    } else {
      floorGrid.material.transparent = true;
      floorGrid.material.opacity = 0.28;
    }
    scene.add(floorGrid);

    const ceilingGrid = new THREE.GridHelper(64, 28, 0x0ecb81, 0x181a20);
    ceilingGrid.position.set(0, 5.8, -10);
    if (Array.isArray(ceilingGrid.material)) {
      ceilingGrid.material.forEach((m) => {
        m.transparent = true;
        m.opacity = 0.16;
      });
    } else {
      ceilingGrid.material.transparent = true;
      ceilingGrid.material.opacity = 0.16;
    }
    scene.add(ceilingGrid);

    // 2. Sweeping Architectural 3D Orbital Rings in Deep Backdrop
    const ringMatGold = new THREE.MeshPhysicalMaterial({
      color: 0xf0b90b,
      metalness: 0.94,
      roughness: 0.2,
      emissive: 0x3b2900,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.42,
    });

    const ringMatEmerald = new THREE.MeshStandardMaterial({
      color: 0x0ecb81,
      metalness: 0.7,
      roughness: 0.28,
      emissive: 0x0ecb81,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.28,
    });

    const bigRing1Geo = new THREE.TorusGeometry(6.8, 0.035, 12, 110);
    const bigRing1 = new THREE.Mesh(bigRing1Geo, ringMatGold);
    bigRing1.position.set(0, 0.2, -7.5);
    bigRing1.rotation.set(Math.PI * 0.36, Math.PI * 0.14, 0);
    scene.add(bigRing1);

    const bigRing2Geo = new THREE.TorusGeometry(8.9, 0.028, 12, 120);
    const bigRing2 = new THREE.Mesh(bigRing2Geo, ringMatEmerald);
    bigRing2.position.set(0, -0.2, -9.5);
    bigRing2.rotation.set(-Math.PI * 0.3, -Math.PI * 0.18, 0);
    scene.add(bigRing2);

    const bigRing3Geo = new THREE.TorusGeometry(11.2, 0.022, 10, 120);
    const bigRing3 = new THREE.Mesh(bigRing3Geo, ringMatGold);
    bigRing3.position.set(0, 0.4, -12.0);
    bigRing3.rotation.set(Math.PI * 0.22, Math.PI * 0.32, 0);
    scene.add(bigRing3);

    // 3. Instanced Floating Beveled Binance Gold Hexagons (24 instances)
    const hexShape = new THREE.Shape();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * 0.48;
      const y = Math.sin(a) * 0.48;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    const hexHole = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * 0.33;
      const y = Math.sin(a) * 0.33;
      if (i === 0) hexHole.moveTo(x, y);
      else hexHole.lineTo(x, y);
    }
    hexHole.closePath();
    hexShape.holes.push(hexHole);

    const hexGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    hexGeo.center();

    const hexMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.92,
      roughness: 0.2,
      clearcoat: 0.6,
      transparent: true,
      opacity: 0.72,
    });

    const hexCount = 24;
    const hexInstanced = new THREE.InstancedMesh(hexGeo, hexMat, hexCount);
    hexInstanced.frustumCulled = false;

    const hexSeeds = Array.from({ length: hexCount }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const xSpread = 1.6 + ((i * 37) % 100) / 11; // covers flanks + behind center
      const x = (i % 4 === 0 ? (Math.sin(i * 2.1) * 3.2) : side * xSpread);
      return {
        baseX: x,
        baseY: ((i * 53) % 100) / 11 - 4.4,
        baseZ: -1.5 - (i % 7) * 1.9,
        scale: 0.62 + (i % 5) * 0.16,
        speedY: 0.22 + (i % 4) * 0.08,
        rotSpeedX: (i % 2 === 0 ? 1 : -1) * (0.25 + (i % 3) * 0.12),
        rotSpeedY: 0.3 + (i % 5) * 0.1,
        phase: i * 0.85,
      };
    });

    const goldShades = [0xf0b90b, 0xfcd535, 0xd8a006, 0xf3ba2f];
    for (let i = 0; i < hexCount; i++) {
      _tempColor.setHex(goldShades[i % goldShades.length]);
      hexInstanced.setColorAt(i, _tempColor);
    }
    if (hexInstanced.instanceColor) hexInstanced.instanceColor.needsUpdate = true;
    scene.add(hexInstanced);

    // 4. Instanced Floating Octahedral Blockchain Hash Nodes (54 instances)
    const nodeGeo = new THREE.OctahedronGeometry(0.18, 0);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.72,
      roughness: 0.24,
      emissive: 0x221902,
      emissiveIntensity: 0.45,
      transparent: true,
      opacity: 0.78,
    });

    const nodeCount = 54;
    const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
    nodeInstanced.frustumCulled = false;

    const nodeSeeds = Array.from({ length: nodeCount }, (_, i) => ({
      baseX: Math.sin(i * 1.73) * 10.5,
      baseY: ((i * 29) % 100) / 8.5 - 5.5,
      baseZ: -1.0 - (i % 9) * 1.65,
      scale: 0.55 + (i % 4) * 0.2,
      driftY: 0.32 + (i % 5) * 0.11,
      swayAmp: 0.45 + (i % 3) * 0.22,
      phase: i * 0.61,
    }));

    for (let i = 0; i < nodeCount; i++) {
      _tempColor.setHex(i % 3 === 0 ? 0x0ecb81 : i % 3 === 1 ? 0xf0b90b : 0xfcd535);
      nodeInstanced.setColorAt(i, _tempColor);
    }
    if (nodeInstanced.instanceColor) nodeInstanced.instanceColor.needsUpdate = true;
    scene.add(nodeInstanced);

    // 5. Floating 3D Luminous Hash Particle Field (220 particles)
    const particleCount = 220;
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const particleSeeds = Array.from({ length: particleCount }, (_, i) => {
      const px = Math.sin(i * 4.17) * 13.5;
      const py = (((i * 71) % 200) / 200) * 12 - 6;
      const pz = -1 - ((i * 43) % 140) / 10;
      particlePositions[i * 3] = px;
      particlePositions[i * 3 + 1] = py;
      particlePositions[i * 3 + 2] = pz;

      const isGreen = i % 5 === 0;
      _tempColor.setHex(isGreen ? 0x0ecb81 : i % 2 === 0 ? 0xf0b90b : 0xfcd535);
      particleColors[i * 3] = _tempColor.r;
      particleColors[i * 3 + 1] = _tempColor.g;
      particleColors[i * 3 + 2] = _tempColor.b;

      return { baseX: px, baseY: py, baseZ: pz, speed: 0.18 + (i % 7) * 0.05, phase: i * 0.4 };
    });

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleTex = createParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.24,
      map: particleTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    try {
      if (!isSoftwareGl) renderer.compile(scene, camera);
    } catch {
      // ignore shader compile hints
    }

    const pointerRef = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointerRef.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      pointerRef.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      const w = Math.max(320, window.innerWidth);
      const h = Math.max(320, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const updateScene = (elapsed: number, delta: number) => {
      // Subtle pointer parallax
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerRef.x * 0.75, 4, delta);
      camera.position.y = THREE.MathUtils.damp(
        camera.position.y,
        0.4 + pointerRef.y * 0.45,
        4,
        delta
      );
      camera.lookAt(0, 0, -5);

      // Infinite perspective grid glide
      floorGrid.position.z = -8 + ((elapsed * 0.7) % 2);
      ceilingGrid.position.z = -10 + ((elapsed * 0.45) % 2.28);

      // Architectural orbital rings rotation
      bigRing1.rotation.z = elapsed * 0.14;
      bigRing1.rotation.x = Math.PI * 0.36 + Math.sin(elapsed * 0.3) * 0.08;

      bigRing2.rotation.z = -elapsed * 0.11;
      bigRing2.rotation.y = -Math.PI * 0.18 + Math.cos(elapsed * 0.25) * 0.1;

      bigRing3.rotation.z = elapsed * 0.08;

      // Floating beveled Binance hexagons
      for (let i = 0; i < hexCount; i++) {
        const s = hexSeeds[i];
        const ySpan = 10.5;
        const wrappedY =
          ((((s.baseY + elapsed * s.speedY + 5.25) % ySpan) + ySpan) % ySpan) - 5.25;
        _dummy.position.set(
          s.baseX + Math.sin(elapsed * 0.55 + s.phase) * 0.35,
          wrappedY,
          s.baseZ
        );
        _dummy.rotation.set(
          elapsed * s.rotSpeedX + s.phase,
          elapsed * s.rotSpeedY + s.phase,
          s.phase * 0.5
        );
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        hexInstanced.setMatrixAt(i, _dummy.matrix);
      }
      hexInstanced.instanceMatrix.needsUpdate = true;

      // Floating blockchain hash crystals
      for (let i = 0; i < nodeCount; i++) {
        const n = nodeSeeds[i];
        const ySpan = 11.5;
        const wrappedY =
          ((((n.baseY + elapsed * n.driftY + 5.75) % ySpan) + ySpan) % ySpan) - 5.75;
        _dummy.position.set(
          n.baseX + Math.cos(elapsed * 0.65 + n.phase) * n.swayAmp,
          wrappedY,
          n.baseZ
        );
        _dummy.rotation.set(
          elapsed * 0.7 + n.phase,
          elapsed * 0.9 + n.phase,
          elapsed * 0.4
        );
        _dummy.scale.setScalar(n.scale);
        _dummy.updateMatrix();
        nodeInstanced.setMatrixAt(i, _dummy.matrix);
      }
      nodeInstanced.instanceMatrix.needsUpdate = true;

      // Drifting particle field
      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const p = particleSeeds[i];
        const ySpan = 12.0;
        const py = ((((p.baseY + elapsed * p.speed + 6) % ySpan) + ySpan) % ySpan) - 6;
        posAttr.setXYZ(
          i,
          p.baseX + Math.sin(elapsed * 0.4 + p.phase) * 0.28,
          py,
          p.baseZ
        );
      }
      posAttr.needsUpdate = true;
    };

    if (prefersReducedMotion) {
      updateScene(1.2, 0.016);
      renderer.render(scene, camera);
    } else {
      const tick = () => {
        if (disposed) return;
        const delta = Math.min(0.1, clock.getDelta());
        const elapsed = clock.getElapsedTime();
        updateScene(elapsed, delta);
        renderer.render(scene, camera);

        if (isSoftwareGl) afterDraw(tick);
        else frameId = requestAnimationFrame(tick);
      };
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      bigRing1Geo.dispose();
      bigRing2Geo.dispose();
      bigRing3Geo.dispose();
      hexGeo.dispose();
      nodeGeo.dispose();
      particleGeo.dispose();
      floorGrid.geometry.dispose();
      ceilingGrid.geometry.dispose();

      ringMatGold.dispose();
      ringMatEmerald.dispose();
      hexMat.dispose();
      nodeMat.dispose();
      particleMat.dispose();
      particleTex.dispose();

      if (Array.isArray(floorGrid.material)) floorGrid.material.forEach((m) => m.dispose());
      else floorGrid.material.dispose();
      if (Array.isArray(ceilingGrid.material)) ceilingGrid.material.forEach((m) => m.dispose());
      else ceilingGrid.material.dispose();

      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
};
