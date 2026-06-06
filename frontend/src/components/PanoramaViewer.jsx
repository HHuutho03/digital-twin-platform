"use client";

import React, { useState, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

function PanoramaSphere({ currentPano, onSelectMachine }) {
  // We can create a procedural sky/grids pattern to represent the digitized 360 space
  return (
    <group>
      {/* Outer sphere representing the panorama environment */}
      <mesh>
        <sphereGeometry args={[50, 60, 40]} />
        {/* We invert the sphere geometry so the textures/colors are painted on the inside */}
        <meshBasicMaterial 
          color={currentPano === 'pano_01' ? '#0b132b' : '#1c2541'} 
          side={THREE.BackSide} 
          wireframe={true}
        />
      </mesh>

      {/* Floating stars or nodes in the panorama environment */}
      <points>
        <sphereGeometry args={[49, 30, 20]} />
        <pointsMaterial color="#00bfa5" size={0.15} sizeAttenuation={true} />
      </points>

      {/* Panorama hotspot markers (pointing to machines) */}
      {currentPano === 'pano_01' ? (
        // Hotspot for CNC Machine
        <group position={[-15, 2, -10]}>
          <mesh onClick={() => onSelectMachine(1)}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color="#00bfa5" />
          </mesh>
          <Html center>
            <button 
              onClick={() => onSelectMachine(1)}
              className="bg-teal-500/90 hover:bg-teal-400 text-slate-900 px-3 py-1.5 rounded-full font-bold text-xs shadow-lg flex items-center gap-1.5 whitespace-nowrap transition-colors duration-200 pointer-events-auto"
            >
              🎯 Bước tới Máy CNC Haas VF-2
            </button>
          </Html>
        </group>
      ) : (
        // Hotspot for Robot Arm
        <group position={[5, 1, -12]}>
          <mesh onClick={() => onSelectMachine(2)}>
            <sphereGeometry args={[1, 16, 16]} />
            <meshBasicMaterial color="#ffea00" />
          </mesh>
          <Html center>
            <button 
              onClick={() => onSelectMachine(2)}
              className="bg-yellow-500/90 hover:bg-yellow-400 text-slate-900 px-3 py-1.5 rounded-full font-bold text-xs shadow-lg flex items-center gap-1.5 whitespace-nowrap transition-colors duration-200 pointer-events-auto"
            >
              🎯 Bước tới Robot Fanuc
            </button>
          </Html>
        </group>
      )}

      {/* Helper ambient grid */}
      <gridHelper args={[100, 50, '#00bfa5', '#1c2541']} position={[0, -10, 0]} />
    </group>
  );
}

export default function PanoramaViewer({ assets, selectedAssetId, onSelectAsset }) {
  const [mounted, setMounted] = useState(false);
  const [currentPano, setCurrentPano] = useState('pano_01'); // pano_01: CNC Area, pano_02: Robot Area

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-400 shimmer">
        Đang khởi tạo 360° Panorama Viewer...
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      <Canvas camera={{ position: [0, 0, 0.1], fov: 75 }}>
        <PanoramaSphere 
          currentPano={currentPano} 
          onSelectMachine={(id) => {
            onSelectAsset(id);
            // Auto switch panorama based on location clicked
            if (id === 1) setCurrentPano('pano_01');
            if (id === 2) setCurrentPano('pano_02');
          }} 
        />
        <OrbitControls 
          enableZoom={false} 
          enablePan={false} 
          reverseOrbit={true} // makes drag direction match real panorama tours
          autoRotate={false}
        />
      </Canvas>

      {/* Floating navigation controls */}
      <div className="absolute top-4 left-4 z-10 flex gap-2">
        <button 
          onClick={() => setCurrentPano('pano_01')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
            currentPano === 'pano_01' 
              ? 'bg-teal-500 text-slate-900 shadow-md shadow-teal-500/20' 
              : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
          }`}
        >
          📍 Khu Vực Máy CNC
        </button>
        <button 
          onClick={() => setCurrentPano('pano_02')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
            currentPano === 'pano_02' 
              ? 'bg-teal-500 text-slate-900 shadow-md shadow-teal-500/20' 
              : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'
          }`}
        >
          📍 Khu Vực Lắp Ráp Robot
        </button>
      </div>

      <div className="absolute bottom-4 right-4 z-10 glass-card p-3 max-w-xs text-xs text-slate-300 border border-white/5 pointer-events-none">
        <div className="font-bold mb-1 text-teal-400">💡 Hướng dẫn Điều hướng 360°</div>
        <p className="opacity-80">
          Nhấp và kéo chuột xoay camera để quan sát toàn cảnh không gian ảo. Nhấp vào các điểm nóng (Hotspots) trên màn hình để di chuyển vị trí tham quan và xem trạng thái thiết bị thực.
        </p>
      </div>
    </div>
  );
}
