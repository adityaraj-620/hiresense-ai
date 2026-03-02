
"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * @fileOverview A high-performance WebGL moving background using Three.js.
 * It creates a field of particles and lines that respond to time and window resizing.
 */

export function MovingBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<{
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    renderer: THREE.WebGLRenderer | null;
    particles: THREE.Points | null;
    animationId: number | null;
  }>({
    scene: null,
    camera: null,
    renderer: null,
    particles: null,
    animationId: null,
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const { current: refs } = sceneRef;

    // Scene setup
    refs.scene = new THREE.Scene();
    refs.scene.fog = new THREE.FogExp2(0x000000, 0.0008);

    // Camera
    refs.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    refs.camera.position.z = 50;

    // Renderer
    refs.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    refs.renderer.setSize(window.innerWidth, window.innerHeight);
    refs.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    refs.renderer.setClearColor(0x000000, 1);
    container.appendChild(refs.renderer.domElement);

    // Create particles
    const particleCount = 3000;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 200;
      positions[i + 1] = (Math.random() - 0.5) * 200;
      positions[i + 2] = (Math.random() - 0.5) * 200;

      velocities[i] = (Math.random() - 0.5) * 0.15;
      velocities[i + 1] = (Math.random() - 0.5) * 0.15;
      velocities[i + 2] = (Math.random() - 0.5) * 0.15;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: 0x9CE1FF, // HireSense Primary Theme Color
      size: 0.4,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });

    refs.particles = new THREE.Points(geometry, material);
    refs.scene.add(refs.particles);

    // Create connected lines (simulated)
    const lineCount = 40;
    for (let i = 0; i < lineCount; i++) {
      const lineGeometry = new THREE.BufferGeometry();
      const linePositions = new Float32Array(6);

      linePositions[0] = (Math.random() - 0.5) * 200;
      linePositions[1] = (Math.random() - 0.5) * 200;
      linePositions[2] = (Math.random() - 0.5) * 200;
      linePositions[3] = (Math.random() - 0.5) * 200;
      linePositions[4] = (Math.random() - 0.5) * 200;
      linePositions[5] = (Math.random() - 0.5) * 200;

      lineGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(linePositions, 3)
      );

      const lineMaterial = new THREE.LineBasicMaterial({
        color: 0x99FFFF, // HireSense Accent Color
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending,
      });

      const line = new THREE.Line(lineGeometry, lineMaterial);
      refs.scene.add(line);
    }

    // Animation Loop
    const animate = () => {
      refs.animationId = requestAnimationFrame(animate);

      if (refs.particles) {
        const positions = refs.particles.geometry.attributes.position
          .array as Float32Array;

        for (let i = 0; i < positions.length; i += 3) {
          positions[i] += velocities[i];
          positions[i + 1] += velocities[i + 1];
          positions[i + 2] += velocities[i + 2];

          // Wrap around or bounce within a box
          if (Math.abs(positions[i]) > 100) velocities[i] *= -1;
          if (Math.abs(positions[i + 1]) > 100) velocities[i + 1] *= -1;
          if (Math.abs(positions[i + 2]) > 100) velocities[i + 2] *= -1;
        }

        refs.particles.geometry.attributes.position.needsUpdate = true;
        refs.particles.rotation.y += 0.0002;
        refs.particles.rotation.x += 0.0001;
      }

      if (refs.camera) {
        // Slow cinematic camera pan
        refs.camera.position.x = Math.sin(Date.now() * 0.00005) * 12;
        refs.camera.position.y = Math.cos(Date.now() * 0.00005) * 12;
        refs.camera.lookAt(0, 0, 0);
      }

      if (refs.renderer && refs.scene && refs.camera) {
        refs.renderer.render(refs.scene, refs.camera);
      }
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!refs.camera || !refs.renderer) return;
      refs.camera.aspect = window.innerWidth / window.innerHeight;
      refs.camera.updateProjectionMatrix();
      refs.renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup on unmount
    return () => {
      if (refs.animationId) cancelAnimationFrame(refs.animationId);
      window.removeEventListener("resize", handleResize);

      if (refs.particles) {
        refs.particles.geometry.dispose();
        if (refs.particles.material instanceof THREE.Material) {
          refs.particles.material.dispose();
        }
      }

      refs.scene?.traverse((object) => {
        if (object instanceof THREE.Line) {
          object.geometry.dispose();
          if (object.material instanceof THREE.Material) {
            object.material.dispose();
          }
        }
      });

      if (refs.renderer) {
        refs.renderer.dispose();
        if (container.contains(refs.renderer.domElement)) {
          container.removeChild(refs.renderer.domElement);
        }
      }
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-black">
      <div ref={containerRef} className="absolute inset-0" />
      <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50 pointer-events-none" />
    </div>
  );
}
