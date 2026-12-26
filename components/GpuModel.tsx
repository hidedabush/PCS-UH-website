"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useAnimations, useGLTF } from "@react-three/drei";
import { type MotionValue, useMotionValueEvent } from "framer-motion";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { usePrefersReducedMotion, useIsMobile, useTabVisible } from "@/lib/hooks";

const MODEL_URL = "/models/geforce_rtx_4090_founders_edition.glb";

/** World length the card's longest side is normalized to. Only meaningful
 *  relative to the camera below; use a pose's `width` to resize the card. */
const CARD_LENGTH = 320;
/** A long lens from far away: little perspective distortion, so the card
 *  reads like product photography rather than a game asset. */
const CAMERA_DISTANCE = 1100;
const CAMERA_FOV = 22;

// ---------------------------------------------------------------------
// CHOREOGRAPHY — one pose per homepage section, in page order:
// [hero, mission, offer, github, join, footer]. Sections are matched up by their
// `data-stage` attribute (see lib/home-stage.tsx).
//
// With no rotation the card lies flat to the camera: length left-right,
// front fan facing the viewer, PCIe edge down.
// ---------------------------------------------------------------------
type Pose = {
  /** radians: pitch, turn, roll */
  rotation: [number, number, number];
  /** center of the card as a fraction of the screen, from the middle:
   *  0.25 is halfway to the right (or top) edge */
  at: [number, number];
  /** the card's length as a fraction of screen width… */
  width: number;
  /** …but never more than this fraction of screen height */
  maxHeight: number;
  /** extra rotation applied while scrolling through the section */
  turn: [number, number, number];
  /** separation at the start and end of the section; the hero's comes from
   *  the visitor's slider instead */
  apart: [number, number];
};

const DESKTOP: Pose[] = [
  { rotation: [0.42, -0.95, 0.16], at: [0.125, 0.015], width: 0.47, maxHeight: 0.84, turn: [0, 0, 0], apart: [1, 1] },
  { rotation: [0.2, 0.5, -0.1], at: [-0.265, 0], width: 0.44, maxHeight: 0.9, turn: [0, 0.35, 0], apart: [0, 0] },
  // Lying down and seen from above, so the layers lift off into a tower.
  { rotation: [-0.95, 0.05, 0.5], at: [0.265, 0], width: 0.38, maxHeight: 0.62, turn: [-0.15, 0, 0.6], apart: [0, 1] },
  { rotation: [-0.12, 0.32, 0.06], at: [0.24, -0.21], width: 0.41, maxHeight: 0.72, turn: [0, 0.2, 0], apart: [0, 0] },
  { rotation: [0.24, -0.5, 0.2], at: [0.24, 0.25], width: 0.37, maxHeight: 0.55, turn: [0, 0.3, 0], apart: [0, 0] },
  { rotation: [0.24, -0.1, 0.2], at: [0.24, 1.6], width: 0.37, maxHeight: 0.55, turn: [0, 0, 0], apart: [0, 0] },
];

/** Portrait screens: the card owns the top half and copy scrolls up over a
 *  dimmed version of it, so every pose sits high and centered. */
const MOBILE: Pose[] = [
  { rotation: [0.5, -0.85, 0.5], at: [0, 0.17], width: 0.62, maxHeight: 0.4, turn: [0, 0, 0], apart: [1, 1] },
  { rotation: [0.25, 0.45, -0.25], at: [0, 0.2], width: 0.95, maxHeight: 0.5, turn: [0, 0.35, 0], apart: [0, 0] },
  { rotation: [-0.95, 0.05, 0.5], at: [0, 0.19], width: 0.72, maxHeight: 0.4, turn: [-0.15, 0, 0.6], apart: [0.25, 1] },
  { rotation: [0.1, 0.35, 0.15], at: [0, 0.2], width: 0.95, maxHeight: 0.5, turn: [0, 0.2, 0], apart: [0, 0] },
  { rotation: [0.3, -0.5, 0.35], at: [0, 0.2], width: 0.9, maxHeight: 0.5, turn: [0, 0.3, 0], apart: [0, 0] },
  { rotation: [0.3, -0.2, 0.35], at: [0, 1.6], width: 0.9, maxHeight: 0.5, turn: [0, 0, 0], apart: [0, 0] },
];

// ---------------------------------------------------------------------
// EXPLODED VIEW — how far each part of the GLB travels from its authored
// position, in the model's own units (the card is ~30,500 long and ~5,500
// thick). x runs along the length, y through the thickness (+ is the front
// fan's side), z down toward the PCIe edge. The order front to back is the
// card's real stacking order. `lead` makes outer parts leave first.
// ---------------------------------------------------------------------
type PartMove = { offset: [number, number, number]; lead: number };
const PARTS: Record<string, PartMove> = {
  Fan_Front: { offset: [0, 15500, 0], lead: 1 },
  Metal_Case: { offset: [0, 9000, 0], lead: 0.7 },
  Fan_Holders: { offset: [0, 3600, 0], lead: 0.35 },
  Radiator: { offset: [0, -1200, 0], lead: 0 },
  VRM: { offset: [0, -5600, 0], lead: 0.3 },
  PCB: { offset: [0, -8200, 0], lead: 0.45 },
  Ports: { offset: [-2200, -8200, 0], lead: 0.55 },
  Pin_Connector: { offset: [0, -8200, -3200], lead: 0.55 },
  Plastic_Cover: { offset: [0, -11600, 0], lead: 0.75 },
  Fan_Back: { offset: [0, -16000, 0], lead: 1 },
  IO_Plate: { offset: [-7000, 0, 0], lead: 0.85 },
};

/** Callouts drawn over the exploded card. `ScrollGpuScene` renders one
 *  element per entry; GpuCard positions them every frame. */
export type Callout = {
  part: string;
  label: string;
  /** where on the part the leader starts: along its length (-1 = bracket end,
   *  1 = far end) and up its face (-1 = PCIe edge, 1 = top edge) */
  at: [number, number];
  /** screen height the label sits at, 0 = top, 1 = bottom */
  rail: number;
  /** same, on small screens; left out, the callout is desktop-only */
  mobileRail?: number;
};

/** Rotates the GLB's authored orientation to the flat pose described above. */
const TO_FLAT = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().set(0, -1, 0, 0, 0, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0, 1)
);

export type GpuSceneProps = {
  stage: MotionValue<number>;
  within: MotionValue<number>;
  separation: MotionValue<number>;
  callouts: Callout[];
  /** the callout elements, in the same order as `callouts` */
  calloutRefs: React.RefObject<(HTMLDivElement | null)[]>;
  /** called once the model has loaded and is on screen */
  onReady: () => void;
};

const { lerp, clamp } = THREE.MathUtils;

/** The card's target pose for the current scroll position. */
function samplePose(
  { stage, within, separation }: Pick<GpuSceneProps, "stage" | "within" | "separation">,
  view: { width: number; height: number },
  mobile: boolean
) {
  const poses = mobile ? MOBILE : DESKTOP;
  const s = clamp(stage.get(), 0, poses.length - 1);
  const i = Math.floor(s);
  const blend = s - i;

  const at = (index: number, progress: number) => {
    const p = poses[index];
    const apart = index === 0 ? separation.get() : lerp(p.apart[0], p.apart[1], progress);
    return {
      rotX: p.rotation[0] + p.turn[0] * progress,
      rotY: p.rotation[1] + p.turn[1] * progress,
      rotZ: p.rotation[2] + p.turn[2] * progress,
      x: p.at[0] * view.width,
      y: p.at[1] * view.height,
      scale: Math.min(p.width * view.width, p.maxHeight * view.height) / CARD_LENGTH,
      apart,
    };
  };

  const from = at(i, within.get());
  if (blend === 0) return from;
  const to = at(i + 1, 0);
  return {
    rotX: lerp(from.rotX, to.rotX, blend),
    rotY: lerp(from.rotY, to.rotY, blend),
    rotZ: lerp(from.rotZ, to.rotZ, blend),
    x: lerp(from.x, to.x, blend),
    y: lerp(from.y, to.y, blend),
    scale: lerp(from.scale, to.scale, blend),
    apart: lerp(from.apart, to.apart, blend),
  };
}

/** Converts a smoothing factor tuned per frame at 60fps into one for this
 *  frame's actual duration, so motion looks the same at 60Hz and 120Hz. */
function smoothing(perFrame: number, delta: number) {
  return 1 - Math.pow(1 - perFrame, delta * 60);
}

/** Visible world size at the card's depth. */
function viewSize(size: { width: number; height: number }) {
  const height = 2 * CAMERA_DISTANCE * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV / 2));
  return { width: height * (size.width / Math.max(size.height, 1)), height };
}

/**
 * Generates studio reflections locally (no network HDR needed) so the
 * card's metals and plastics read as a premium product render.
 */
function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const envMap = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    scene.environment = envMap;
    return () => {
      scene.environment = null;
      envMap.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** In "demand" frameloop mode (reduced motion or a hidden tab) nothing
 *  re-renders on its own, so nudge one frame whenever an input changes. */
function Invalidator({
  paused,
  stage,
  within,
  separation,
}: { paused: boolean } & Pick<GpuSceneProps, "stage" | "within" | "separation">) {
  const { invalidate } = useThree();
  const nudge = () => {
    if (paused) invalidate();
  };
  useMotionValueEvent(stage, "change", nudge);
  useMotionValueEvent(within, "change", nudge);
  useMotionValueEvent(separation, "change", nudge);
  return null;
}

/** Overcast daylight: a broad cool key from high left, a hard rim from
 *  behind to lift the dark metal off the clouds, and a low blue fill. */
function Lighting({ shadows }: { shadows: boolean }) {
  return (
    <>
      <directionalLight
        position={[-320, 420, 420]}
        intensity={4.2}
        color="#eef5f9"
        castShadow={shadows}
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0008}
        shadow-normalBias={0.6}
        shadow-camera-left={-280}
        shadow-camera-right={280}
        shadow-camera-top={280}
        shadow-camera-bottom={-280}
        shadow-camera-near={50}
        shadow-camera-far={1200}
      />
      <directionalLight position={[380, 260, -300]} intensity={5} color="#dcebf3" />
      <directionalLight position={[420, 160, 520]} intensity={2} color="#c9dbe4" />
      <directionalLight position={[300, -260, 260]} intensity={0.9} color="#8daab8" />
      <ambientLight intensity={0.5} color="#a9bfca" />
    </>
  );
}

type Part = PartMove & { node: THREE.Object3D; home: THREE.Vector3 };

/** Loads the GLB, normalizes it, and drives its pose, its exploded view and
 *  the callouts that name its parts. */
function GpuCard({
  paused,
  mobile,
  stage,
  within,
  separation,
  callouts,
  calloutRefs,
  onReady,
}: GpuSceneProps & { paused: boolean; mobile: boolean }) {
  const group = useRef<THREE.Group>(null);
  const apart = useRef(0);
  const { scene, animations } = useGLTF(MODEL_URL);
  const { actions } = useAnimations(animations, scene);
  const { size, camera } = useThree();

  // Mounts only after the model has loaded (it suspends until then).
  useEffect(() => onReady(), [onReady]);

  // The GLB's built-in clip rotates only Fan_Back and Fan_Front around their
  // authored axes. It never touches position, so the fans can spin while the
  // exploded view moves them.
  useEffect(() => {
    const fanAction = actions["Takeoff Mode"];
    if (!fanAction || paused) return;
    fanAction.timeScale = 0.35;
    fanAction.reset().play();
    return () => {
      fanAction.stop();
    };
  }, [actions, paused]);

  // Fit the model to CARD_LENGTH, center it, and finish its materials.
  //
  // This mutates the GLTF in place, and `useGLTF` hands the SAME cached
  // `scene` to every mount (navigating back to "/", Fast Refresh,
  // StrictMode), so each step has to be idempotent: authored values are
  // stashed in userData once and always restored before measuring.
  const parts = useMemo(() => {
    const found: Part[] = [];
    for (const [name, move] of Object.entries(PARTS)) {
      const node = scene.getObjectByName(name);
      if (!node) continue;
      const store = node.userData as { home?: THREE.Vector3 };
      const home = store.home ?? (store.home = node.position.clone());
      node.position.copy(home);
      found.push({ ...move, node, home });
    }

    scene.scale.setScalar(1);
    scene.position.set(0, 0, 0);
    scene.updateMatrixWorld(true);
    const dims = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3());
    scene.scale.setScalar(CARD_LENGTH / (Math.max(dims.x, dims.y, dims.z) || 1));
    scene.updateMatrixWorld(true);
    scene.position.sub(
      new THREE.Box3().setFromObject(scene).getCenter(new THREE.Vector3())
    );

    scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      obj.castShadow = true;
      obj.receiveShadow = true;
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of materials) {
        if (mat instanceof THREE.MeshStandardMaterial) {
          const store = mat.userData as { baseRoughness?: number };
          const base = store.baseRoughness ?? (store.baseRoughness = mat.roughness);
          mat.envMapIntensity = 2.2;
          mat.roughness = Math.max(0.16, base * 0.7);
          mat.needsUpdate = true;
        }
      }
    });
    return found;
  }, [scene]);

  // Leader start points, in each part's own space.
  const anchors = useMemo(
    () =>
      callouts.map((callout) => {
        const node = scene.getObjectByName(callout.part);
        if (!node) return null;
        node.updateWorldMatrix(true, true);
        const toLocal = node.matrixWorld.clone().invert();
        const box = new THREE.Box3();
        node.traverse((obj) => {
          if (!(obj instanceof THREE.Mesh)) return;
          obj.geometry.computeBoundingBox();
          box.union(
            (obj.geometry.boundingBox as THREE.Box3)
              .clone()
              .applyMatrix4(obj.matrixWorld)
              .applyMatrix4(toLocal)
          );
        });
        const start = box.getCenter(new THREE.Vector3());
        const half = box.getSize(new THREE.Vector3()).multiplyScalar(0.5);
        start.x += half.x * callout.at[0];
        start.y += half.y * callout.at[1];
        return { node, start };
      }),
    [callouts, scene]
  );

  const applyParts = (amount: number) => {
    for (const { node, home, offset, lead } of parts) {
      // Outer parts start first and finish first; the core follows.
      const t = clamp(amount * 1.5 - (1 - lead) * 0.5, 0, 1);
      const eased = t * t * (3 - 2 * t);
      node.position.set(
        home.x + offset[0] * eased,
        home.y + offset[1] * eased,
        home.z + offset[2] * eased
      );
    }
  };

  const point = useRef(new THREE.Vector3());
  const placeCallouts = () => {
    const inHero = 1 - clamp(stage.get() * 3, 0, 1);
    const shown = clamp((apart.current - 0.72) / 0.28, 0, 1) * inHero;
    anchors.forEach((anchor, i) => {
      const el = calloutRefs.current?.[i];
      if (!el) return;
      el.style.opacity = String(anchor ? shown : 0);
      if (!anchor || shown === 0) return;
      const p = point.current.copy(anchor.start);
      anchor.node.localToWorld(p).project(camera);
      const x = ((p.x + 1) / 2) * size.width;
      const y = ((1 - p.y) / 2) * size.height;
      const { rail, mobileRail } = callouts[i];
      const length = ((mobile && mobileRail) || rail) * size.height - y;
      const [dot, line, label] = el.children as unknown as HTMLElement[];
      dot.style.transform = `translate3d(${x - 2}px, ${y - 2}px, 0)`;
      line.style.transform = `translate3d(${x}px, ${y}px, 0) scaleY(${length})`;
      // Near the right edge the label hangs on the leader's other side.
      const flip = x > size.width - 100 ? " translateX(calc(-100% - 16px))" : "";
      label.style.transform = `translate3d(${x + 8}px, ${y + length - (length < 0 ? 0 : 13)}px, 0)${flip}`;
    });
  };

  // Snap to the scroll-dictated pose before first paint, so a remount or a
  // reload halfway down the page doesn't visibly fly into position.
  useLayoutEffect(() => {
    const card = group.current;
    if (!card) return;
    const pose = samplePose({ stage, within, separation }, viewSize(size), mobile);
    card.rotation.set(pose.rotX, pose.rotY, pose.rotZ);
    card.position.set(pose.x, pose.y, 0);
    card.scale.setScalar(pose.scale);
  }, [mobile, size, stage, within, separation]);

  useFrame((state, delta) => {
    const card = group.current;
    if (!card) return;
    const pose = samplePose({ stage, within, separation }, viewSize(size), mobile);

    if (paused) {
      card.rotation.set(pose.rotX, pose.rotY, pose.rotZ);
      card.position.set(pose.x, pose.y, 0);
      card.scale.setScalar(pose.scale);
      apart.current = pose.apart;
    } else {
      // Slow mismatched sines: the card hangs in the air rather than looping.
      const clock = state.clock.elapsedTime;
      const swayY = Math.sin(clock * 0.16) * 0.045 + Math.sin(clock * 0.37 + 1.3) * 0.015;
      const swayX = Math.cos(clock * 0.12) * 0.02;
      const pointerTurn = mobile ? 0 : state.pointer.x * 0.07;
      const pointerPitch = mobile ? 0 : state.pointer.y * -0.05;

      const turn = smoothing(0.06, delta);
      const drift = smoothing(0.06, delta);
      card.rotation.set(
        lerp(card.rotation.x, pose.rotX + swayX + pointerPitch, turn),
        lerp(card.rotation.y, pose.rotY + swayY + pointerTurn, turn),
        lerp(card.rotation.z, pose.rotZ, turn)
      );
      card.position.set(
        lerp(card.position.x, pose.x, drift),
        lerp(card.position.y, pose.y, drift),
        0
      );
      card.scale.setScalar(lerp(card.scale.x, pose.scale, drift));
      apart.current = lerp(apart.current, pose.apart, smoothing(0.1, delta));
    }

    applyParts(apart.current);
    card.updateWorldMatrix(true, true);
    placeCallouts();
  });

  return (
    <group ref={group}>
      <group quaternion={TO_FLAT}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

export default function GpuModel({
  className,
  ...scene
}: GpuSceneProps & { className?: string }) {
  const reduced = usePrefersReducedMotion();
  const mobile = useIsMobile();
  const tabVisible = useTabVisible();
  const paused = reduced || !tabVisible;

  return (
    <div className={className}>
      <Canvas
        // Pointer tilt has to follow the cursor even though the canvas sits
        // behind the page's own content.
        eventSource={typeof document === "undefined" ? undefined : document.body}
        eventPrefix="client"
        style={{ pointerEvents: "none" }}
        dpr={[1, mobile ? 1.5 : 1.75]}
        shadows={!mobile}
        camera={{ position: [0, 0, CAMERA_DISTANCE], fov: CAMERA_FOV, near: 200, far: 2400 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={paused ? "demand" : "always"}
      >
        <StudioEnvironment />
        <Invalidator
          paused={paused}
          stage={scene.stage}
          within={scene.within}
          separation={scene.separation}
        />
        <Lighting shadows={!mobile} />
        <Suspense fallback={null}>
          <GpuCard paused={paused} mobile={mobile} {...scene} />
        </Suspense>
      </Canvas>
    </div>
  );
}

useGLTF.preload(MODEL_URL);
