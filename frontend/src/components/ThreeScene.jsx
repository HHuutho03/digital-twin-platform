"use client";

import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Grid, Html } from '@react-three/drei';
import * as THREE from 'three';

// 1. CNC Machine 3D Mesh Representation
function CNCMachine({ position, status, telemetry, onClick, isSelected }) {
  const meshRef = useRef();
  
  // Simple rotation micro-animation if running
  useFrame((state) => {
    if (status === 'RUNNING' && meshRef.current) {
      meshRef.current.rotation.y += 0.01;
    }
  });

  // Get color based on status
  const getColor = () => {
    if (status === 'ERROR') return '#ff1744'; // Neon Red
    if (status === 'MAINTENANCE') return '#ffea00'; // Neon Yellow
    if (status === 'RUNNING') return '#00e676'; // Neon Green
    return '#90a4ae'; // Gray
  };

  return (
    <group position={position} onClick={onClick}>
      {/* Base */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.4, 1.8]} />
        <meshStandardMaterial color="#263238" roughness={0.5} />
      </mesh>
      
      {/* Rotating spindle block */}
      <mesh ref={meshRef} position={[0, 0.6, 0]} castShadow>
        <cylinderGeometry args={[0.5, 0.5, 0.8, 16]} />
        <meshStandardMaterial 
          color={getColor()} 
          emissive={status === 'ERROR' ? '#ff1744' : '#000000'}
          emissiveIntensity={0.5}
          roughness={0.2} 
        />
      </mesh>

      {/* Spindle tool */}
      <mesh position={[0, 0.1, 0]}>
        <coneGeometry args={[0.2, 0.4, 8]} />
        <meshStandardMaterial color="#cfd8dc" metalness={0.8} />
      </mesh>

      {/* Selected indicator ring */}
      {isSelected && (
        <mesh position={[0, -0.19, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.2, 1.3, 32]} />
          <meshBasicMaterial color="#00bfa5" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Billboard Overlay */}
      <Html distanceFactor={8} position={[0, 1.5, 0]} center>
        <div className={`p-3 rounded-lg border text-xs whitespace-nowrap shadow-xl transition-all duration-300 ${
          status === 'ERROR' 
            ? 'bg-red-950/90 border-red-500 text-red-200' 
            : 'bg-slate-900/90 border-slate-700 text-slate-200'
        }`}>
          <div className="font-bold flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${
              status === 'RUNNING' ? 'bg-emerald-400' : status === 'ERROR' ? 'bg-red-500' : 'bg-yellow-400'
            }`} />
            Haas CNC VF-2
          </div>
          <div className="mt-1 space-y-0.5 opacity-90">
            <div>Nhiệt độ: <span className="font-mono font-bold text-teal-400">{telemetry.temperature || '--'} °C</span></div>
            <div>Độ rung: <span className="font-mono font-bold text-teal-400">{telemetry.vibration || '--'} mm/s</span></div>
            <div>Tốc độ: <span className="font-mono font-bold text-teal-400">{telemetry.speed || '--'} RPM</span></div>
          </div>
        </div>
      </Html>
    </group>
  );
}

// 2. Robot Arm 3D Mesh Representation
function RobotArm({ position, status, telemetry, onClick, isSelected }) {
  const armRef = useRef();

  useFrame((state) => {
    if (status === 'RUNNING' && armRef.current) {
      armRef.current.rotation.z = Math.sin(state.clock.getElapsedTime() * 2) * 0.4;
    }
  });

  const getColor = () => {
    if (status === 'ERROR') return '#ff1744';
    if (status === 'MAINTENANCE') return '#ffea00';
    if (status === 'RUNNING') return '#00e676';
    return '#90a4ae';
  };

  return (
    <group position={position} onClick={onClick}>
      {/* Base */}
      <mesh castShadow>
        <cylinderGeometry args={[0.8, 0.9, 0.3, 16]} />
        <meshStandardMaterial color="#37474f" />
      </mesh>

      {/* Joint 1 */}
      <mesh position={[0, 0.35, 0]} castShadow>
        <sphereGeometry args={[0.4, 16, 16]} />
        <meshStandardMaterial color={getColor()} emissive={status === 'ERROR' ? '#ff1744' : '#000000'} emissiveIntensity={0.5} />
      </mesh>

      {/* Arm segment */}
      <group ref={armRef} position={[0, 0.35, 0]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.15, 0.15, 1.0, 12]} />
          <meshStandardMaterial color="#78909c" />
        </mesh>
        
        {/* Joint 2 */}
        <mesh position={[0, 1.0, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color="#455a64" />
        </mesh>

        {/* Arm segment 2 */}
        <mesh position={[0.3, 1.2, 0]} rotation={[0, 0, Math.PI / 3]} castShadow>
          <cylinderGeometry args={[0.1, 0.1, 0.8, 12]} />
          <meshStandardMaterial color="#cfd8dc" />
        </mesh>
      </group>

      {/* Selected Ring */}
      {isSelected && (
        <mesh position={[0, -0.14, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.0, 1.1, 32]} />
          <meshBasicMaterial color="#00bfa5" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Billboard Overlay */}
      <Html distanceFactor={8} position={[0, 1.8, 0]} center>
        <div className={`p-3 rounded-lg border text-xs whitespace-nowrap shadow-xl transition-all duration-300 ${
          status === 'ERROR' 
            ? 'bg-red-950/90 border-red-500 text-red-200' 
            : 'bg-slate-900/90 border-slate-700 text-slate-200'
        }`}>
          <div className="font-bold flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${
              status === 'RUNNING' ? 'bg-emerald-400' : status === 'ERROR' ? 'bg-red-500' : 'bg-yellow-400'
            }`} />
            Robot Fanuc M-20iB
          </div>
          <div className="mt-1 space-y-0.5 opacity-90">
            <div>Nhiệt độ: <span className="font-mono font-bold text-teal-400">{telemetry.temperature || '--'} °C</span></div>
            <div>Độ rung: <span className="font-mono font-bold text-teal-400">{telemetry.vibration || '--'} mm/s</span></div>
            <div>Tốc độ: <span className="font-mono font-bold text-teal-400">{telemetry.speed || '--'} %</span></div>
          </div>
        </div>
      </Html>
    </group>
  );
}

// 3. Conveyor 3D Mesh Representation
function ConveyorBelt({ position, status, telemetry, onClick, isSelected }) {
  const getColor = () => {
    if (status === 'ERROR') return '#ff1744';
    if (status === 'MAINTENANCE') return '#ffea00';
    if (status === 'RUNNING') return '#00e676';
    return '#90a4ae';
  };

  return (
    <group position={position} onClick={onClick}>
      {/* Belt surface */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.15, 0.9]} />
        <meshStandardMaterial color="#212121" roughness={0.9} />
      </mesh>

      {/* Left Roller Roller */}
      <mesh position={[-1.5, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.9, 16]} />
        <meshStandardMaterial color="#9e9e9e" metalness={0.6} />
      </mesh>

      {/* Right Roller */}
      <mesh position={[1.5, 0, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.9, 16]} />
        <meshStandardMaterial color="#9e9e9e" metalness={0.6} />
      </mesh>

      {/* Legs */}
      <mesh position={[-1.3, -0.3, 0]} castShadow>
        <boxGeometry args={[0.1, 0.6, 0.8]} />
        <meshStandardMaterial color="#424242" />
      </mesh>
      <mesh position={[1.3, -0.3, 0]} castShadow>
        <boxGeometry args={[0.1, 0.6, 0.8]} />
        <meshStandardMaterial color="#424242" />
      </mesh>

      {/* Conveyor Box Item (moving animation mock) */}
      {status === 'RUNNING' && (
        <MovingBox />
      )}

      {/* Selected Indicator */}
      {isSelected && (
        <mesh position={[0, -0.62, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.7, 1.8, 32]} />
          <meshBasicMaterial color="#00bfa5" side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Billboard Overlay */}
      <Html distanceFactor={8} position={[0, 1.2, 0]} center>
        <div className={`p-3 rounded-lg border text-xs whitespace-nowrap shadow-xl transition-all duration-300 ${
          status === 'ERROR' 
            ? 'bg-red-950/90 border-red-500 text-red-200' 
            : 'bg-slate-900/90 border-slate-700 text-slate-200'
        }`}>
          <div className="font-bold flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${
              status === 'RUNNING' ? 'bg-emerald-400' : status === 'ERROR' ? 'bg-red-500' : 'bg-yellow-400'
            }`} />
            Băng chuyền X1
          </div>
          <div className="mt-1 space-y-0.5 opacity-90">
            <div>Tốc độ: <span className="font-mono font-bold text-teal-400">{telemetry.speed || '--'} m/s</span></div>
            <div>Điện năng: <span className="font-mono font-bold text-teal-400">{telemetry.energy || '--'} kW</span></div>
          </div>
        </div>
      </Html>
    </group>
  );
}

// Helper moving box on conveyor belt
function MovingBox() {
  const boxRef = useRef();
  
  useFrame((state) => {
    if (boxRef.current) {
      // Move from -1.3 to 1.3, repeat
      const speed = 0.5;
      const t = (state.clock.getElapsedTime() * speed) % 2.6 - 1.3;
      boxRef.current.position.x = t;
    }
  });

  return (
    <mesh ref={boxRef} position={[-1.3, 0.25, 0]} castShadow>
      <boxGeometry args={[0.4, 0.4, 0.4]} />
      <meshStandardMaterial color="#8d6e63" roughness={0.8} />
    </mesh>
  );
}

// 4. Main 3D Canvas Scene Wrapper
export default function ThreeScene({ assets, selectedAssetId, onSelectAsset }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full flex items-center justify-center text-slate-400 shimmer">
        Đang khởi tạo WebGL 3D Canvas...
      </div>
    );
  }

  // Find asset records by ID to read their status & live telemetry
  const getAssetData = (id) => {
    const asset = assets.find(a => a.id === id);
    return {
      status: asset ? asset.status : 'STOPPED',
      telemetry: asset ? asset.telemetry : {}
    };
  };

  const asset1 = getAssetData(1);
  const asset2 = getAssetData(2);
  const asset3 = getAssetData(3);

  return (
    <div className="w-full h-full">
      <Canvas shadows camera={{ position: [0, 8, 12], fov: 45 }}>
        {/* Lights */}
        <ambientLight intensity={0.6} />
        <directionalLight 
          position={[5, 10, 5]} 
          intensity={1.2} 
          castShadow 
          shadow-mapSize-width={1024} 
          shadow-mapSize-height={1024} 
        />
        <pointLight position={[-5, 5, -5]} intensity={0.5} />

        {/* 3D Floor Grid */}
        <Grid 
          renderOrder={-1} 
          position={[0, -0.01, 0]} 
          args={[30, 30]} 
          cellSize={1} 
          cellThickness={0.8} 
          cellColor="#263238" 
          sectionSize={5} 
          sectionThickness={1.2} 
          sectionColor="#00bfa5" 
          fadeDistance={30} 
        />

        {/* CNC Machine */}
        <CNCMachine 
          position={[-4, 0.2, -2]} 
          status={asset1.status} 
          telemetry={asset1.telemetry} 
          onClick={() => onSelectAsset(1)}
          isSelected={selectedAssetId === 1}
        />

        {/* Robot Arm */}
        <RobotArm 
          position={[0, 0.15, -1]} 
          status={asset2.status} 
          telemetry={asset2.telemetry} 
          onClick={() => onSelectAsset(2)}
          isSelected={selectedAssetId === 2}
        />

        {/* Conveyor Belt */}
        <ConveyorBelt 
          position={[4, 0.4, 2]} 
          status={asset3.status} 
          telemetry={asset3.telemetry} 
          onClick={() => onSelectAsset(3)}
          isSelected={selectedAssetId === 3}
        />

        {/* Scene controls */}
        <OrbitControls 
          enablePan={true} 
          enableZoom={true} 
          maxPolarAngle={Math.PI / 2 - 0.05} // prevent going below floor
          minDistance={3}
          maxDistance={25}
        />
      </Canvas>

      <div className="absolute bottom-4 left-4 glass-card p-2 text-[10px] text-slate-400 pointer-events-none flex gap-4 border border-white/5">
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#00e676]" /> Running</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#ffea00]" /> Maintenance</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#ff1744]" /> Error (Alert)</div>
        <div className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-[#90a4ae]" /> Stopped</div>
      </div>
    </div>
  );
}
