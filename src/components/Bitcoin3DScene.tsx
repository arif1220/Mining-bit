import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Bitcoin3DSceneProps {
  className?: string;
  compactRight?: boolean;
}

const _dummyObj = new THREE.Object3D();

export const Bitcoin3DScene: React.FC<Bitcoin3DSceneProps> = ({
  className = '',
  compactRight = false,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0, dragging: false, spinBoost: 0 });
  const compactRef = useRef(compactRight);
  compactRef.current = compactRight;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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

    const width = Math.max(200, container.clientWidth);
    const height = Math.max(150, container.clientHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    camera.position.set(0, 0.2, 6.9);

    let renderer: THREE.WebGLRenderer;
    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.18;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = false;

      container.appendChild(renderer.domElement);

      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
      scene.environment = envTarget.texture;
      roomEnv.dispose();
      pmremGenerator.dispose();
    } catch {
      return;
    }

    // Balanced 3-point studio rig
    const hemiLight = new THREE.HemisphereLight(0xc8d8ff, 0x0b0e11, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe194, 2.4);
    keyLight.position.set(3.5, 4.5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x0ecb81, 1.15);
    rimLight.position.set(-4.2, -2.5, -3.5);
    scene.add(rimLight);

    // Composite 3D Binance-Gold Bitcoin Mining Core (9 distinct parts)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const goldBrushedMat = new THREE.MeshPhysicalMaterial({
      color: 0xf0b90b,
      metalness: 0.94,
      roughness: 0.17,
      clearcoat: 0.65,
      clearcoatRoughness: 0.15,
    });

    const goldBrightMat = new THREE.MeshPhysicalMaterial({
      color: 0xfcd535,
      metalness: 0.96,
      roughness: 0.12,
      emissive: 0x3b2900,
      emissiveIntensity: 0.35,
    });

    const obsidianCoreMat = new THREE.MeshStandardMaterial({
      color: 0x181a20,
      metalness: 0.35,
      roughness: 0.58,
    });

    const emeraldAccentMat = new THREE.MeshStandardMaterial({
      color: 0x0ecb81,
      metalness: 0.6,
      roughness: 0.25,
      emissive: 0x0ecb81,
      emissiveIntensity: 0.45,
    });

    // 1. Hexagonal Beveled Binance Outer Frame
    const hexShape = new THREE.Shape();
    const hexRadius = 1.48;
    const innerHexRadius = 1.24;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * hexRadius;
      const y = Math.sin(a) * hexRadius;
      if (i === 0) hexShape.moveTo(x, y);
      else hexShape.lineTo(x, y);
    }
    hexShape.closePath();

    const holePath = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const x = Math.cos(a) * innerHexRadius;
      const y = Math.sin(a) * innerHexRadius;
      if (i === 0) holePath.moveTo(x, y);
      else holePath.lineTo(x, y);
    }
    holePath.closePath();
    hexShape.holes.push(holePath);

    const hexGeo = new THREE.ExtrudeGeometry(hexShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
    });
    hexGeo.center();
    const hexFrame = new THREE.Mesh(hexGeo, goldBrushedMat);
    rootGroup.add(hexFrame);

    // 2. Obsidian Coin Disc Core
    const coreGeo = new THREE.CylinderGeometry(1.16, 1.16, 0.22, 48);
    coreGeo.rotateX(Math.PI / 2);
    const coreMesh = new THREE.Mesh(coreGeo, obsidianCoreMat);
    rootGroup.add(coreMesh);

    // 3. Engraved Gold Inner Collar Ring
    const collarGeo = new THREE.TorusGeometry(1.04, 0.045, 16, 64);
    const collarMesh = new THREE.Mesh(collarGeo, goldBrightMat);
    collarMesh.position.z = 0.12;
    rootGroup.add(collarMesh);

    const collarBackMesh = new THREE.Mesh(collarGeo, goldBrightMat);
    collarBackMesh.position.z = -0.12;
    rootGroup.add(collarBackMesh);

    // 4. Sculpted 3D Bitcoin "B" Emblem (spine + upper/lower bowls + 2 vertical posts)
    const btcGroup = new THREE.Group();
    const spineGeo = new THREE.BoxGeometry(0.18, 0.92, 0.34);
    const spineMesh = new THREE.Mesh(spineGeo, goldBrightMat);
    spineMesh.position.set(-0.22, 0, 0);
    btcGroup.add(spineMesh);

    const topLoopGeo = new THREE.TorusGeometry(0.21, 0.08, 16, 36, Math.PI * 1.18);
    const topLoop = new THREE.Mesh(topLoopGeo, goldBrightMat);
    topLoop.rotation.z = -Math.PI * 0.58;
    topLoop.position.set(0.02, 0.2, 0);
    btcGroup.add(topLoop);

    const botLoopGeo = new THREE.TorusGeometry(0.24, 0.085, 16, 36, Math.PI * 1.18);
    const botLoop = new THREE.Mesh(botLoopGeo, goldBrightMat);
    botLoop.rotation.z = -Math.PI * 0.58;
    botLoop.position.set(0.05, -0.22, 0);
    btcGroup.add(botLoop);

    // Vertical serif posts
    const postGeo = new THREE.CylinderGeometry(0.055, 0.055, 1.24, 16);
    const postLeft = new THREE.Mesh(postGeo, goldBrushedMat);
    postLeft.position.set(-0.1, 0, 0);
    btcGroup.add(postLeft);

    const postRight = new THREE.Mesh(postGeo, goldBrushedMat);
    postRight.position.set(0.1, 0, 0);
    btcGroup.add(postRight);

    btcGroup.scale.setScalar(1.05);
    rootGroup.add(btcGroup);

    // 5. Dual Tilted Orbital Hashrate Rings
    const orbitRing1Geo = new THREE.TorusGeometry(1.86, 0.022, 12, 80);
    const orbitRing1 = new THREE.Mesh(orbitRing1Geo, goldBrushedMat);
    orbitRing1.rotation.set(Math.PI / 3, Math.PI / 6, 0);
    rootGroup.add(orbitRing1);

    const orbitRing2Geo = new THREE.TorusGeometry(2.08, 0.016, 12, 80);
    const orbitRing2 = new THREE.Mesh(orbitRing2Geo, emeraldAccentMat);
    orbitRing2.rotation.set(-Math.PI / 3.4, -Math.PI / 5, 0);
    rootGroup.add(orbitRing2);

    // 6. Instanced Orbiting SHA-256 Hashrate Cubes (28 instances)
    const blockCount = 28;
    const blockGeo = new THREE.BoxGeometry(0.085, 0.085, 0.085);
    const blockInstanced = new THREE.InstancedMesh(blockGeo, goldBrightMat, blockCount);
    blockInstanced.frustumCulled = false;
    const blockSeeds = Array.from({ length: blockCount }, (_, i) => ({
      angle: (i / blockCount) * Math.PI * 2,
      radius: 1.78 + (i % 3) * 0.22,
      speed: 0.35 + (i % 5) * 0.08,
      yAmp: 0.38 + (i % 4) * 0.14,
      phase: i * 0.7,
    }));
    rootGroup.add(blockInstanced);

    const geometriesToDispose: THREE.BufferGeometry[] = [
      hexGeo,
      coreGeo,
      collarGeo,
      spineGeo,
      topLoopGeo,
      botLoopGeo,
      postGeo,
      orbitRing1Geo,
      orbitRing2Geo,
      blockGeo,
    ];
    const materialsToDispose: THREE.Material[] = [
      goldBrushedMat,
      goldBrightMat,
      obsidianCoreMat,
      emeraldAccentMat,
    ];

    try {
      if (!isSoftwareGl) renderer.compile(scene, camera);
    } catch {
      // ignore shader compile warnings
    }

    const onResize = () => {
      if (!container) return;
      const w = Math.max(200, container.clientWidth);
      const h = Math.max(150, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
    };

    const onPointerDown = () => {
      pointerTargetRef.current.spinBoost = 2.6;
    };

    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerdown', onPointerDown);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let currentRotX = 0.12;
    let currentRotY = -0.25;
    let baseYaw = 0;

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
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(0.1, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      pointerTargetRef.current.spinBoost = THREE.MathUtils.damp(
        pointerTargetRef.current.spinBoost,
        0,
        3.5,
        delta
      );

      baseYaw += delta * (0.55 + pointerTargetRef.current.spinBoost);

      const targetX = 0.12 - pointerTargetRef.current.y * 0.28;
      const targetY = baseYaw + pointerTargetRef.current.x * 0.45;
      currentRotX = THREE.MathUtils.damp(currentRotX, targetX, 6, delta);
      currentRotY = THREE.MathUtils.damp(currentRotY, targetY, 6, delta);

      rootGroup.rotation.x = currentRotX;
      rootGroup.rotation.y = currentRotY;
      rootGroup.position.y = Math.sin(elapsed * 1.6) * 0.09;

      const targetOffsetX = compactRef.current ? 1.6 : 0;
      rootGroup.position.x = THREE.MathUtils.damp(rootGroup.position.x, targetOffsetX, 7, delta);
      const targetScale = compactRef.current ? 0.8 : 0.92;
      const s = THREE.MathUtils.damp(rootGroup.scale.x, targetScale, 7, delta);
      rootGroup.scale.setScalar(s);

      orbitRing1.rotation.z += delta * 0.55;
      orbitRing2.rotation.z -= delta * 0.42;

      for (let i = 0; i < blockCount; i++) {
        const b = blockSeeds[i];
        const a = b.angle + elapsed * b.speed;
        _dummyObj.position.set(
          Math.cos(a) * b.radius,
          Math.sin(elapsed * 1.4 + b.phase) * b.yAmp,
          Math.sin(a) * b.radius
        );
        _dummyObj.rotation.set(a, elapsed + b.phase, a * 0.5);
        _dummyObj.updateMatrix();
        blockInstanced.setMatrixAt(i, _dummyObj.matrix);
      }
      blockInstanced.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerdown', onPointerDown);
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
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
      aria-label="Interactive 3D Bitcoin Mining Core"
      className={`select-none touch-pan-y ${className}`}
    />
  );
};
