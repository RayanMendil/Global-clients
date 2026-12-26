import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { geoEquirectangular, geoGraticule10, geoPath } from "d3-geo";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import worldData from "world-atlas/countries-110m.json";

import { CITIES } from "@/data/cities";

export type GlobeFocus = { lat: number; lng: number };
export type GlobeApi = { zoomIn: () => void; zoomOut: () => void; reset: () => void };

type Props = {
  focus: GlobeFocus | null;
  apiRef?: RefObject<GlobeApi | null>;
};

// Ajustes de sensación del globo.
const MIN_DISTANCE = 1.35;
const MAX_DISTANCE = 4.4;
const HOME_DISTANCE = 3.7;
// Al elegir un lugar el globo gira hacia él sin acercarse, para verse siempre entero.
const FOCUS_DISTANCE = 3.7;
const ZOOM_STEP = 0.72;
const FLY_RATE = 3.2;
const AUTO_ROTATE_SPEED = 0.45;

function latLngToVector(lat: number, lng: number, radius = 1): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function buildEarthTexture(): THREE.CanvasTexture {
  const width = 4096;
  const height = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D no disponible");

  const ocean = ctx.createLinearGradient(0, 0, 0, height);
  ocean.addColorStop(0, "#3d8bff");
  ocean.addColorStop(0.5, "#1a5cff");
  ocean.addColorStop(1, "#0f43d6");
  ctx.fillStyle = ocean;
  ctx.fillRect(0, 0, width, height);

  const topology = worldData as unknown as Topology;
  const countries = topology.objects["countries"] as GeometryCollection;
  const projection = geoEquirectangular().fitSize([width, height], { type: "Sphere" });
  const path = geoPath(projection, ctx);

  ctx.beginPath();
  path(geoGraticule10());
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  path(feature(topology, countries));
  ctx.fillStyle = "#d9e8ff";
  ctx.fill();

  ctx.beginPath();
  path(mesh(topology, countries));
  ctx.strokeStyle = "rgba(26,92,255,0.45)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

const ATMOSPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const ATMOSPHERE_FRAGMENT = /* glsl */ `
  varying vec3 vNormal;
  uniform vec3 glowColor;
  void main() {
    float t = clamp(-vNormal.z / 0.56, 0.0, 1.0);
    gl_FragColor = vec4(glowColor, pow(t, 2.6) * 0.55);
  }
`;

function Earth() {
  const texture = useMemo(() => buildEarthTexture(), []);
  const uniforms = useMemo(() => ({ glowColor: { value: new THREE.Color("#3d8bff") } }), []);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <>
      <mesh>
        <sphereGeometry args={[1, 96, 96]} />
        <meshStandardMaterial map={texture} roughness={0.85} metalness={0} />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.2, 64, 64]} />
        <shaderMaterial
          vertexShader={ATMOSPHERE_VERTEX}
          fragmentShader={ATMOSPHERE_FRAGMENT}
          uniforms={uniforms}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function CityDots() {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const instanced = ref.current;
    if (!instanced) return;
    const matrix = new THREE.Matrix4();
    CITIES.forEach((city, index) => {
      matrix.setPosition(latLngToVector(city.lat, city.lng, 1.002));
      instanced.setMatrixAt(index, matrix);
    });
    instanced.instanceMatrix.needsUpdate = true;
  }, []);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, CITIES.length]}>
      <sphereGeometry args={[0.0065, 10, 10]} />
      <meshBasicMaterial color="#0b2a8a" />
    </instancedMesh>
  );
}

function FocusMarker({ focus }: { focus: GlobeFocus }) {
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const ringMaterial = useRef<THREE.MeshBasicMaterial>(null);

  useLayoutEffect(() => {
    const g = group.current;
    if (!g) return;
    const position = latLngToVector(focus.lat, focus.lng, 1.006);
    g.position.copy(position);
    g.lookAt(position.clone().multiplyScalar(2));
  }, [focus.lat, focus.lng]);

  useFrame(({ clock, camera }) => {
    // El marcador se encoge al acercarse para no tapar la ciudad.
    group.current?.scale.setScalar(
      THREE.MathUtils.clamp((camera.position.length() - 1) / 2.4, 0.2, 1),
    );
    const phase = (clock.elapsedTime * 0.7) % 1;
    ring.current?.scale.setScalar(1 + phase * 2.6);
    if (ringMaterial.current) ringMaterial.current.opacity = 0.85 * (1 - phase);
  });

  return (
    <group ref={group}>
      <mesh>
        <circleGeometry args={[0.03, 32]} />
        <meshBasicMaterial color="#0b2a8a" />
      </mesh>
      <mesh position={[0, 0, 0.001]}>
        <circleGeometry args={[0.018, 32]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh ref={ring} position={[0, 0, 0.002]}>
        <ringGeometry args={[0.03, 0.038, 48]} />
        <meshBasicMaterial ref={ringMaterial} color="#0b2a8a" transparent depthWrite={false} />
      </mesh>
    </group>
  );
}

function Rig({ focus, apiRef, onReady }: Props & { onReady: () => void }) {
  const camera = useThree((state) => state.camera);
  // En lienzos más altos que anchos se aleja la cámara para que el globo quepa entero.
  const fit = useThree((state) => Math.max(1, state.size.height / Math.max(1, state.size.width)));
  const appliedFit = useRef(1);
  const controls = useRef<OrbitControlsImpl>(null);
  const light = useRef<THREE.DirectionalLight>(null);
  const flyDirection = useRef<THREE.Vector3 | null>(null);
  const flyDistance = useRef<number | null>(null);
  const frames = useRef(0);
  const scratch = useMemo(() => new THREE.Vector3(), []);
  const [autoRotate, setAutoRotate] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce && !focus) setAutoRotate(true);
    // Solo al montar: después manda la interacción de la persona.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    camera.position.setLength((camera.position.length() / appliedFit.current) * fit);
    if (flyDistance.current !== null) flyDistance.current = (flyDistance.current / appliedFit.current) * fit;
    appliedFit.current = fit;
  }, [camera, fit]);

  useEffect(() => {
    if (!focus) return;
    flyDirection.current = latLngToVector(focus.lat, focus.lng).normalize();
    flyDistance.current = FOCUS_DISTANCE * fit;
    setAutoRotate(false);
    // "fit" solo ajusta la distancia; no debe relanzar el vuelo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focus]);

  useEffect(() => {
    if (!apiRef) return;
    const zoom = (factor: number) => {
      const current = flyDistance.current ?? camera.position.length();
      flyDistance.current = THREE.MathUtils.clamp(current * factor, MIN_DISTANCE, MAX_DISTANCE * fit);
    };
    apiRef.current = {
      zoomIn: () => zoom(ZOOM_STEP),
      zoomOut: () => zoom(1 / ZOOM_STEP),
      reset: () => {
        flyDistance.current = HOME_DISTANCE * fit;
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, camera, fit]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const ease = 1 - Math.exp(-FLY_RATE * delta);
    let distance = camera.position.length();

    if (flyDirection.current || flyDistance.current !== null) {
      scratch.copy(camera.position).normalize();
      if (flyDirection.current) {
        scratch.lerp(flyDirection.current, ease).normalize();
        if (scratch.angleTo(flyDirection.current) < 0.002) flyDirection.current = null;
      }
      if (flyDistance.current !== null) {
        distance = THREE.MathUtils.lerp(distance, flyDistance.current, ease);
        if (Math.abs(distance - flyDistance.current) < 0.002) flyDistance.current = null;
      }
      camera.position.copy(scratch).multiplyScalar(distance);
    }

    const orbit = controls.current;
    if (orbit) {
      // Girar más despacio cuanto más cerca, para que el arrastre siga al dedo.
      orbit.rotateSpeed = THREE.MathUtils.clamp(((distance - 1) / 2.5) * 0.7, 0.08, 0.7);
      orbit.update();
    }
    light.current?.position.copy(camera.position).add(scratch.set(-1.5, 2, 0.5));

    frames.current += 1;
    if (frames.current === 2) onReady();
  });

  return (
    <>
      <ambientLight intensity={2.1} />
      <directionalLight ref={light} intensity={1.3} />
      <OrbitControls
        ref={controls}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        minDistance={MIN_DISTANCE}
        maxDistance={MAX_DISTANCE * fit}
        zoomSpeed={0.7}
        autoRotate={autoRotate}
        autoRotateSpeed={AUTO_ROTATE_SPEED}
        onStart={() => {
          flyDirection.current = null;
          flyDistance.current = null;
          setAutoRotate(false);
        }}
      />
    </>
  );
}

export default function GlobeScene({ focus, apiRef }: Props) {
  const [ready, setReady] = useState(false);
  const initialPosition = useMemo(() => {
    const start = focus ?? { lat: 28, lng: -8 };
    return latLngToVector(start.lat, start.lng, HOME_DISTANCE).toArray();
    // Solo la posición inicial de la cámara.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="size-full"
      data-scene-ready={ready ? "true" : undefined}
      data-testid="globo-3d"
      aria-label="Globo terráqueo 3D interactivo. Arrastra para girar y usa la rueda o pellizca para ampliar."
      role="img"
    >
      <Canvas
        flat
        dpr={[1, 1.75]}
        camera={{ position: initialPosition, fov: 36, near: 0.1, far: 20 }}
        gl={{ antialias: true, alpha: true }}
        style={{ touchAction: "none", cursor: "grab" }}
      >
        <Earth />
        <CityDots />
        {focus ? <FocusMarker focus={focus} /> : null}
        <Rig focus={focus} {...(apiRef ? { apiRef } : {})} onReady={() => setReady(true)} />
      </Canvas>
    </div>
  );
}
