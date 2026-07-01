<template>
  <div class="monitor page-container">
    <a-divider orientation="left">PLC控制器</a-divider>
    <div class="device-grid">
      <div
        v-for="plc in deviceStore.plcList"
        :key="plc.id"
        class="device-card plc-card"
        :class="`status-${plc.status}`"
        @click="selectPlc(plc)"
      >
        <div class="card-header">
          <div class="card-status-bar"></div>
          <div class="card-info">
            <div class="card-name">{{ plc.name }}</div>
            <div class="card-meta">{{ plc.model }} · {{ plc.ip }}</div>
          </div>
          <a-tag :color="statusColor(plc.status)" size="small">{{ statusLabel(plc.status) }}</a-tag>
        </div>
        <div class="sub-list">
          <div v-for="sub in plc.subDevices" :key="sub.id" class="sub-row">
            <span class="sub-dot" :class="`dot-${sub.status}`"></span>
            <span class="sub-name">{{ sub.name }}</span>
            <span class="sub-type">{{ sub.type }}</span>
          </div>
        </div>
        <div class="card-footer">
          {{ plc.subDevices.length }} 从设备 · {{ formatTime(plc.lastUpdate) }}
        </div>
      </div>
    </div>

    <a-divider orientation="left">独立IP设备</a-divider>
    <div class="device-grid">
      <div
        v-for="dev in deviceStore.ipList"
        :key="dev.id"
        class="device-card ip-card"
        :class="`status-${dev.status}`"
        @click="selectIpDevice(dev)"
      >
        <div class="card-header">
          <div class="card-status-bar"></div>
          <div class="card-info">
            <div class="card-name">{{ dev.name }}</div>
            <div class="card-meta">{{ dev.vendor }} · {{ dev.ip }}:{{ dev.port }}</div>
          </div>
          <a-tag :color="statusColor(dev.status)" size="small">{{ statusLabel(dev.status) }}</a-tag>
        </div>
        <div class="tag-preview">
          <div v-for="tag in dev.tags.slice(0, 4)" :key="tag.name" class="tag-row">
            <span class="tag-name">{{ tagLabel(tag.name) }}</span>
            <span class="tag-value">{{ formatTagValue(tag) }}</span>
          </div>
        </div>
        <div class="card-footer">
          {{ dev.protocol }} · {{ formatTime(dev.lastUpdate) }}
        </div>
      </div>
    </div>

    <a-drawer
      v-model:open="drawerVisible"
      :title="drawerTitle"
      :width="520"
      placement="right"
    >
      <template v-if="selectedPlc">
        <div class="detail-section">
          <h4>PLC信息</h4>
          <a-descriptions :column="1" bordered size="small">
            <a-descriptions-item label="名称">{{ selectedPlc.name }}</a-descriptions-item>
            <a-descriptions-item label="型号">{{ selectedPlc.model }}</a-descriptions-item>
            <a-descriptions-item label="IP地址">{{ selectedPlc.ip }}</a-descriptions-item>
            <a-descriptions-item label="协议">{{ selectedPlc.protocol }}</a-descriptions-item>
            <a-descriptions-item label="Rack/Slot">{{ selectedPlc.rack }}/{{ selectedPlc.slot }}</a-descriptions-item>
            <a-descriptions-item label="状态">
              <a-tag :color="statusColor(selectedPlc.status)">{{ statusLabel(selectedPlc.status) }}</a-tag>
            </a-descriptions-item>
          </a-descriptions>
        </div>
        <div class="detail-section">
          <h4>从设备 ({{ selectedPlc.subDevices.length }})</h4>
          <div v-for="sub in selectedPlc.subDevices" :key="sub.id" class="sub-detail-card">
            <div class="sub-detail-header">
              <span class="sub-dot" :class="`dot-${sub.status}`"></span>
              <span class="sub-detail-name">{{ sub.name }}</span>
              <a-tag :color="statusColor(sub.status)" size="small">{{ statusLabel(sub.status) }}</a-tag>
            </div>
            <div class="sub-detail-tags">
              <div v-for="tag in sub.tags" :key="tag.name" class="detail-tag-row">
                <span class="dt-name">{{ tagLabel(tag.name) }}</span>
                <span class="dt-addr">{{ tag.address }}</span>
                <span class="dt-val" :class="`quality-${tag.quality}`">{{ formatTagValue(tag) }}</span>
              </div>
            </div>
          </div>
        </div>
      </template>

      <template v-if="selectedIpDev">
        <div class="detail-section">
          <h4>设备信息</h4>
          <a-descriptions :column="1" bordered size="small">
            <a-descriptions-item label="名称">{{ selectedIpDev.name }}</a-descriptions-item>
            <a-descriptions-item label="类型">{{ selectedIpDev.type }}</a-descriptions-item>
            <a-descriptions-item label="厂商">{{ selectedIpDev.vendor }}</a-descriptions-item>
            <a-descriptions-item label="固件">{{ selectedIpDev.firmware }}</a-descriptions-item>
            <a-descriptions-item label="IP:Port">{{ selectedIpDev.ip }}:{{ selectedIpDev.port }}</a-descriptions-item>
            <a-descriptions-item label="协议">{{ selectedIpDev.protocol }}</a-descriptions-item>
            <a-descriptions-item label="状态">
              <a-tag :color="statusColor(selectedIpDev.status)">{{ statusLabel(selectedIpDev.status) }}</a-tag>
            </a-descriptions-item>
          </a-descriptions>
        </div>
        <div class="detail-section">
          <h4>Tag数据 ({{ selectedIpDev.tags.length }})</h4>
          <div v-for="tag in selectedIpDev.tags" :key="tag.name" class="detail-tag-row">
            <span class="dt-name">{{ tagLabel(tag.name) }}</span>
            <span class="dt-addr">{{ tag.address }}</span>
            <span class="dt-val" :class="`quality-${tag.quality}`">{{ formatTagValue(tag) }}</span>
          </div>
        </div>
      </template>
    </a-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import { useDeviceStore } from "@/store/modules/device";
import type { PLCController, IPDevice, PLCTag } from "@/data";
import dayjs from "dayjs";

const deviceStore = useDeviceStore();
const drawerVisible = ref(false);
const selectedPlc = ref<PLCController | null>(null);
const selectedIpDev = ref<IPDevice | null>(null);
const drawerTitle = ref("");

function statusColor(status: string) {
  const map: Record<string, string> = { running: "success", stopped: "default", fault: "error" };
  return map[status] || "default";
}

function statusLabel(status: string) {
  const map: Record<string, string> = { running: "运行", stopped: "停止", fault: "故障" };
  return map[status] || status;
}

function tagLabel(name: string) {
  const map: Record<string, string> = {
    Run_Status: "运行状态", Speed: "转速", Temperature: "温度", Pressure: "压力",
    Counter: "计数", ErrorCode: "错误码", Spindle_Load: "主轴负载", Feed_Rate: "进给速率",
    Mold_Temp: "模具温度", Injection_Pressure: "注射压力", Axis1_Angle: "轴1角度",
    Axis2_Angle: "轴2角度", Axis3_Angle: "轴3角度", Weld_Current: "焊接电流",
    Weld_Voltage: "焊接电压", Robot_Error: "机器人错误", Cycle_Count: "循环计数",
    Battery_Level: "电量", Position_X: "X坐标", Position_Y: "Y坐标",
    Mission_Status: "任务状态", Pick_Count: "拾取计数", Error_Code: "错误码",
    Z_Axis_Height: "Z轴高度", Inspect_Result: "检测结果", NG_Count: "NG计数",
    OK_Count: "OK计数", Camera_Exposure: "相机曝光", Match_Score: "匹配分数",
  };
  return map[name] || name;
}

function formatTagValue(tag: PLCTag) {
  if (tag.dataType === "BOOL") return tag.value ? "ON" : "OFF";
  if (tag.dataType === "REAL") return `${(tag.value as number).toFixed(1)}`;
  return String(tag.value);
}

function formatTime(ts: number) {
  return dayjs(ts).format("HH:mm:ss");
}

function selectPlc(plc: PLCController) {
  selectedPlc.value = plc;
  selectedIpDev.value = null;
  drawerTitle.value = plc.name;
  drawerVisible.value = true;
}

function selectIpDevice(dev: IPDevice) {
  selectedIpDev.value = dev;
  selectedPlc.value = null;
  drawerTitle.value = dev.name;
  drawerVisible.value = true;
}
</script>

<style scoped lang="scss">
.device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.device-card {
  background: #fff;
  border-radius: 4px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  border-left: 4px solid transparent;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.03), 0 1px 6px -1px rgba(0, 0, 0, 0.02);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 3px 6px -4px rgba(0, 0, 0, 0.12), 0 6px 16px 0 rgba(0, 0, 0, 0.08);
  }

  &.status-running { border-left-color: var(--success-color); }
  &.status-stopped { border-left-color: var(--info-color); }
  &.status-fault { border-left-color: var(--danger-color); }

  &.ip-card {
    border-left-style: dashed;
  }
}

.card-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
}

.card-status-bar {
  width: 4px;
  height: 32px;
  border-radius: 2px;
  flex-shrink: 0;
}

.status-running .card-status-bar { background: var(--success-color); }
.status-stopped .card-status-bar { background: var(--info-color); }
.status-fault .card-status-bar { background: var(--danger-color); }

.card-info {
  flex: 1;

  .card-name {
    font-size: 14px;
    font-weight: 500;
    color: #262626;
  }

  .card-meta {
    font-size: 12px;
    color: #8c8c8c;
    margin-top: 2px;
  }
}

.sub-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 10px;
}

.sub-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: #fafafa;
  border-radius: 3px;
  font-size: 12px;

  .sub-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    flex-shrink: 0;

    &.dot-running { background: var(--success-color); }
    &.dot-stopped { background: var(--info-color); }
    &.dot-fault { background: var(--danger-color); }
  }

  .sub-name { color: #595959; }
  .sub-type { color: #bfbfbf; font-size: 11px; }
}

.tag-preview {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 10px;
}

.tag-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 8px;
  background: #fafafa;
  border-radius: 3px;
  font-size: 12px;

  .tag-name { color: #8c8c8c; }
  .tag-value { font-weight: 500; color: #262626; font-variant-numeric: tabular-nums; }
}

.card-footer {
  font-size: 12px;
  color: #bfbfbf;
  text-align: right;
}

.detail-section {
  margin-bottom: 24px;

  h4 {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 12px;
    color: #262626;
  }
}

.sub-detail-card {
  background: #fafafa;
  border-radius: 4px;
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid #f0f0f0;

  .sub-detail-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;

    .sub-detail-name {
      flex: 1;
      font-weight: 500;
      font-size: 13px;
    }
  }
}

.sub-detail-tags {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-tag-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 0;
  font-size: 12px;
  border-bottom: 1px solid #f5f5f5;

  &:last-child { border-bottom: none; }

  .dt-name { width: 100px; color: #595959; }
  .dt-addr { width: 120px; color: #bfbfbf; font-family: monospace; font-size: 11px; }
  .dt-val { flex: 1; font-weight: 500; text-align: right; }

  .quality-bad { color: var(--danger-color); }
  .quality-uncertain { color: var(--warning-color); }
}
</style>
