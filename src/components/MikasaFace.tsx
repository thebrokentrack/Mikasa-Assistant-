import React, { useRef, useMemo, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sphere, MeshDistortMaterial, Float, PerspectiveCamera, MeshRefractionMaterial } from "@react-three/drei";
import * as THREE from "three";

interface MikasaFaceProps {
  state: "idle" | "listening" | "processing" | "speaking";
}

const FluidOrb = ({ state }: MikasaFaceProps) => {
  const orbRef = useRef<THREE.Mesh>(null);

  const theme = useMemo(() => {
    switch (state) {
      case "listening": return { color: "#60a5fa", distort: 0.4, speed: 4 };
      case "processing": return { color: "#f472b6", distort: 0.8, speed: 6 };
      case "speaking": return { color: "#ff007f", distort: 0.5, speed: 8 };
      default: return { color: "#ec4899", distort: 0.2, speed: 2 };
    }
  }, [state]);

  useFrame((stateObj) => {
    const time = stateObj.clock.getElapsedTime();
    if (orbRef.current) {
      orbRef.current.rotation.z = time * 0.2;
      orbRef.current.rotation.x = Math.sin(time * 0.1) * 0.1;
    }
  });

  return (
    <group>
      {/* Outer Glow Shield */}
      <Sphere args={[1.4, 64, 64]}>
        <meshBasicMaterial color={theme.color} transparent opacity={0.05} side={THREE.BackSide} />
      </Sphere>

      {/* Main Fluid Orb */}
      <Float speed={theme.speed * 0.5} rotationIntensity={1} floatIntensity={1}>
        <mesh ref={orbRef}>
          <sphereGeometry args={[1, 128, 128]} />
          <MeshDistortMaterial
            color={theme.color}
            speed={theme.speed}
            distort={theme.distort}
            radius={1}
            roughness={0}
            metalness={1}
            emissive={theme.color}
            emissiveIntensity={0.5}
            transparent
            opacity={0.8}
          />
        </mesh>
      </Float>

      {/* Internal Core Light */}
      <pointLight position={[0, 0, 0]} intensity={2} color={theme.color} distance={4} />
      
      {/* Cinematic Lighting */}
      <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} color="#ffffff" castShadow />
      <spotLight position={[-10, -10, -10]} angle={0.15} penumbra={1} intensity={1} color={theme.color} />
      <ambientLight intensity={0.2} />
    </group>
  );
};

export default function MikasaFace({ state }: MikasaFaceProps) {
  return (
    <div className="relative w-full h-[400px] md:h-[600px] flex items-center justify-center">
      {/* Background Aura Blur */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[500px] md:h-[500px] rounded-full filter blur-[120px] transition-colors duration-1000 opacity-25 ${
          state === "listening" ? "bg-blue-500" : 
          state === "processing" ? "bg-pink-500" : 
          state === "speaking" ? "bg-red-500" : "bg-pink-600"
        }`} />
      </div>

      {/* 3D Canvas */}
      <div className="w-full h-full z-20">
        <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 0, 4], fov: 35 }}>
          <Suspense fallback={null}>
            <FluidOrb state={state} />
          </Suspense>
        </Canvas>
      </div>

      {/* Tech Ring HUD Overlays */}
      <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
        <div className={`w-72 h-72 md:w-[480px] md:h-[480px] border border-white/5 rounded-full animate-[spin_40s_linear_infinite] ${state === "idle" ? "opacity-20" : "opacity-40 transition-opacity"}`} />
        <div className="absolute w-[260px] h-[260px] md:w-[420px] md:h-[420px] border border-pink-500/10 rounded-full border-dashed animate-[spin_25s_linear_infinite_reverse] opacity-30" />
      </div>

      {/* Bottom Interface */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center z-30">
        <div className="flex items-center gap-4 px-8 py-3 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-2xl shadow-2xl">
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.5em] text-white/30 font-bold mb-1">Mikasa OS</span>
            <div className="flex items-center gap-3">
              <div className={`w-2.5 h-2.5 rounded-full shadow-[0_0_15px_rgba(255,255,255,0.4)] ${
                state === "listening" ? "bg-blue-400 animate-pulse" : 
                state === "processing" ? "bg-pink-400 animate-spin" : 
                state === "speaking" ? "bg-red-500 animate-ping" : "bg-white/80"
              }`} />
              <span className="text-xs uppercase tracking-[0.3em] font-black text-white/90">
                {state === "idle" ? "READY" : state.toUpperCase()}
              </span>
            </div>
          </div>
          <div className="w-[1px] h-10 bg-white/10" />
          <div className="flex flex-col">
            <span className="text-[9px] uppercase tracking-[0.5em] text-white/30 font-bold">Admin</span>
            <span className="text-xs uppercase tracking-[0.2em] font-bold text-pink-500">MR SHAHID</span>
          </div>
        </div>
      </div>
    </div>
  );
}


