<template>
  <div ref="host" class="scene3d-host">
    <div v-if="failed" class="scene3d-fallback">当前环境不支持 WebGL，无法显示 3D 场景。</div>
    <div class="scene3d-tip">左键拖拽旋转 · 滚轮缩放 · 右键平移</div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Vec = { x: number; y: number };

const props = defineProps<{
  activeStation: number;
  currentStep: number;
  agv1: Vec & { moving: boolean; status: string; hasCargo: boolean };
  agv2: Vec & { moving: boolean; status: string };
  whAgv: Vec & { moving: boolean; status: string; hasCargo: boolean };
  liftHeight: number;
  liftHasCargo: boolean;
  conveyorPos: number;
  conveyorProduct: boolean;
  materialPicked: boolean[];
  isScanning: boolean;
  racks: { id: number; occupied: boolean; productType: string }[];
  filledSlots: string[];
  productType: string;
  viewMode: string;
}>();

const host = ref<HTMLDivElement | null>(null);
const failed = ref(false);

let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene | null = null;
let camera: THREE.PerspectiveCamera | null = null;
let controls: OrbitControls | null = null;
let raf = 0;
let ro: ResizeObserver | null = null;

// 可动画对象引用
const stationMeshes = new Map<number, THREE.Group>();
const armMeshes = new Map<number, THREE.Object3D>();
const agv1Group = new THREE.Group();
const agv2Group = new THREE.Group();
const whAgvGroup = new THREE.Group();
const liftPlatform = new THREE.Group();
let liftCargo: THREE.Mesh;
let conveyorItem: THREE.Mesh;
const materialItems: THREE.Mesh[] = [];
const rackSlots = new Map<string, THREE.Mesh>();
let scannerBeam: THREE.Mesh;
const productMat = new THREE.MeshStandardMaterial({ color: 0xff6b6b, roughness: 0.5 });

const COLORS = {
  floor: 0x111a2e,
  grid: 0x1c4a63,
  zone: 0x00d4ff,
  machine: 0x2a3a5a,
  machineEdge: 0x4a5a7a,
  active: 0x00ff88,
  agv: 0x4a90d9,
  rack: 0x33455f,
  lift: 0x2a3a5a,
};
const PRODUCT_COLOR: Record<string, number> = {
  "product-ac": 0xff6b6b,
  "product-ws": 0x4ecdc4,
  "product-fr": 0xa8e6cf,
};

// 世界坐标映射：页面百分比 → Three 平面坐标（X 左右，Z 前后）
const toWorld = (p: Vec) => new THREE.Vector3((p.x - 50) * 0.42, 0, (p.y - 50) * 0.32);

function box(w: number, h: number, d: number, color: number, opts: { emissive?: number; metalness?: number; roughness?: number } = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    metalness: opts.metalness ?? 0.25,
    roughness: opts.roughness ?? 0.6,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissive ? 0.6 : 0,
  });
  return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
}

function zoneFrame(cx: number, cz: number, w: number, d: number) {
  const g = new THREE.Group();
  const plate = box(w, 0.15, d, COLORS.floor, { metalness: 0.1, roughness: 0.9 });
  plate.position.y = 0.02;
  g.add(plate);
  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(w, 0.16, d)),
    new THREE.LineBasicMaterial({ color: COLORS.zone, transparent: true, opacity: 0.55 })
  );
  edge.position.y = 0.02;
  g.add(edge);
  g.position.set(cx, 0, cz);
  return g;
}

function buildStation(id: number) {
  const g = new THREE.Group();
  const base = box(1.2, 0.9, 1.2, COLORS.machine, { metalness: 0.35, roughness: 0.45 });
  base.position.y = 0.45;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);
  const screen = box(0.7, 0.45, 0.08, 0x0a1a2a, { emissive: 0x0a2a3a });
  screen.position.set(0, 1.15, 0.62);
  g.add(screen);
  const arm = new THREE.Group();
  const seg1 = box(0.16, 0.7, 0.16, 0xf5a623, { metalness: 0.5 });
  seg1.position.y = 0.35;
  arm.add(seg1);
  const seg2 = box(0.5, 0.14, 0.14, 0xcccccc, { metalness: 0.6 });
  seg2.position.set(0.25, 0.7, 0);
  arm.add(seg2);
  arm.position.y = 0.9;
  g.add(arm);
  const glow = new THREE.PointLight(COLORS.active, 0, 3.5);
  glow.position.y = 1.4;
  glow.name = "glow";
  g.add(glow);
  stationMeshes.set(id, g);
  armMeshes.set(id, arm);
  return g;
}

function buildAgv(bodyColor: number, withCargo: boolean) {
  const g = new THREE.Group();
  const body = box(1.5, 0.6, 1.0, bodyColor, { metalness: 0.4, roughness: 0.4 });
  body.position.y = 0.4;
  body.castShadow = true;
  g.add(body);
  const top = box(1.3, 0.12, 0.85, 0x2a6ab8, { metalness: 0.5 });
  top.position.y = 0.75;
  g.add(top);
  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0xffaa00, emissiveIntensity: 0.7 })
  );
  lamp.position.set(0.62, 0.82, 0.42);
  g.add(lamp);
  let cargo: THREE.Mesh | null = null;
  if (withCargo) {
    cargo = box(0.7, 0.6, 0.6, 0xff6b6b, { roughness: 0.5 });
    cargo.position.y = 1.15;
    cargo.castShadow = true;
    g.add(cargo);
  }
  return { group: g, lamp, cargo };
}

function buildRack() {
  const g = new THREE.Group();
  const frame = box(1.1, 2.6, 0.8, COLORS.rack, { metalness: 0.3 });
  frame.position.y = 1.3;
  frame.castShadow = true;
  g.add(frame);
  return g;
}

function buildScene() {
  if (!host.value) return;
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d1424);
  scene.fog = new THREE.Fog(0x0d1424, 45, 90);

  camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
  camera.position.set(26, 22, 30);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.value.appendChild(renderer.domElement);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 12;
  controls.maxDistance = 85;
  controls.maxPolarAngle = Math.PI / 2.05;
  controls.target.set(0, 0, 0);
  controls.update();

  scene.add(new THREE.AmbientLight(0x8fa8c8, 0.75));
  const hemi = new THREE.HemisphereLight(0x9fc4ff, 0x101828, 0.6);
  scene.add(hemi);
  const dir = new THREE.DirectionalLight(0xffffff, 1.15);
  dir.position.set(18, 30, 12);
  dir.castShadow = true;
  dir.shadow.mapSize.set(1024, 1024);
  dir.shadow.camera.left = -28; dir.shadow.camera.right = 28;
  dir.shadow.camera.top = 28; dir.shadow.camera.bottom = -28;
  scene.add(dir);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(64, 48),
    new THREE.MeshStandardMaterial({ color: 0x121d33, roughness: 0.95, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(64, 32, COLORS.grid, 0x1a3350);
  (grid.material as THREE.Material).opacity = 0.35;
  (grid.material as THREE.Material).transparent = true;
  grid.position.y = 0;
  scene.add(grid);

  // 材料仓（左）
  scene.add(zoneFrame(-20, 0, 11, 22));
  for (let i = 0; i < 3; i++) {
    const shelf = buildRack();
    shelf.scale.set(0.8, 0.8, 0.8);
    shelf.position.set(-23 + (i % 2) * 2.2, 0, -6 + i * 6);
    scene.add(shelf);
    const item = box(0.8, 0.5, 0.7, 0xff9500, { roughness: 0.55 });
    item.position.set(-23 + (i % 2) * 2.2, 1.1, -6 + i * 6);
    item.castShadow = true;
    scene.add(item);
    materialItems.push(item);
  }

  // 生产区（中）：三条产线，沿 Z 排列
  scene.add(zoneFrame(0, 0, 26, 30));
  const stationCoords: Record<number, [number, number]> = {
    1: [-7, -8], 2: [-7, 0], 3: [-7, 8],
    4: [0, -4], 5: [0, 4],
    6: [7, -8], 7: [7, 0], 8: [7, 8],
  };
  Object.entries(stationCoords).forEach(([id, [x, z]]) => {
    const g = buildStation(Number(id));
    g.position.set(x, 0, z);
    scene!.add(g);
  });
  const lineLabels = ["空调线", "洗衣机线", "冰箱线"];
  lineLabels.forEach((_, i) => {
    const bar = box(0.3, 0.1, 22, COLORS.active, { emissive: 0x004433 });
    bar.position.set(-7 + i * 7, 0.06, 0);
    scene!.add(bar);
  });

  // 传送带（生产区前缘）
  const belt = box(20, 0.25, 1.6, 0x3a3a5a, { metalness: 0.3 });
  belt.position.set(0, 0.4, 13);
  belt.receiveShadow = true;
  scene!.add(belt);
  conveyorItem = box(0.9, 0.7, 0.9, 0xff6b6b, { roughness: 0.5 });
  conveyorItem.castShadow = true;
  conveyorItem.position.set(0, 0.9, 13);
  scene!.add(conveyorItem);

  // 扫码站
  const scanner = box(1.0, 1.4, 0.8, COLORS.machine, { metalness: 0.4 });
  scanner.position.set(12, 0.7, 4);
  scanner.castShadow = true;
  scene!.add(scanner);
  scannerBeam = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.6, 0.08),
    new THREE.MeshBasicMaterial({ color: COLORS.active, transparent: true, opacity: 0.85 })
  );
  scannerBeam.position.set(12, 0.8, 3.4);
  scannerBeam.visible = false;
  scene!.add(scannerBeam);

  // AGV1 / AGV2
  const a1 = buildAgv(COLORS.agv, true);
  agv1Group.add(a1.group);
  (agv1Group as any)._lamp = a1.lamp;
  (agv1Group as any)._cargo = a1.cargo;
  scene.add(agv1Group);
  const a2 = buildAgv(0x5a9fd8, false);
  agv2Group.add(a2.group);
  (agv2Group as any)._lamp = a2.lamp;
  scene.add(agv2Group);
  const wa = buildAgv(0x3f7fb5, true);
  whAgvGroup.add(wa.group);
  (whAgvGroup as any)._lamp = wa.lamp;
  (whAgvGroup as any)._cargo = wa.cargo;
  scene.add(whAgvGroup);

  // 成品仓（右）：提升机 + 货架
  scene.add(zoneFrame(20, 0, 11, 22));
  const shaft = box(2.4, 7, 2.4, 0x0a0a1a, { metalness: 0.5, roughness: 0.3 });
  shaft.position.set(17, 3.5, -6);
  scene!.add(shaft);
  const platform = box(2.0, 0.3, 2.0, 0x5a6a8a, { metalness: 0.6 });
  liftPlatform.add(platform);
  liftCargo = box(0.9, 0.7, 0.9, 0xff6b6b, { roughness: 0.5 });
  liftCargo.castShadow = true;
  liftPlatform.add(liftCargo);
  liftPlatform.position.set(17, 0.3, -6);
  scene!.add(liftPlatform);

  const rackIds = [1, 2, 3, 4, 5, 6];
  rackIds.forEach((id, idx) => {
    const shelf = buildRack();
    shelf.position.set(22 + (idx % 2) * 2.4, 0, -7 + Math.floor(idx / 2) * 7);
    scene!.add(shelf);
    for (let level = 1; level <= 3; level++) {
      for (let slot = 1; slot <= 2; slot++) {
        const key = `${id}-${level}-${slot}`;
        const cell = box(0.7, 0.5, 0.7, 0x1a2a3a, { roughness: 0.7 });
        cell.position.set(22 + (idx % 2) * 2.4, 0.5 + level * 0.75, -7 + Math.floor(idx / 2) * 7 + (slot === 1 ? -0.35 : 0.35));
        cell.visible = false;
        scene!.add(cell);
        rackSlots.set(key, cell);
      }
    }
  });

  setView(props.viewMode, false);
  resize();
  animate();
}

function setView(mode: string, animateCam = true) {
  if (!camera || !controls) return;
  const presets: Record<string, [number, number, number]> = {
    flow: [0, 6, 46],
    iso: [28, 26, 32],
    top: [0.01, 52, 0.01],
  };
  const p = presets[mode] || presets.iso;
  camera.position.set(p[0], p[1], p[2]);
  controls.target.set(0, 0, 0);
  controls.update();
  void animateCam;
}

function resetView() {
  setView("iso");
}

function resize() {
  if (!host.value || !renderer || !camera) return;
  const w = host.value.clientWidth || 800;
  const h = host.value.clientHeight || 480;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function animate() {
  raf = requestAnimationFrame(animate);
  if (!renderer || !scene || !camera || !controls) return;

  // 工位高亮 + 机械臂动作
  stationMeshes.forEach((g, id) => {
    const active = props.activeStation === id;
    const glow = g.getObjectByName("glow") as THREE.PointLight;
    if (glow) glow.intensity = active ? 1.6 : 0;
    const arm = armMeshes.get(id);
    if (arm) arm.rotation.z = active ? Math.sin(Date.now() / 130) * 0.4 : 0;
  });

  // AGV 位置与状态灯
  const p1 = toWorld(props.agv1);
  agv1Group.position.set(p1.x, 0, p1.z);
  agv1Group.rotation.y = props.agv1.moving ? Math.sin(Date.now() / 200) * 0.05 : 0;
  const lamp1 = (agv1Group as any)._lamp as THREE.Mesh;
  if (lamp1) {
    const c = props.agv1.status === "running" ? 0x00ff88 : 0xffaa00;
    (lamp1.material as THREE.MeshStandardMaterial).color.setHex(c);
    (lamp1.material as THREE.MeshStandardMaterial).emissive.setHex(c);
  }
  const cargo1 = (agv1Group as any)._cargo as THREE.Mesh | null;
  if (cargo1) cargo1.visible = props.agv1.hasCargo;

  const p2 = toWorld(props.agv2);
  agv2Group.position.set(p2.x, 0, p2.z);
  const lamp2 = (agv2Group as any)._lamp as THREE.Mesh;
  if (lamp2) {
    const c = props.agv2.status === "running" ? 0x00ff88 : 0xffaa00;
    (lamp2.material as THREE.MeshStandardMaterial).color.setHex(c);
    (lamp2.material as THREE.MeshStandardMaterial).emissive.setHex(c);
  }

  const pw = toWorld(props.whAgv);
  whAgvGroup.position.set(pw.x, 0, pw.z);
  const lampw = (whAgvGroup as any)._lamp as THREE.Mesh;
  if (lampw) {
    const c = props.whAgv.status === "running" ? 0x00ff88 : 0xffaa00;
    (lampw.material as THREE.MeshStandardMaterial).color.setHex(c);
    (lampw.material as THREE.MeshStandardMaterial).emissive.setHex(c);
  }
  const cargow = (whAgvGroup as any)._cargo as THREE.Mesh | null;
  if (cargow) cargow.visible = props.whAgv.hasCargo;

  // 提升机
  liftPlatform.position.y = 0.3 + (props.liftHeight / 180) * 5.5;
  liftCargo.visible = props.liftHasCargo;
  (liftCargo.material as THREE.MeshStandardMaterial).color.setHex(PRODUCT_COLOR[props.productType] ?? 0xff6b6b);

  // 传送带产品
  conveyorItem.visible = props.conveyorProduct;
  (conveyorItem.material as THREE.MeshStandardMaterial).color.setHex(PRODUCT_COLOR[props.productType] ?? 0xff6b6b);
  conveyorItem.position.x = -9 + (props.conveyorPos / 45) * 18;

  // 材料仓物料
  materialItems.forEach((m, i) => {
    const picked = props.materialPicked[i];
    m.visible = !picked;
    m.scale.setScalar(picked ? 0.4 : 1);
  });

  // 扫码光束
  scannerBeam.visible = props.isScanning;

  // 成品仓库位
  rackSlots.forEach((cell, key) => {
    const [rackId] = key.split("-");
    const rack = props.racks.find((r) => r.id === Number(rackId));
    const filled = props.filledSlots.includes(key);
    cell.visible = filled;
    if (filled && rack) {
      (cell.material as THREE.MeshStandardMaterial).color.setHex(PRODUCT_COLOR[rack.productType] ?? 0x4a5a7a);
    }
  });

  controls.update();
  renderer.render(scene, camera);
}

watch(() => props.viewMode, (m) => setView(m));

onMounted(() => {
  try {
    buildScene();
    ro = new ResizeObserver(resize);
    if (host.value) ro.observe(host.value);
  } catch (e) {
    console.error("3D scene init failed", e);
    failed.value = true;
  }
});

onBeforeUnmount(() => {
  cancelAnimationFrame(raf);
  ro?.disconnect();
  controls?.dispose();
  scene?.traverse((obj: THREE.Object3D) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[];
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
  renderer?.dispose();
  if (renderer?.domElement && host.value) host.value.removeChild(renderer.domElement);
});

defineExpose({ resetView });
</script>

<style scoped lang="scss">
.scene3d-host {
  position: relative;
  width: 100%;
  height: 480px;
  min-width: 760px;
  border-radius: 8px;
  overflow: hidden;
  background: #0d1424;
  :deep(canvas) { display: block; width: 100%; height: 100%; }
}
.scene3d-tip {
  position: absolute;
  left: 12px;
  bottom: 10px;
  padding: 4px 10px;
  border-radius: 4px;
  background: rgba(13, 20, 36, 0.75);
  color: #8fa8c8;
  font-size: 11px;
  pointer-events: none;
}
.scene3d-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: #faad14;
  font-size: 13px;
}
</style>
