import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, Trail, Sparkles, PerspectiveCamera, Stars } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

const GRID_SIZE = 30;
const INITIAL_SPEED = 0.15; // seconds per move

// Helper to get random position
const getRandomPos = (): [number, number, number] => {
  const half = GRID_SIZE / 2;
  return [
    Math.floor(Math.random() * GRID_SIZE) - half,
    0.5,
    Math.floor(Math.random() * GRID_SIZE) - half
  ];
};

const SnakeSegment = ({ position, isHead, skin }: { position: [number, number, number], isHead: boolean, skin: string }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  // Skin materials
  const materialProps = useMemo(() => {
    switch (skin) {
      case 'neon':
        return { color: isHead ? '#00ffcc' : '#0088ff', emissive: isHead ? '#00ffcc' : '#0088ff', emissiveIntensity: 2, toneMapped: false };
      case 'chrome':
        return { color: '#ffffff', metalness: 1, roughness: 0.1 };
      case 'fire':
        return { color: isHead ? '#ffaa00' : '#ff3300', emissive: '#ff3300', emissiveIntensity: 1.5, toneMapped: false };
      case 'holographic':
        return { color: '#ff00ff', transparent: true, opacity: 0.7, wireframe: true };
      case 'glass':
        return { color: '#ffffff', transmission: 1, opacity: 1, roughness: 0, ior: 1.5, thickness: 0.5 };
      default:
        return { color: isHead ? '#00ffcc' : '#0088ff' };
    }
  }, [skin, isHead]);

  return (
    <mesh position={position} ref={meshRef} castShadow receiveShadow>
      <boxGeometry args={[0.9, 0.9, 0.9]} />
      <meshStandardMaterial {...materialProps} />
    </mesh>
  );
};

const Food = ({ position, type = 'normal' }: { position: [number, number, number], type?: string }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.05;
      meshRef.current.position.y = 0.5 + Math.sin(state.clock.elapsedTime * 5) * 0.2;
    }
  });

  return (
    <mesh position={position} ref={meshRef} castShadow>
      <octahedronGeometry args={[0.5, 0]} />
      <meshStandardMaterial color="#ff0055" emissive="#ff0055" emissiveIntensity={2} toneMapped={false} />
      <Sparkles count={20} scale={2} size={2} speed={0.4} color="#ff0055" />
    </mesh>
  );
};

const GameLogic = () => {
  const { status, setStatus, score, setScore, gameOver, difficulty, skin, cameraMode, setActivePowerup } = useStore();
  
  const snakeRef = useRef<[number, number, number][]>([[0, 0.5, 0]]);
  const directionRef = useRef<[number, number, number]>([1, 0, 0]);
  const nextDirectionRef = useRef<[number, number, number]>([1, 0, 0]);
  const foodRef = useRef<[number, number, number]>(getRandomPos());
  
  // Powerups
  const powerupRef = useRef<{ pos: [number, number, number], type: 'speed' | 'slow' | 'shield' | 'magnet' } | null>(null);
  const activePowerupRef = useRef<{ type: 'speed' | 'slow' | 'shield' | 'magnet', expiresAt: number } | null>(null);
  
  // Generate some static obstacles
  const obstaclesRef = useRef<[number, number, number][]>([]);
  
  // Explosions
  const [explosions, setExplosions] = useState<{ id: number, pos: [number, number, number] }[]>([]);
  
  const lastMoveTime = useRef(0);
  
  // Force re-render for UI updates
  const [, setTick] = useState(0);
  
  const { camera } = useThree();

  // Speed based on difficulty and score
  const baseSpeed = useMemo(() => {
    let base = INITIAL_SPEED;
    if (difficulty === 'easy') base = 0.2;
    if (difficulty === 'hard') base = 0.1;
    if (difficulty === 'insane') base = 0.06;
    return Math.max(0.04, base - (score * 0.002));
  }, [difficulty, score]);

  // Controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (status !== 'playing') return;
      
      const [dx, dy, dz] = directionRef.current;
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (dz !== 1) nextDirectionRef.current = [0, 0, -1];
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (dz !== -1) nextDirectionRef.current = [0, 0, 1];
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (dx !== 1) nextDirectionRef.current = [-1, 0, 0];
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (dx !== -1) nextDirectionRef.current = [1, 0, 0];
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status]);

  // Reset game on play
  useEffect(() => {
    if (status === 'playing') {
      snakeRef.current = [[0, 0.5, 0]];
      directionRef.current = [1, 0, 0];
      nextDirectionRef.current = [1, 0, 0];
      foodRef.current = getRandomPos();
      
      // Generate obstacles based on difficulty
      const numObstacles = difficulty === 'easy' ? 0 : difficulty === 'medium' ? 5 : difficulty === 'hard' ? 10 : 20;
      const newObstacles: [number, number, number][] = [];
      for (let i = 0; i < numObstacles; i++) {
        let pos = getRandomPos();
        // Ensure obstacle doesn't spawn on snake or food, or near center
        while (
          (Math.abs(pos[0]) < 3 && Math.abs(pos[2]) < 3) || 
          (pos[0] === foodRef.current[0] && pos[2] === foodRef.current[2]) ||
          newObstacles.some(o => o[0] === pos[0] && o[2] === pos[2])
        ) {
          pos = getRandomPos();
        }
        newObstacles.push(pos);
      }
      obstaclesRef.current = newObstacles;
      
      setScore(0);
      lastMoveTime.current = 0;
      setTick(t => t + 1);
    }
  }, [status, setScore, difficulty]);

  useFrame((state) => {
    if (status !== 'playing') return;

    const snake = snakeRef.current;
    const head = snake[0];

    // Camera follow logic
    if (cameraMode === 'follow') {
      const targetPos = new THREE.Vector3(head[0], 15, head[2] + 15);
      camera.position.lerp(targetPos, 0.1);
      camera.lookAt(head[0], 0, head[2]);
    } else if (cameraMode === 'topdown') {
      camera.position.lerp(new THREE.Vector3(0, 35, 0), 0.05);
      camera.lookAt(0, 0, 0);
    } else {
      // Cinematic
      const time = state.clock.elapsedTime;
      camera.position.lerp(new THREE.Vector3(Math.sin(time * 0.2) * 20, 15, Math.cos(time * 0.2) * 20), 0.02);
      camera.lookAt(0, 0, 0);
    }

    let currentSpeed = baseSpeed;
    if (activePowerupRef.current?.type === 'speed') currentSpeed *= 0.5;
    if (activePowerupRef.current?.type === 'slow') currentSpeed *= 1.5;

    if (state.clock.elapsedTime - lastMoveTime.current > currentSpeed) {
      lastMoveTime.current = state.clock.elapsedTime;
      
      directionRef.current = nextDirectionRef.current;
      const currentDir = directionRef.current;
      
      const newHead: [number, number, number] = [
        head[0] + currentDir[0],
        0.5,
        head[2] + currentDir[2]
      ];

      const hasShield = activePowerupRef.current?.type === 'shield';

      // Wall collision
      const half = Math.floor(GRID_SIZE / 2);
      if (
        newHead[0] < -half || newHead[0] > half ||
        newHead[2] < -half || newHead[2] > half
      ) {
        if (hasShield) {
          // Bounce off wall
          nextDirectionRef.current = [-currentDir[0], 0, -currentDir[2]];
          activePowerupRef.current = null; // consume shield
          setActivePowerup(null);
          return;
        } else {
          gameOver();
          return;
        }
      }

      // Self collision
      if (snake.some(segment => segment[0] === newHead[0] && segment[2] === newHead[2])) {
        if (hasShield) {
          activePowerupRef.current = null;
          setActivePowerup(null);
        } else {
          gameOver();
          return;
        }
      }
      
      // Obstacle collision
      if (obstaclesRef.current.some(obs => obs[0] === newHead[0] && obs[2] === newHead[2])) {
        if (hasShield) {
          activePowerupRef.current = null;
          setActivePowerup(null);
        } else {
          gameOver();
          return;
        }
      }

      const newSnake = [newHead, ...snake];

      // Food collision
      const food = foodRef.current;
      if (newHead[0] === food[0] && newHead[2] === food[2]) {
        setScore(s => s + 10);
        
        // Trigger explosion
        const expId = Date.now();
        setExplosions(prev => [...prev, { id: expId, pos: [...food] as [number, number, number] }]);
        setTimeout(() => {
          setExplosions(prev => prev.filter(e => e.id !== expId));
        }, 1000);

        foodRef.current = getRandomPos();
        
        // Randomly spawn powerup (20% chance)
        if (!powerupRef.current && Math.random() < 0.2) {
          const types: ('speed' | 'slow' | 'shield' | 'magnet')[] = ['speed', 'slow', 'shield', 'magnet'];
          powerupRef.current = {
            pos: getRandomPos(),
            type: types[Math.floor(Math.random() * types.length)]
          };
        }
        // Keep the tail (grow)
      } else {
        newSnake.pop(); // Remove tail
      }

      // Powerup collision
      const pUp = powerupRef.current;
      if (pUp && newHead[0] === pUp.pos[0] && newHead[2] === pUp.pos[2]) {
        activePowerupRef.current = { type: pUp.type, expiresAt: state.clock.elapsedTime + 10 }; // 10 seconds duration
        powerupRef.current = null;
        setActivePowerup(pUp.type);
      }

      // Magnet logic
      if (activePowerupRef.current?.type === 'magnet') {
        const dx = foodRef.current[0] - newHead[0];
        const dz = foodRef.current[2] - newHead[2];
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist < 5) {
          // Pull food towards snake
          if (Math.random() < 0.5) {
            foodRef.current[0] -= Math.sign(dx);
          } else {
            foodRef.current[2] -= Math.sign(dz);
          }
        }
      }

      // Check powerup expiration
      if (activePowerupRef.current && state.clock.elapsedTime > activePowerupRef.current.expiresAt) {
        activePowerupRef.current = null;
        setActivePowerup(null);
      }

      snakeRef.current = newSnake;
      setTick(t => t + 1); // Trigger re-render for snake segments
    }
  });

  return (
    <group>
      {snakeRef.current.map((segment, index) => (
        <SnakeSegment key={`${index}-${segment[0]}-${segment[2]}`} position={segment} isHead={index === 0} skin={skin} />
      ))}
      <Food position={foodRef.current} />
      {obstaclesRef.current.map((obs, i) => (
        <mesh key={`obs-${i}`} position={obs} castShadow receiveShadow>
          <boxGeometry args={[0.9, 0.9, 0.9]} />
          <meshStandardMaterial color="#ff0000" metalness={0.8} roughness={0.2} />
        </mesh>
      ))}
      {powerupRef.current && (
        <mesh position={powerupRef.current.pos} castShadow>
          <octahedronGeometry args={[0.4, 1]} />
          <meshStandardMaterial 
            color={
              powerupRef.current.type === 'speed' ? '#00ffff' : 
              powerupRef.current.type === 'slow' ? '#ffff00' : 
              powerupRef.current.type === 'shield' ? '#00ff00' : '#ff00ff'
            } 
            emissive={
              powerupRef.current.type === 'speed' ? '#00ffff' : 
              powerupRef.current.type === 'slow' ? '#ffff00' : 
              powerupRef.current.type === 'shield' ? '#00ff00' : '#ff00ff'
            }
            emissiveIntensity={2} 
            toneMapped={false} 
          />
          <Sparkles count={10} scale={1.5} size={2} speed={0.4} color="#ffffff" />
        </mesh>
      )}
      {explosions.map(exp => (
        <Sparkles key={`exp-${exp.id}`} position={exp.pos} count={50} scale={3} size={4} speed={2} color="#ff0055" />
      ))}
    </group>
  );
};

const MapEnvironment = () => {
  const { mapTheme, status } = useStore();
  const gridRef = useRef<THREE.GridHelper>(null);
  
  useFrame((state) => {
    if (status === 'playing' && gridRef.current) {
      // Fake beat detection pulse
      const pulse = Math.sin(state.clock.elapsedTime * 8) * 0.5 + 0.5;
      gridRef.current.position.y = 0.01 + pulse * 0.05;
    }
  });
  
  return (
    <group>
      {/* Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[GRID_SIZE, GRID_SIZE]} />
        <meshStandardMaterial 
          color={mapTheme === 'cyberpunk' ? '#0a0a1a' : mapTheme === 'nature' ? '#1a3a1a' : '#111'} 
          roughness={0.8}
          metalness={0.2}
          transparent
          opacity={0.6}
        />
      </mesh>
      
      {/* Grid lines */}
      <gridHelper ref={gridRef} args={[GRID_SIZE, GRID_SIZE, mapTheme === 'cyberpunk' ? '#ff00ff' : '#444', mapTheme === 'cyberpunk' ? '#00ffff' : '#222']} position={[0, 0.01, 0]} />
      
      {/* Walls */}
      <mesh position={[0, 1, -GRID_SIZE/2 - 0.5]} receiveShadow>
        <boxGeometry args={[GRID_SIZE + 2, 2, 1]} />
        <meshStandardMaterial color="#333" transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 1, GRID_SIZE/2 + 0.5]} receiveShadow>
        <boxGeometry args={[GRID_SIZE + 2, 2, 1]} />
        <meshStandardMaterial color="#333" transparent opacity={0.5} />
      </mesh>
      <mesh position={[-GRID_SIZE/2 - 0.5, 1, 0]} receiveShadow>
        <boxGeometry args={[1, 2, GRID_SIZE + 2]} />
        <meshStandardMaterial color="#333" transparent opacity={0.5} />
      </mesh>
      <mesh position={[GRID_SIZE/2 + 0.5, 1, 0]} receiveShadow>
        <boxGeometry args={[1, 2, GRID_SIZE + 2]} />
        <meshStandardMaterial color="#333" transparent opacity={0.5} />
      </mesh>

      {/* Lighting & Effects based on theme */}
      {mapTheme === 'cyberpunk' && (
        <>
          <ambientLight intensity={0.2} />
          <pointLight position={[0, 10, 0]} intensity={2} color="#ff00ff" />
          <Stars radius={50} depth={50} count={2000} factor={4} saturation={1} fade speed={1} />
        </>
      )}
      {mapTheme === 'nature' && (
        <>
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 20, 10]} intensity={1.5} castShadow />
          <Environment preset="forest" />
        </>
      )}
      {mapTheme === 'futuristic' && (
        <>
          <ambientLight intensity={0.3} />
          <spotLight position={[0, 20, 0]} angle={0.5} penumbra={1} intensity={2} castShadow />
          <Environment preset="city" />
        </>
      )}
      {mapTheme === 'retro' && (
        <>
          <ambientLight intensity={0.8} />
          <directionalLight position={[5, 10, 5]} intensity={1} />
        </>
      )}
    </group>
  );
};

export default function SnakeGame() {
  const { mapTheme } = useStore();
  
  return (
    <div className="w-full h-full absolute inset-0 -z-10 bg-transparent">
      <Canvas shadows camera={{ position: [0, 20, 20], fov: 50 }}>
        <GameLogic />
        <MapEnvironment />
        <ContactShadows position={[0, 0.02, 0]} opacity={0.4} scale={40} blur={2} far={10} />
        
        <EffectComposer>
          <Bloom luminanceThreshold={0.2} mipmapBlur intensity={1.5} />
          {mapTheme === 'cyberpunk' && (
            <>
              <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={new THREE.Vector2(0.002, 0.002)} />
              <Noise opacity={0.1} />
            </>
          )}
        </EffectComposer>
      </Canvas>
    </div>
  );
}
