import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { OrbitControls, Environment, Text } from '@react-three/drei';
import { Suspense, useRef, useEffect, useState } from 'react';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import * as THREE from 'three';

// Car model component
function Car({ modelPath, position = [0, 0, 0], scale = 1 }) {
  const [model, setModel] = useState(null);
  const ref = useRef();
  
  useEffect(() => {
    const loader = new GLTFLoader();
    loader.load(modelPath, (gltf) => {
      setModel(gltf.scene);
    });
  }, [modelPath]);

  useFrame((state, delta) => {
    if (ref.current) {
      // Slowly rotate the car
      ref.current.rotation.y += delta * 0.2;
    }
  });

  if (!model) return null;

  return (
    <primitive 
      ref={ref} 
      object={model} 
      position={position} 
      scale={scale} 
    />
  );
}

// Placeholder car using basic geometry
function PlaceholderCar() {
  const meshRef = useRef();
  
  useFrame((state, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group ref={meshRef}>
      {/* Car body */}
      <mesh position={[0, 0.3, 0]}>
        <boxGeometry args={[2, 0.5, 1]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      
      {/* Car roof */}
      <mesh position={[0, 0.7, 0]}>
        <boxGeometry args={[1.5, 0.4, 0.8]} />
        <meshStandardMaterial color="#2563eb" />
      </mesh>
      
      {/* Wheels */}
      <mesh position={[-0.7, 0, 0.5]}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.7, 0, 0.5]}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[-0.7, 0, -0.5]}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[0.7, 0, -0.5]}>
        <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
    </group>
  );
}

// Main viewer component
const CarModelViewer = ({ carModel = null }) => {
  return (
    <div className="w-full h-full">
      <Canvas camera={{ position: [0, 1.5, 5], fov: 50 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        <Suspense fallback={null}>
          {carModel ? (
            <Car modelPath={carModel} position={[0, -0.5, 0]} scale={0.5} />
          ) : (
            <PlaceholderCar />
          )}
        </Suspense>
        
        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
        <Environment preset="warehouse" />
      </Canvas>
    </div>
  );
};

export default CarModelViewer;