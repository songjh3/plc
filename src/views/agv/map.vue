<template>
  <div class="agv-map page-container">
    <a-card title="工厂物流仿真">
      <template #extra>
        <a-space>
          <a-button :type="isRunning ? 'default' : 'primary'" @click="toggleSimulation">
            {{ isRunning ? '暂停' : '开始仿真' }}
          </a-button>
          <a-button :disabled="isRunning" @click="stepOnce">单步</a-button>
          <a-button @click="resetSimulation">重置</a-button>
          <a-select v-model:value="speed" style="width: 100px">
            <a-select-option :value="0.5">0.5×</a-select-option>
            <a-select-option :value="1">1×</a-select-option>
            <a-select-option :value="2">2×</a-select-option>
          </a-select>
          <a-select v-model:value="viewMode" style="width: 120px">
            <a-select-option value="flow">正视图</a-select-option>
            <a-select-option value="iso">等距视角</a-select-option>
            <a-select-option value="top">俯视图</a-select-option>
          </a-select>
          <a-button @click="resetView">复位视角</a-button>
        </a-space>
      </template>

      <!-- 3D 工厂场景 -->
      <FactoryScene3D
        ref="sceneRef"
        :active-station="activeStation"
        :current-step="currentStep"
        :agv1="{ x: agvPos1.x, y: agvPos1.y, moving: agvMoving1, status: agvStatus1, hasCargo: agvHasCargo1 }"
        :agv2="{ x: agvPos2.x, y: agvPos2.y, moving: agvMoving2, status: agvStatus2 }"
        :wh-agv="{ x: whAgvPos.x, y: whAgvPos.y, moving: whAgvMoving, status: whAgvStatus, hasCargo: whAgvHasCargo }"
        :lift-height="liftHeight"
        :lift-has-cargo="liftHasCargo"
        :conveyor-pos="conveyorPos1"
        :conveyor-product="conveyorProduct1"
        :material-picked="materialPicked"
        :is-scanning="isScanning"
        :racks="racks"
        :filled-slots="[...filledSlots]"
        :product-type="currentProductType"
        :view-mode="viewMode"
      />
      <a-row :gutter="16" style="margin-top: 16px">
        <a-col :xs="24" :lg="16">
          <a-divider>生产流程</a-divider>
          <div class="flow-steps">
            <div v-for="(step, idx) in flowSteps" :key="idx" class="flow-step" :class="{ active: currentStep === idx, completed: currentStep > idx }">
              <div class="step-icon"><span v-if="currentStep > idx">✓</span><span v-else>{{ idx + 1 }}</span></div>
              <div class="step-label">{{ step.label }}</div>
              <div class="step-arrow" v-if="idx < flowSteps.length - 1">→</div>
            </div>
          </div>
        </a-col>
        <a-col :xs="24" :lg="8">
          <a-divider>实时事件流</a-divider>
          <div class="event-stream">
            <div v-for="(e, i) in events" :key="i" class="event-item"><span class="event-time">{{ e.t }}</span><span class="event-text">{{ e.text }}</span></div>
            <div v-if="!events.length" class="event-empty">开始仿真后显示事件</div>
          </div>
        </a-col>
      </a-row>

      <a-row :gutter="16" style="margin-top: 8px">
        <a-col :xs="12" :sm="8" :lg="4"><a-statistic title="当前工单" :value="currentOrder" /></a-col>
        <a-col :xs="12" :sm="8" :lg="4"><a-statistic title="生产产线" :value="activeLineName" /></a-col>
        <a-col :xs="12" :sm="8" :lg="4"><a-statistic title="当前工序" :value="currentProcess" /></a-col>
        <a-col :xs="12" :sm="8" :lg="4"><a-statistic title="已完成" :value="completedCount" suffix="台" /></a-col>
        <a-col :xs="12" :sm="8" :lg="4"><a-statistic title="AGV状态" :value="agvStatus1 === 'running' || agvStatus2 === 'running' || whAgvStatus === 'running' ? '运行中' : '空闲'" /></a-col>
        <a-col :xs="12" :sm="8" :lg="4"><a-statistic title="仓库占用" :value="warehouseUsed" suffix="%" /></a-col>
      </a-row>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import FactoryScene3D from "@/components/FactoryScene3D.vue";

const sceneRef = ref<InstanceType<typeof FactoryScene3D> | null>(null);
function resetView() {
  sceneRef.value?.resetView();
  viewMode.value = "iso";
}

const isRunning = ref(false);
const viewMode = ref("flow");
const speed = ref(1);
const stepOnceFlag = ref(false);
const activeStation = ref(0);
const conveyorPos1 = ref(0);
const conveyorProduct1 = ref(false);
const agvPos1 = ref({ x: 15, y: 50 });
const agvMoving1 = ref(false);
const agvStatus1 = ref("idle");
const agvHasCargo1 = ref(false);
const agvPos2 = ref({ x: 60, y: 70 });
const agvMoving2 = ref(false);
const agvStatus2 = ref("idle");
const liftHeight = ref(0);
const liftHasCargo = ref(false);
const isScanning = ref(false);
const currentStep = ref(-1);
const currentOrder = ref("WO20260701001");
const currentLine = ref(1);
const completedCount = ref(0);
const materialPicked = ref([false, false, false]);
const whAgvPos = ref({ x: 30, y: 50 });
const whAgvMoving = ref(false);
const whAgvStatus = ref("idle");
const whAgvHasCargo = ref(false);
const rackPlacing = ref<number | null>(null);
const events = ref<{ t: string; text: string }[]>([]);

const currentProductType = computed(() => ["product-ac", "product-ws", "product-fr"][currentLine.value % 3]);
const activeLineName = computed(() => ["空调线", "洗衣机线", "冰箱线"][currentLine.value % 3]);
const currentProcess = ref("上料");

// 产线 → 工位映射：line-1 空调线(ws1-3) / line-2 洗衣机线(ws4-5) / line-3 冰箱线(ws6-8)
const LINE_STATIONS: Record<number, number[]> = {
  0: [1, 2, 3],
  1: [4, 5],
  2: [6, 7, 8],
};

const racks = ref([
  { id: 1, name: "A-01", occupied: true, productType: "product-ac" },
  { id: 2, name: "A-02", occupied: false, productType: "" },
  { id: 3, name: "B-01", occupied: true, productType: "product-ws" },
  { id: 4, name: "B-02", occupied: false, productType: "" },
  { id: 5, name: "C-01", occupied: true, productType: "product-fr" },
  { id: 6, name: "C-02", occupied: false, productType: "" },
]);

const filledSlots = ref(new Set(["1-3-1", "1-2-1", "3-1-1", "3-2-1", "5-1-1"]));
const warehouseUsed = computed(() =>
  Math.round((racks.value.filter((r) => r.occupied).length / racks.value.length) * 100)
);

const flowSteps = ref([
  { label: "材料出库" }, { label: "物料配送" }, { label: "工位加工" }, { label: "质量检测" },
  { label: "扫码绑定" }, { label: "成品下线" }, { label: "AGV搬运" }, { label: "提升机上架" },
]);

// ---------- 统一动画调度器 ----------
let generation = 0;                 // 每次暂停/重置/重开递增，使在途回调失效
const timers = new Set<number>();
const rafs = new Set<number>();

function clearAll() {
  generation++;
  timers.forEach((id) => clearTimeout(id)); timers.clear();
  rafs.forEach((id) => cancelAnimationFrame(id)); rafs.clear();
}

function later(fn: () => void, ms: number) {
  const gen = generation;
  const id = window.setTimeout(() => {
    timers.delete(id);
    if (gen !== generation || !isRunning.value) return;
    fn();
  }, Math.max(16, ms / speed.value));
  timers.add(id);
}

function tween(duration: number, onFrame: (p: number) => void, onDone: () => void) {
  const gen = generation;
  const start = performance.now();
  const dur = Math.max(16, duration / speed.value);
  let raf = 0;
  const tick = (now: number) => {
    rafs.delete(raf);
    if (gen !== generation || !isRunning.value) return;
    const p = Math.min((now - start) / dur, 1);
    onFrame(easeInOut(p));
    if (p < 1) { raf = requestAnimationFrame(tick); rafs.add(raf); }
    else onDone();
  };
  raf = requestAnimationFrame(tick);
  rafs.add(raf);
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

function pushEvent(text: string) {
  const d = new Date();
  const t = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  events.value.unshift({ t, text });
  if (events.value.length > 8) events.value.pop();
}

function isSlotFilled(rackId: number, level: number, slot: number) {
  return filledSlots.value.has(`${rackId}-${level}-${slot}`);
}

function nextStep(n: number) {
  if (stepOnceFlag.value) {
    stepOnceFlag.value = false;
    pause();
    return;
  }
  runStep(n);
}

onMounted(() => { startSimulation(); });

function startSimulation() {
  isRunning.value = true;
  stepOnceFlag.value = false;
  currentStep.value = 0;
  pushEvent("仿真启动");
  runStep(0);
}

function toggleSimulation() {
  if (isRunning.value) pause();
  else {
    isRunning.value = true;
    runStep(currentStep.value < 0 ? 0 : currentStep.value);
  }
}

function pause() {
  isRunning.value = false;
  clearAll();
  pushEvent("仿真暂停");
}

function stepOnce() {
  if (isRunning.value) return;
  stepOnceFlag.value = true;
  isRunning.value = true;
  if (currentStep.value < 0) { currentStep.value = 0; pushEvent("单步执行"); }
  runStep(currentStep.value);
}

function resetSimulation() {
  clearAll();
  isRunning.value = false;
  stepOnceFlag.value = false;
  currentStep.value = -1;
  activeStation.value = 0;
  conveyorPos1.value = 0;
  conveyorProduct1.value = false;
  agvPos1.value = { x: 15, y: 50 };
  agvMoving1.value = false; agvStatus1.value = "idle"; agvHasCargo1.value = false;
  agvPos2.value = { x: 60, y: 70 };
  agvMoving2.value = false; agvStatus2.value = "idle";
  liftHeight.value = 0; liftHasCargo.value = false;
  isScanning.value = false;
  completedCount.value = 0;
  materialPicked.value = [false, false, false];
  currentProcess.value = "上料";
  currentOrder.value = "WO20260701001";
  currentLine.value = 1;
  whAgvPos.value = { x: 30, y: 50 };
  whAgvMoving.value = false; whAgvStatus.value = "idle"; whAgvHasCargo.value = false;
  rackPlacing.value = null;
  racks.value.forEach((r) => { r.occupied = r.id === 1 || r.id === 3 || r.id === 5; r.productType = r.id === 1 ? "product-ac" : r.id === 3 ? "product-ws" : r.id === 5 ? "product-fr" : ""; });
  filledSlots.value = new Set(["1-3-1", "1-2-1", "3-1-1", "3-2-1", "5-1-1"]);
  events.value = [];
}

function finishCycle() {
  later(() => {
    liftHeight.value = 0;
    agvPos1.value = { x: 15, y: 50 };
    whAgvPos.value = { x: 30, y: 50 };
    conveyorPos1.value = 0;
    nextStep(0);
  }, 800);
}

function runStep(step: number) {
  if (!isRunning.value) return;
  if (step >= flowSteps.value.length) {
    completedCount.value++;
    currentLine.value = (currentLine.value + 1) % 3;
    currentOrder.value = `WO20260701${String(completedCount.value + 1).padStart(3, "0")}`;
    pushEvent(`工单完成，切换至${activeLineName.value}`);
    later(() => { currentStep.value = 0; materialPicked.value = [false, false, false]; nextStep(0); }, 1500);
    return;
  }
  currentStep.value = step;
  switch (step) {
    case 0:
      currentProcess.value = "材料出库";
      pushEvent("材料出库：物料从货架拣选");
      materialPicked.value = [true, false, false];
      later(() => {
        materialPicked.value = [true, true, false];
        later(() => {
          materialPicked.value = [true, true, true];
          conveyorProduct1.value = true;
          conveyorPos1.value = 0;
          nextStep(1);
        }, 500);
      }, 800);
      break;
    case 1:
      currentProcess.value = "物料配送";
      pushEvent("AGV1 配送物料至产线");
      agvStatus1.value = "running"; agvMoving1.value = true;
      tween(2000, (p) => {
        agvPos1.value = { x: 15 + 10 * p, y: 50 - 15 * p };
      }, () => {
        agvMoving1.value = false; agvStatus1.value = "idle";
        nextStep(2);
      });
      break;
    case 2: {
      currentProcess.value = "工位加工";
      const stations = LINE_STATIONS[currentLine.value] || LINE_STATIONS[0];
      pushEvent(`${activeLineName.value} 工位加工：${stations.join(" / ")}`);
      activeStation.value = stations[0];
      tween(2000, (p) => { conveyorPos1.value = 20 * p; }, () => {
        activeStation.value = stations[1];
        later(() => {
          activeStation.value = stations[2] || 0;
          later(() => { activeStation.value = 0; nextStep(3); }, 800);
        }, 800);
      });
      break;
    }
    case 3:
      currentProcess.value = "质量检测";
      pushEvent("质量检测：扫码站复核");
      isScanning.value = true;
      later(() => { isScanning.value = false; nextStep(4); }, 1500);
      break;
    case 4:
      currentProcess.value = "扫码绑定";
      pushEvent(`扫码绑定 ${currentOrder.value}`);
      isScanning.value = true;
      later(() => { isScanning.value = false; nextStep(5); }, 1000);
      break;
    case 5:
      currentProcess.value = "成品下线";
      pushEvent("成品下线，等待搬运");
      tween(1500, (p) => { conveyorPos1.value = 20 + 25 * p; }, () => {
        conveyorProduct1.value = false;
        agvHasCargo1.value = true;
        nextStep(6);
      });
      break;
    case 6:
      currentProcess.value = "AGV搬运到仓库";
      pushEvent("AGV1 与 AGV2 协同搬运至成品仓");
      agvStatus1.value = "running"; agvMoving1.value = true;
      agvStatus2.value = "running"; agvMoving2.value = true;
      tween(2000, (p) => {
        agvPos1.value = { x: 25 + 50 * p, y: 35 + 10 * p };
        agvPos2.value = { x: 60 + 6 * p, y: 70 - 18 * p };
      }, () => {
        agvMoving1.value = false; agvHasCargo1.value = false; agvStatus1.value = "idle";
        agvMoving2.value = false; agvStatus2.value = "idle";
        whAgvStatus.value = "running"; whAgvMoving.value = true; whAgvHasCargo.value = true;
        pushEvent("仓库AGV 接货并转运至提升机");
        const from = { ...whAgvPos.value };
        tween(1500, (p) => {
          whAgvPos.value = { x: from.x + (50 - from.x) * p, y: from.y + (30 - from.y) * p };
        }, () => {
          whAgvMoving.value = false; whAgvStatus.value = "idle";
          liftHasCargo.value = true; whAgvHasCargo.value = false;
          nextStep(7);
        });
      });
      break;
    case 7:
      currentProcess.value = "提升机上架";
      pushEvent("提升机将成品送至货架");
      tween(1800, (p) => { liftHeight.value = 180 * p; }, () => {
        liftHasCargo.value = false;
        const idx = racks.value.findIndex((r) => !r.occupied);
        if (idx >= 0) {
          rackPlacing.value = racks.value[idx].id;
          later(() => {
            racks.value[idx].occupied = true;
            racks.value[idx].productType = currentProductType.value;
            filledSlots.value.add(`${racks.value[idx].id}-1-1`);
            rackPlacing.value = null;
            pushEvent(`上架至货架 ${racks.value[idx].name}`);
            finishCycle();
          }, 500);
        } else {
          pushEvent("成品仓已满，等待库位释放");
          finishCycle();
        }
      });
      break;
  }
}

onUnmounted(() => { clearAll(); });
</script>

<style scoped lang="scss">
.flow-steps { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: wrap; }
.flow-step {
  display: flex; align-items: center; gap: 6px;
  .step-icon { width: 26px; height: 26px; border-radius: 50%; background: #e0e0e0; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 600; color: #666; transition: all 0.3s; }
  .step-label { font-size: 11px; color: #666; }
  &.active { .step-icon { background: #1890ff; color: #fff; } .step-label { color: #1890ff; font-weight: 500; } }
  &.completed { .step-icon { background: #52c41a; color: #fff; } .step-label { color: #52c41a; } }
  .step-arrow { color: #ccc; margin: 0 2px; font-size: 12px; }
}

.event-stream { display: flex; flex-direction: column; gap: 6px; min-height: 120px; max-height: 168px; overflow-y: auto; padding-right: 4px; }
.event-item { display: flex; gap: 10px; align-items: baseline; font-size: 12px; line-height: 1.5; border-bottom: 1px dashed #f0f0f0; padding-bottom: 5px; }
.event-time { flex: 0 0 auto; color: #8c8c8c; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }
.event-text { color: #333; }
.event-empty { color: #bfbfbf; font-size: 12px; text-align: center; padding: 24px 0; }
</style>
