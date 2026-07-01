<template>
  <div class="agv-map page-container">
    <a-card title="3D工厂仿真">
      <template #extra>
        <a-space>
          <a-button :type="isRunning ? 'default' : 'primary'" @click="toggleSimulation">
            {{ isRunning ? '暂停' : '开始仿真' }}
          </a-button>
          <a-button @click="resetSimulation">重置</a-button>
          <a-select v-model:value="viewMode" style="width: 120px">
            <a-select-option value="flow">流程图</a-select-option>
            <a-select-option value="3d">3D视角</a-select-option>
            <a-select-option value="top">俯视图</a-select-option>
          </a-select>
        </a-space>
      </template>

      <!-- 3D工厂场景 -->
      <div class="factory-scene" :class="`view-${viewMode}`">
        <div class="factory-3d">
          <!-- 地面 -->
          <div class="floor">
            <div class="floor-grid"></div>
          </div>

          <!-- 材料仓 -->
          <div class="zone material-zone">
            <div class="zone-label">材料仓</div>
            <div class="material-racks">
              <div class="material-rack" v-for="i in 3" :key="i">
                <div class="rack-shelf" v-for="j in 3" :key="j">
                  <div class="material-item" :class="{ picked: currentStep === 0 && materialPicked[i-1] }"></div>
                </div>
              </div>
            </div>
            <div class="warehouse-worker" :class="{ working: currentStep === 0 }">
              <div class="worker-body"></div>
              <div class="worker-head"></div>
            </div>
          </div>

          <!-- 生产区域 - 多条产线 -->
          <div class="zone production-zone">
            <div class="zone-label">生产区</div>

            <!-- 产线1 -->
            <div class="production-line line-1">
              <div class="line-label">空调线</div>
              <div class="workstation ws-1" :class="{ active: activeStation === 1 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 1 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">组装</div>
              </div>
              <div class="workstation ws-2" :class="{ active: activeStation === 2 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 2 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">焊接</div>
              </div>
              <div class="workstation ws-3" :class="{ active: activeStation === 3 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 3 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">测试</div>
              </div>
            </div>

            <!-- 产线2 -->
            <div class="production-line line-2">
              <div class="line-label">洗衣机线</div>
              <div class="workstation ws-4" :class="{ active: activeStation === 4 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 4 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">组装</div>
              </div>
              <div class="workstation ws-5" :class="{ active: activeStation === 5 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 5 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">测试</div>
              </div>
            </div>

            <!-- 产线3 -->
            <div class="production-line line-3">
              <div class="line-label">冰箱线</div>
              <div class="workstation ws-6" :class="{ active: activeStation === 6 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 6 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">组装</div>
              </div>
              <div class="workstation ws-7" :class="{ active: activeStation === 7 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 7 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">焊接</div>
              </div>
              <div class="workstation ws-8" :class="{ active: activeStation === 8 }">
                <div class="ws-body">
                  <div class="ws-screen"></div>
                  <div class="robot-arm" :class="{ working: activeStation === 8 }">
                    <div class="arm-base"></div>
                    <div class="arm-segment"></div>
                    <div class="arm-end"></div>
                  </div>
                </div>
                <div class="ws-label">测试</div>
              </div>
            </div>
          </div>

          <!-- 扫码站 -->
          <div class="scanner-station" :class="{ scanning: isScanning }">
            <div class="scanner-device">
              <div class="scanner-light" :class="{ active: isScanning }"></div>
              <div class="scanner-beam" v-if="isScanning"></div>
            </div>
            <div class="scanner-label">扫码站</div>
          </div>

          <!-- 传送带 -->
          <div class="conveyor-section">
            <div class="conveyor-belt belt-1">
              <div class="belt-body">
                <div class="belt-roller" v-for="i in 6" :key="i"></div>
              </div>
              <div class="conveyor-product" :style="{ left: conveyorPos1 + '%' }" v-if="conveyorProduct1">
                <div class="product-box" :class="currentProductType"></div>
              </div>
            </div>
            <div class="conveyor-belt belt-2">
              <div class="belt-body">
                <div class="belt-roller" v-for="i in 4" :key="i"></div>
              </div>
            </div>
          </div>

          <!-- AGV -->
          <div class="agv-container">
            <div class="agv agv-1" :class="{ moving: agvMoving1 }" :style="{ left: agvPos1.x + '%', top: agvPos1.y + '%' }">
              <div class="agv-body">
                <div class="agv-light" :class="agvStatus1"></div>
                <div class="agv-label">AGV1</div>
              </div>
              <div class="agv-cargo" v-if="agvHasCargo1">
                <div class="product-box small" :class="currentProductType"></div>
              </div>
            </div>
            <div class="agv agv-2" :class="{ moving: agvMoving2 }" :style="{ left: agvPos2.x + '%', top: agvPos2.y + '%' }">
              <div class="agv-body">
                <div class="agv-light" :class="agvStatus2"></div>
                <div class="agv-label">AGV2</div>
              </div>
            </div>
          </div>

          <!-- 成品仓区域 -->
          <div class="zone warehouse-zone">
            <div class="zone-label">成品仓</div>

            <!-- 提升机 -->
            <div class="lift-area">
              <div class="lift-building">
                <div class="lift-shaft">
                  <div class="lift-platform" :style="{ bottom: liftHeight + 'px' }">
                    <div class="product-box" v-if="liftHasCargo" :class="currentProductType"></div>
                  </div>
                </div>
              </div>
              <div class="lift-label">提升机</div>
            </div>

            <!-- 货架系统 -->
            <div class="rack-system">
              <div class="rack" v-for="rack in racks" :key="rack.id" :class="{ occupied: rack.occupied, placing: rackPlacing === rack.id }">
                <div class="rack-level" v-for="level in 3" :key="level">
                  <div class="rack-slot" v-for="slot in 2" :key="slot" :class="{ filled: isSlotFilled(rack.id, level, slot) }">
                    <div class="product-box tiny" v-if="isSlotFilled(rack.id, level, slot)" :class="rack.productType"></div>
                  </div>
                </div>
                <div class="rack-label">{{ rack.name }}</div>
              </div>
            </div>

            <!-- 仓库AGV -->
            <div class="warehouse-agv" :class="{ moving: whAgvMoving }" :style="{ left: whAgvPos.x + '%', top: whAgvPos.y + '%' }">
              <div class="agv-body small-agv">
                <div class="agv-light" :class="whAgvStatus"></div>
                <div class="agv-label">W-AGV</div>
              </div>
              <div class="agv-cargo" v-if="whAgvHasCargo">
                <div class="product-box tiny" :class="currentProductType"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 流程状态 -->
      <a-divider>生产流程</a-divider>
      <div class="flow-steps">
        <div v-for="(step, idx) in flowSteps" :key="idx" class="flow-step" :class="{ active: currentStep === idx, completed: currentStep > idx }">
          <div class="step-icon">
            <span v-if="currentStep > idx">✓</span>
            <span v-else>{{ idx + 1 }}</span>
          </div>
          <div class="step-label">{{ step.label }}</div>
          <div class="step-arrow" v-if="idx < flowSteps.length - 1">→</div>
        </div>
      </div>

      <!-- 状态信息 -->
      <a-row :gutter="16" style="margin-top: 16px">
        <a-col :span="4">
          <a-statistic title="当前工单" :value="currentOrder" />
        </a-col>
        <a-col :span="4">
          <a-statistic title="生产产线" :value="activeLineName" />
        </a-col>
        <a-col :span="4">
          <a-statistic title="当前工序" :value="currentProcess" />
        </a-col>
        <a-col :span="4">
          <a-statistic title="已完成" :value="completedCount" suffix="台" />
        </a-col>
        <a-col :span="4">
          <a-statistic title="AGV状态" :value="agvStatus1 === 'running' ? '运行中' : '空闲'" />
        </a-col>
        <a-col :span="4">
          <a-statistic title="仓库占用" :value="warehouseUsed" suffix="%" />
        </a-col>
      </a-row>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";

const isRunning = ref(false);
const viewMode = ref("flow");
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
const warehouseUsed = ref(35);
const materialPicked = ref([false, false, false]);
// 仓库AGV相关
const whAgvPos = ref({ x: 30, y: 50 });
const whAgvMoving = ref(false);
const whAgvStatus = ref("idle");
const whAgvHasCargo = ref(false);
const rackPlacing = ref<number | null>(null);

const currentProductType = computed(() => {
  const types = ["product-ac", "product-ws", "product-fr"];
  return types[currentLine.value % 3];
});

const activeLineName = computed(() => {
  const names = ["空调线", "洗衣机线", "冰箱线"];
  return names[currentLine.value % 3];
});

const currentProcess = ref("上料");

const racks = ref([
  { id: 1, name: "A-01", occupied: true, productType: "product-ac" },
  { id: 2, name: "A-02", occupied: false, productType: "" },
  { id: 3, name: "B-01", occupied: true, productType: "product-ws" },
  { id: 4, name: "B-02", occupied: false, productType: "" },
  { id: 5, name: "C-01", occupied: true, productType: "product-fr" },
  { id: 6, name: "C-02", occupied: false, productType: "" },
]);

const filledSlots = ref(new Set(["1-3-1", "1-2-1", "3-1-1", "3-2-1", "5-1-1"]));

const flowSteps = ref([
  { label: "材料出库" },
  { label: "物料配送" },
  { label: "工位加工" },
  { label: "质量检测" },
  { label: "扫码绑定" },
  { label: "成品下线" },
  { label: "AGV搬运" },
  { label: "提升机上架" },
]);

let simulationTimer: number | null = null;

function isSlotFilled(rackId: number, level: number, slot: number) {
  return filledSlots.value.has(`${rackId}-${level}-${slot}`);
}

onMounted(() => {
  startSimulation();
});

function toggleSimulation() {
  isRunning.value = !isRunning.value;
  if (isRunning.value) {
    runStep(currentStep.value < 0 ? 0 : currentStep.value);
  } else {
    stopSimulation();
  }
}

function stopSimulation() {
  if (simulationTimer) {
    clearTimeout(simulationTimer);
    simulationTimer = null;
  }
}

function resetSimulation() {
  stopSimulation();
  isRunning.value = false;
  currentStep.value = -1;
  activeStation.value = 0;
  conveyorPos1.value = 0;
  conveyorProduct1.value = false;
  agvPos1.value = { x: 15, y: 50 };
  agvMoving1.value = false;
  agvStatus1.value = "idle";
  agvHasCargo1.value = false;
  agvPos2.value = { x: 60, y: 70 };
  agvMoving2.value = false;
  agvStatus2.value = "idle";
  liftHeight.value = 0;
  liftHasCargo.value = false;
  isScanning.value = false;
  completedCount.value = 0;
  materialPicked.value = [false, false, false];
  currentProcess.value = "上料";
  whAgvPos.value = { x: 30, y: 50 };
  whAgvMoving.value = false;
  whAgvStatus.value = "idle";
  whAgvHasCargo.value = false;
  rackPlacing.value = null;
}

function startSimulation() {
  isRunning.value = true;
  currentStep.value = 0;
  runStep(0);
}

function runStep(step: number) {
  if (!isRunning.value) return;

  if (step >= flowSteps.value.length) {
    completedCount.value++;
    currentLine.value = (currentLine.value + 1) % 3;
    currentOrder.value = `WO20260701${String(completedCount.value + 1).padStart(3, '0')}`;
    setTimeout(() => {
      if (isRunning.value) {
        currentStep.value = 0;
        materialPicked.value = [false, false, false];
        runStep(0);
      }
    }, 1500);
    return;
  }

  currentStep.value = step;

  switch (step) {
    case 0: // 材料出库
      currentProcess.value = "材料出库";
      materialPicked.value = [true, false, false];
      simulationTimer = setTimeout(() => {
        materialPicked.value = [true, true, false];
        setTimeout(() => {
          materialPicked.value = [true, true, true];
          conveyorProduct1.value = true;
          conveyorPos1.value = 0;
          runStep(1);
        }, 500);
      }, 800);
      break;

    case 1: // 物料配送
      currentProcess.value = "物料配送";
      agvStatus1.value = "running";
      agvMoving1.value = true;
      animateAgv(agvPos1, { x: 25, y: 35 }, () => {
        agvMoving1.value = false;
        agvStatus1.value = "idle";
        runStep(2);
      }, 2000);
      break;

    case 2: // 工位加工
      currentProcess.value = "工位加工";
      const station = currentLine.value * 3 + 1;
      activeStation.value = station;
      animateConveyor(0, 20, () => {
        activeStation.value = station + 1;
        setTimeout(() => {
          activeStation.value = station + 2;
          setTimeout(() => {
            activeStation.value = 0;
            runStep(3);
          }, 800);
        }, 800);
      }, 2000);
      break;

    case 3: // 质量检测
      currentProcess.value = "质量检测";
      isScanning.value = true;
      simulationTimer = setTimeout(() => {
        isScanning.value = false;
        runStep(4);
      }, 1500);
      break;

    case 4: // 扫码绑定
      currentProcess.value = "扫码绑定";
      isScanning.value = true;
      simulationTimer = setTimeout(() => {
        isScanning.value = false;
        runStep(5);
      }, 1000);
      break;

    case 5: // 成品下线
      currentProcess.value = "成品下线";
      animateConveyor(20, 45, () => {
        conveyorProduct1.value = false;
        agvHasCargo1.value = true;
        runStep(6);
      }, 1500);
      break;

    case 6: // AGV搬运到仓库
      currentProcess.value = "AGV搬运到仓库";
      agvStatus1.value = "running";
      agvMoving1.value = true;
      animateAgv(agvPos1, { x: 75, y: 45 }, () => {
        agvMoving1.value = false;
        agvHasCargo1.value = false;
        agvStatus1.value = "idle";
        // 仓库AGV接货
        whAgvStatus.value = "running";
        whAgvMoving.value = true;
        whAgvHasCargo.value = true;
        animateAgv(whAgvPos, { x: 50, y: 30 }, () => {
          whAgvMoving.value = false;
          whAgvStatus.value = "idle";
          liftHasCargo.value = true;
          whAgvHasCargo.value = false;
          runStep(7);
        }, 1500);
      }, 2000);
      break;

    case 7: // 提升机上架
      currentProcess.value = "提升机上架";
      animateLift(0, 180, () => {
        liftHasCargo.value = false;
        const rackIdx = racks.value.findIndex(r => !r.occupied);
        if (rackIdx >= 0) {
          rackPlacing.value = racks.value[rackIdx].id;
          setTimeout(() => {
            racks.value[rackIdx].occupied = true;
            racks.value[rackIdx].productType = currentProductType.value;
            filledSlots.value.add(`${racks.value[rackIdx].id}-1-1`);
            rackPlacing.value = null;
            warehouseUsed.value = Math.min(95, warehouseUsed.value + 5);
            simulationTimer = setTimeout(() => {
              liftHeight.value = 0;
              agvPos1.value = { x: 15, y: 50 };
              whAgvPos.value = { x: 30, y: 50 };
              conveyorPos1.value = 0;
              runStep(0);
            }, 800);
          }, 500);
        } else {
          warehouseUsed.value = Math.min(95, warehouseUsed.value + 5);
          simulationTimer = setTimeout(() => {
            liftHeight.value = 0;
            agvPos1.value = { x: 15, y: 50 };
            whAgvPos.value = { x: 30, y: 50 };
            conveyorPos1.value = 0;
            runStep(0);
          }, 800);
        }
      }, 1800);
      break;
  }
}

function animateConveyor(from: number, to: number, callback: () => void, duration: number) {
  const startTime = Date.now();
  const animate = () => {
    if (!isRunning.value) return;
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    conveyorPos1.value = from + (to - from) * easeInOut(progress);
    if (progress < 1) {
      simulationTimer = requestAnimationFrame(animate) as unknown as number;
    } else {
      callback();
    }
  };
  animate();
}

function animateAgv(posRef: any, to: { x: number; y: number }, callback: () => void, duration: number) {
  const from = { ...posRef.value };
  const startTime = Date.now();
  const animate = () => {
    if (!isRunning.value) return;
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeInOut(progress);
    posRef.value = {
      x: from.x + (to.x - from.x) * eased,
      y: from.y + (to.y - from.y) * eased,
    };
    if (progress < 1) {
      simulationTimer = requestAnimationFrame(animate) as unknown as number;
    } else {
      callback();
    }
  };
  animate();
}

function animateLift(from: number, to: number, callback: () => void, duration: number) {
  const startTime = Date.now();
  const animate = () => {
    if (!isRunning.value) return;
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    liftHeight.value = from + (to - from) * easeInOut(progress);
    if (progress < 1) {
      simulationTimer = requestAnimationFrame(animate) as unknown as number;
    } else {
      callback();
    }
  };
  animate();
}

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
}

onUnmounted(() => { stopSimulation(); });
</script>

<style scoped lang="scss">
.factory-scene {
  background: linear-gradient(180deg, #0f1729 0%, #1a2744 100%);
  border-radius: 8px;
  padding: 20px;
  min-height: 500px;
  overflow: hidden;
  perspective: 1200px;

  &.view-3d .factory-3d {
    transform: rotateX(50deg) rotateZ(-35deg);
    transform-style: preserve-3d;
  }

  &.view-top .factory-3d {
    transform: rotateX(65deg) rotateZ(-15deg);
    transform-style: preserve-3d;
  }

  &.view-flow .factory-3d {
    transform: none;
  }
}

.factory-3d {
  position: relative;
  width: 100%;
  height: 450px;
  transform-style: preserve-3d;
  transition: transform 0.5s;
}

.floor {
  position: absolute;
  width: 100%;
  height: 100%;
  background: #1e2d4a;
  border-radius: 8px;
}

.floor-grid {
  width: 100%;
  height: 100%;
  background-image: 
    linear-gradient(rgba(0, 212, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 212, 255, 0.05) 1px, transparent 1px);
  background-size: 30px 30px;
}

.zone {
  position: absolute;
  border: 2px solid rgba(0, 212, 255, 0.3);
  border-radius: 8px;
  padding: 10px;
  background: rgba(0, 212, 255, 0.05);
  transform-style: preserve-3d;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.05);
}

.zone-label {
  position: absolute;
  top: -22px;
  left: 10px;
  color: #00d4ff;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 1px;
}

.material-zone {
  left: 2%;
  top: 30%;
  width: 12%;
  height: 45%;
  transform-style: preserve-3d;
}

.material-racks {
  display: flex;
  gap: 8px;
  justify-content: center;
  margin-top: 15px;
}

.material-rack {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.rack-shelf {
  width: 35px;
  height: 25px;
  background: linear-gradient(135deg, #3a4a6a 0%, #2a3a5a 100%);
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #4a5a7a;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transform-style: preserve-3d;

  &::before {
    content: "";
    position: absolute;
    bottom: -3px;
    left: 10%;
    width: 80%;
    height: 3px;
    background: linear-gradient(180deg, #2a3a5a, #1a2a4a);
    border-radius: 0 0 2px 2px;
    transform: rotateX(90deg);
    transform-origin: top;
  }
}

.material-item {
  width: 20px;
  height: 14px;
  background: linear-gradient(135deg, #ff9500 0%, #e68a00 100%);
  border-radius: 2px;
  transition: all 0.3s;

  &.picked {
    opacity: 0.3;
    transform: scale(0.8);
  }
}

.warehouse-worker {
  position: absolute;
  bottom: 15px;
  left: 50%;
  transform: translateX(-50%);
  transition: all 0.3s;

  &.working {
    animation: workerMove 0.5s infinite;
  }
}

.worker-body {
  width: 16px;
  height: 20px;
  background: #4a90d9;
  border-radius: 3px 3px 0 0;
}

.worker-head {
  width: 12px;
  height: 12px;
  background: #ffd5b4;
  border-radius: 50%;
  margin: -2px auto 0;
}

@keyframes workerMove {
  0%, 100% { transform: translateX(-50%) translateY(0); }
  50% { transform: translateX(-50%) translateY(-3px); }
}

.production-zone {
  left: 18%;
  top: 15%;
  width: 45%;
  height: 70%;
}

.production-line {
  position: absolute;
  display: flex;
  gap: 20px;
  align-items: center;

  &.line-1 { top: 5%; left: 5%; }
  &.line-2 { top: 38%; left: 10%; }
  &.line-3 { top: 71%; left: 5%; }
}

.line-label {
  position: absolute;
  top: -18px;
  left: 0;
  color: #00ff88;
  font-size: 10px;
  font-weight: 500;
}

.workstation {
  width: 70px;
  height: 80px;
  background: linear-gradient(135deg, #2a3a5a 0%, #1e2d4a 100%);
  border-radius: 6px;
  border: 2px solid #3a4a6a;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.3s;
  transform-style: preserve-3d;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1);

  &::before {
    content: "";
    position: absolute;
    bottom: -8px;
    left: 5%;
    width: 90%;
    height: 8px;
    background: linear-gradient(180deg, #1a2a4a, #0a1a3a);
    border-radius: 0 0 4px 4px;
    transform: rotateX(90deg);
    transform-origin: top;
  }

  &.active {
    border-color: #00ff88;
    box-shadow: 0 0 20px rgba(0, 255, 136, 0.4), 0 12px 24px rgba(0, 0, 0, 0.5);
  }
}

.ws-body {
  position: relative;
  width: 100%;
  height: 55px;
}

.ws-screen {
  width: 35px;
  height: 20px;
  background: #0a0a1a;
  border: 2px solid #333;
  border-radius: 3px;
  margin: 0 auto 4px;
}

.robot-arm {
  position: relative;
  width: 25px;
  height: 28px;
  margin: 0 auto;

  &.working .arm-segment {
    animation: armWork 0.8s infinite;
  }
}

.arm-base {
  width: 18px;
  height: 6px;
  background: #666;
  border-radius: 2px;
  margin: 0 auto;
}

.arm-segment {
  width: 5px;
  height: 16px;
  background: linear-gradient(90deg, #f5a623, #e8961e);
  margin: 0 auto;
  transform-origin: bottom center;
  border-radius: 2px;
}

.arm-end {
  width: 10px;
  height: 5px;
  background: #888;
  margin: 0 auto;
  border-radius: 2px;
}

@keyframes armWork {
  0%, 100% { transform: rotate(-20deg); }
  50% { transform: rotate(20deg); }
}

.ws-label {
  color: #888;
  font-size: 9px;
  text-align: center;
  margin-top: 3px;
}

.scanner-station {
  position: absolute;
  left: 66%;
  top: 45%;

  &.scanning {
    .scanner-device {
      box-shadow: 0 0 20px rgba(0, 255, 136, 0.5);
    }
  }
}

.scanner-device {
  width: 35px;
  height: 45px;
  background: linear-gradient(180deg, #3a4a6a 0%, #2a3a5a 100%);
  border-radius: 6px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.scanner-light {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #444;
  transition: all 0.3s;

  &.active {
    background: #00ff88;
    box-shadow: 0 0 15px #00ff88;
    animation: scanPulse 0.4s infinite;
  }
}

.scanner-beam {
  position: absolute;
  bottom: -25px;
  left: 50%;
  width: 2px;
  height: 25px;
  background: linear-gradient(180deg, #00ff88, transparent);
  transform: translateX(-50%);
}

@keyframes scanPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.3); }
}

.scanner-label {
  text-align: center;
  color: #888;
  font-size: 9px;
  margin-top: 5px;
}

.conveyor-section {
  position: absolute;
  left: 18%;
  top: 88%;
  width: 55%;
}

.conveyor-belt {
  position: relative;
  height: 16px;
  margin-bottom: 8px;

  &.belt-1 { width: 100%; }
  &.belt-2 { width: 60%; margin-left: 20%; }
}

.belt-body {
  width: 100%;
  height: 100%;
  background: linear-gradient(90deg, #3a3a5a, #2a2a4a, #3a3a5a);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  overflow: hidden;
}

.belt-roller {
  width: 6px;
  height: 6px;
  background: #5a5a7a;
  border-radius: 50%;
  animation: rollerSpin 0.4s linear infinite;
}

@keyframes rollerSpin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.conveyor-product {
  position: absolute;
  top: -8px;
  transition: left 0.08s linear;
}

.product-box {
  width: 28px;
  height: 22px;
  border-radius: 3px;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.4);
  position: relative;
  transform-style: preserve-3d;

  &.product-ac {
    background: linear-gradient(135deg, #ff6b6b 0%, #ee5a5a 100%);
  }

  &.product-ws {
    background: linear-gradient(135deg, #4ecdc4 0%, #3dbdb5 100%);
  }

  &.product-fr {
    background: linear-gradient(135deg, #a8e6cf 0%, #88d4b8 100%);
  }

  &::before {
    content: "";
    position: absolute;
    bottom: -3px;
    left: 10%;
    width: 80%;
    height: 3px;
    background: linear-gradient(180deg, rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.5));
    border-radius: 0 0 2px 2px;
    transform: rotateX(90deg);
    transform-origin: top;
  }

  &::after {
    content: "";
    position: absolute;
    top: 3px;
    left: 3px;
    right: 3px;
    height: 2px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 1px;
  }

  &.small { width: 22px; height: 18px; }
  &.tiny { width: 14px; height: 12px; }
}

.agv-container {
  position: absolute;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.agv {
  position: absolute;
  transition: all 0.08s linear;
  z-index: 20;

  &.moving .agv-body {
    animation: agvBounce 0.25s infinite;
  }
}

.agv-body {
  width: 45px;
  height: 28px;
  background: linear-gradient(135deg, #4a90d9 0%, #3a7bc8 100%);
  border-radius: 5px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-style: preserve-3d;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2);

  &::before {
    content: "";
    position: absolute;
    bottom: -4px;
    left: 10%;
    width: 80%;
    height: 4px;
    background: linear-gradient(180deg, #3a7bc8, #2a6ab8);
    border-radius: 0 0 3px 3px;
    transform: rotateX(90deg);
    transform-origin: top;
  }
}

.agv-light {
  position: absolute;
  top: -3px;
  right: -3px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #555;

  &.running {
    background: #00ff88;
    box-shadow: 0 0 8px #00ff88;
    animation: lightBlink 0.4s infinite;
  }

  &.idle { background: #ffaa00; }
  &.fault { background: #ff4444; }
}

@keyframes lightBlink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

@keyframes agvBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

.agv-label {
  color: white;
  font-size: 9px;
  font-weight: bold;
}

.agv-cargo {
  position: absolute;
  top: -18px;
  left: 50%;
  transform: translateX(-50%);
}

.lift-area {
  position: absolute;
  right: 12%;
  top: 25%;
  width: 60px;
}

.lift-building {
  width: 50px;
  height: 180px;
  background: linear-gradient(180deg, #2a3a5a 0%, #1e2d4a 100%);
  border: 2px solid #3a4a6a;
  border-radius: 6px;
  margin: 0 auto;
  position: relative;
  transform-style: preserve-3d;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1);

  &::before {
    content: "";
    position: absolute;
    bottom: -10px;
    left: 5%;
    width: 90%;
    height: 10px;
    background: linear-gradient(180deg, #1a2a4a, #0a1a3a);
    border-radius: 0 0 4px 4px;
    transform: rotateX(90deg);
    transform-origin: top;
  }

  &::after {
    content: "";
    position: absolute;
    right: -8px;
    top: 5%;
    width: 8px;
    height: 90%;
    background: linear-gradient(90deg, #2a3a5a, #1a2a4a);
    border-radius: 0 4px 4px 0;
    transform: rotateY(90deg);
    transform-origin: left;
  }
}

.lift-shaft {
  width: 35px;
  height: 150px;
  background: #0a0a1a;
  margin: 8px auto;
  position: relative;
  border-radius: 3px;
  overflow: hidden;
  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.8);
}

.lift-platform {
  position: absolute;
  width: 100%;
  height: 25px;
  background: linear-gradient(90deg, #4a5a7a, #5a6a8a, #4a5a7a);
  border-radius: 3px;
  transition: bottom 0.1s linear;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.5);
}

.lift-label {
  text-align: center;
  color: #888;
  font-size: 10px;
  margin-top: 6px;
}

.warehouse-zone {
  right: 2%;
  top: 25%;
  width: 18%;
  height: 50%;
}

.rack-system {
  display: flex;
  gap: 10px;
  justify-content: center;
  margin-top: 12px;
  flex-wrap: wrap;
}

.rack {
  width: 45px;
  background: linear-gradient(180deg, #3a4a6a 0%, #2a3a5a 100%);
  border-radius: 4px;
  padding: 4px;
  border: 1px solid #4a5a7a;
  transform-style: preserve-3d;
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  position: relative;

  &::before {
    content: "";
    position: absolute;
    bottom: -6px;
    left: 10%;
    width: 80%;
    height: 6px;
    background: linear-gradient(180deg, #2a3a5a, #1a2a4a);
    border-radius: 0 0 3px 3px;
    transform: rotateX(90deg);
    transform-origin: top;
  }

  &.occupied {
    border-color: #00d4ff;
    box-shadow: 0 0 12px rgba(0, 212, 255, 0.4), 0 8px 16px rgba(0, 0, 0, 0.5);
  }
}

.rack-level {
  display: flex;
  gap: 2px;
  margin-bottom: 2px;
}

.rack-slot {
  width: 18px;
  height: 18px;
  background: #1a2a3a;
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;

  &.filled { background: #2a3a4a; }
}

.rack-label {
  color: #666;
  font-size: 8px;
  text-align: center;
  margin-top: 3px;
}

.rack.placing {
  animation: rackPulse 0.5s infinite;
  border-color: #00ff88;
  box-shadow: 0 0 15px rgba(0, 255, 136, 0.5);
}

@keyframes rackPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.warehouse-agv {
  position: absolute;
  transition: all 0.08s linear;
  z-index: 25;

  &.moving .agv-body {
    animation: agvBounce 0.25s infinite;
  }
}

.small-agv {
  width: 38px;
  height: 24px;
}

.flow-steps {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex-wrap: wrap;
}

.flow-step {
  display: flex;
  align-items: center;
  gap: 6px;

  .step-icon {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #e0e0e0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 600;
    color: #666;
    transition: all 0.3s;
  }

  .step-label {
    font-size: 11px;
    color: #666;
  }

  &.active {
    .step-icon { background: #1890ff; color: #fff; }
    .step-label { color: #1890ff; font-weight: 500; }
  }

  &.completed {
    .step-icon { background: #52c41a; color: #fff; }
    .step-label { color: #52c41a; }
  }

  .step-arrow {
    color: #ccc;
    margin: 0 2px;
    font-size: 12px;
  }
}
</style>
