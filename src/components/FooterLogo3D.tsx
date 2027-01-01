'use client';

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

interface FooterLogo3DProps {
  className?: string;
}

const CAMERA_FOV = 35;
const CAMERA_Z = 10;

/**
 * Renders the /LumerLabs.glb 3D glass logo across the full footer WebGL canvas
 * (preventing canvas-edge clipping) and tilts smoothly toward pointer movement.
 */
export function FooterLogo3D({ className = "" }: FooterLogo3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let rafId = 0;
    let isVisible = true;

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.setClearColor(0x000000, 0);

    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, width / height, 0.1, 100);
    camera.position.set(0, 0, CAMERA_Z);

    // Subtle studio environment so beveled glass edges catch crisp highlights over black
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.06);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.25;

    // Dark obsidian-lavender lighting so the glass stays deep and rich behind white typography
    const ambientLight = new THREE.AmbientLight(0x1e1b4b, 0.35);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xc7d2fe, 0.9);
    keyLight.position.set(2.5, 4.0, 5.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa5b4fc, 1.8);
    rimLight.position.set(-4.0, 2.5, -2.5);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x4f46e5, 1.4, 18);
    fillLight.position.set(-2.5, -2.0, 4.5);
    scene.add(fillLight);

    // Pivot group centered on the loaded model for smooth cursor-follow tilt
    const pivot = new THREE.Group();
    scene.add(pivot);

    const targetRotation = { x: 0, y: 0 };
    const currentRotation = { x: 0, y: 0 };
    let loadedRoot: THREE.Object3D | null = null;
    let modelMaxDim = 1;

    const updatePlacement = (viewWidth: number, viewHeight: number) => {
      const aspect = viewWidth / Math.max(1, viewHeight);
      const visibleHeight = 2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);
      const visibleWidth = visibleHeight * aspect;

      // Keep the 3D mark scaled cleanly to the footer height and tucked in the lower-left
      const desiredSize = Math.min(visibleHeight * 0.58, visibleWidth * 0.72);
      const scale = desiredSize / Math.max(modelMaxDim, 0.001);
      pivot.scale.setScalar(scale);

      const isCompact = viewWidth < 640;
      const xOffset = isCompact ? -visibleWidth * 0.28 : -visibleWidth * 0.41;
      const yOffset = isCompact ? -visibleHeight * 0.18 : -visibleHeight * 0.22;
      pivot.position.set(xOffset, yOffset, 0);
    };

    const loader = new GLTFLoader();
    loader.load(
      "/LumerLabs.glb",
      (gltf) => {
        if (disposed) return;

        const root = gltf.scene;

        // Tune GLB glass materials to dark smoked-lavender glass matching the footer palette
        root.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            const mats = Array.isArray(mesh.material)
              ? mesh.material
              : [mesh.material];
            mats.forEach((mat) => {
              if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshPhysicalMaterial) {
                if (mat.name === "Frosted Panel") {
                  mat.color.setHex(0x16142a);
                  mat.emissive.setHex(0x0b0a18);
                  mat.emissiveIntensity = 0.7;
                  mat.roughness = 0.42;
                  mat.transparent = true;
                  mat.opacity = 0.88;
                } else {
                  mat.color.setHex(0x312e59);
                  mat.emissive.setHex(0x121026);
                  mat.emissiveIntensity = 0.45;
                  mat.roughness = 0.08;
                  mat.transparent = true;
                  mat.opacity = 0.92;
                }
                if (mat instanceof THREE.MeshPhysicalMaterial) {
                  mat.transmission = 0.35;
                  mat.clearcoat = 1.0;
                  mat.clearcoatRoughness = 0.06;
                }
                mat.needsUpdate = true;
              }
            });
          }
        });

        // Center and flip horizontally around origin inside pivot
        const box = new THREE.Box3().setFromObject(root);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        modelMaxDim = Math.max(size.x, size.y, size.z, 0.001);

        root.position.sub(center);

        const flipGroup = new THREE.Group();
        flipGroup.add(root);
        flipGroup.rotation.y = Math.PI;

        pivot.add(flipGroup);
        loadedRoot = root;

        updatePlacement(
          Math.max(1, container.clientWidth),
          Math.max(1, container.clientHeight)
        );
      },
      undefined,
      (error) => {
        console.error("Failed to load /LumerLabs.glb:", error);
      }
    );

    const handlePointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetRotation.y = THREE.MathUtils.clamp(nx, -1, 1) * 0.45;
      targetRotation.x = THREE.MathUtils.clamp(ny, -1, 1) * 0.35;
    };

    const handlePointerLeave = () => {
      targetRotation.x = 0;
      targetRotation.y = 0;
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("mouseleave", handlePointerLeave);

    const handleResize = () => {
      if (disposed || !container) return;
      const nextW = Math.max(1, container.clientWidth);
      const nextH = Math.max(1, container.clientHeight);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(nextW, nextH, false);
      updatePlacement(nextW, nextH);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { rootMargin: "120px" }
    );
    intersectionObserver.observe(container);

    let lastTime = performance.now();

    const animate = (now: number) => {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      if (!isVisible) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const lerpAlpha = 1 - Math.exp(-7 * dt);
      currentRotation.x = THREE.MathUtils.lerp(currentRotation.x, targetRotation.x, lerpAlpha);
      currentRotation.y = THREE.MathUtils.lerp(currentRotation.y, targetRotation.y, lerpAlpha);

      pivot.rotation.x = currentRotation.x;
      pivot.rotation.y = currentRotation.y;

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("mouseleave", handlePointerLeave);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();

      if (loadedRoot) {
        loadedRoot.traverse((obj) => {
          if ((obj as THREE.Mesh).isMesh) {
            const mesh = obj as THREE.Mesh;
            mesh.geometry?.dispose();
            const mats = Array.isArray(mesh.material)
              ? mesh.material
              : [mesh.material];
            mats.forEach((mat) => mat?.dispose());
          }
        });
      }

      envTarget.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    />
  );
}

export default FooterLogo3D;
