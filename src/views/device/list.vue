<template>
  <div class="device-list page-container">
    <a-tabs v-model:activeKey="activeTab">
      <a-tab-pane key="plc" :tab="`PLC控制器 (${deviceStore.plcList.length})`">
        <a-card>
          <div class="card-header">
            <a-input
              v-model:value="searchText"
              placeholder="搜索名称/IP/型号"
              allow-clear
              style="width: 260px"
            >
              <template #prefix><SearchOutlined /></template>
            </a-input>
            <a-button type="primary" @click="handleAddPlc">
              <template #icon><PlusOutlined /></template>
              添加PLC
            </a-button>
          </div>
          <div class="plc-list">
            <div v-for="plc in filteredPlcList" :key="plc.id" class="plc-card">
              <div class="plc-header">
                <div class="plc-info">
                  <div class="plc-name">{{ plc.name }}</div>
                  <div class="plc-meta">{{ plc.model }} · {{ plc.ip }} · {{ plc.protocol }}</div>
                </div>
                <a-tag :color="statusColor(plc.status)">{{ statusLabel(plc.status) }}</a-tag>
              </div>
              <div class="plc-detail">
                <span>Rack/Slot: {{ plc.rack }}/{{ plc.slot }}</span>
                <span>从设备: {{ plc.subDevices.length }} 台</span>
                <span>更新: {{ formatTime(plc.lastUpdate) }}</span>
              </div>
              <div class="sub-device-grid">
                <div v-for="sub in plc.subDevices" :key="sub.id" class="sub-item">
                  <span class="sub-dot" :class="`dot-${sub.status}`"></span>
                  <span class="sub-name">{{ sub.name }}</span>
                  <span class="sub-type">{{ sub.type }}</span>
                  <span class="sub-io">{{ sub.ioAddress }}</span>
                  <a-tag :color="statusColor(sub.status)" size="small">{{ statusLabel(sub.status) }}</a-tag>
                </div>
              </div>
            </div>
          </div>
        </a-card>
      </a-tab-pane>

      <a-tab-pane key="ip" :tab="`独立IP设备 (${deviceStore.ipList.length})`">
        <a-card>
          <div class="card-header">
            <a-input
              v-model:value="searchTextIp"
              placeholder="搜索名称/IP/协议"
              allow-clear
              style="width: 260px"
            >
              <template #prefix><SearchOutlined /></template>
            </a-input>
            <a-button type="primary" @click="handleAddDevice">
              <template #icon><PlusOutlined /></template>
              添加设备
            </a-button>
          </div>
          <div class="plc-list">
            <div v-for="dev in filteredIpList" :key="dev.id" class="plc-card ip-card">
              <div class="plc-header">
                <div class="plc-info">
                  <div class="plc-name">
                    {{ dev.name }}
                    <a-tag color="blue" size="small" style="margin-left: 8px">独立设备</a-tag>
                  </div>
                  <div class="plc-meta">{{ dev.vendor }} · {{ dev.firmware }}</div>
                </div>
                <a-tag :color="statusColor(dev.status)">{{ statusLabel(dev.status) }}</a-tag>
              </div>
              <div class="plc-detail">
                <span>IP: {{ dev.ip }}:{{ dev.port }}</span>
                <span>协议: {{ dev.protocol }}</span>
                <span>Tag数: {{ dev.tags.length }}</span>
                <span>更新: {{ formatTime(dev.lastUpdate) }}</span>
              </div>
              <div class="sub-device-grid">
                <div v-for="tag in dev.tags.slice(0, 6)" :key="tag.name" class="sub-item">
                  <span class="sub-name">{{ tagLabel(tag.name) }}</span>
                  <span class="sub-type" style="font-family: monospace; font-size: 11px">{{ tag.address }}</span>
                  <span class="sub-io">{{ tag.dataType }}</span>
                  <span class="tag-val">{{ formatTagValue(tag) }}</span>
                </div>
              </div>
            </div>
          </div>
        </a-card>
      </a-tab-pane>
    </a-tabs>

    <!-- 添加PLC模态框 -->
    <a-modal v-model:open="plcModalVisible" title="添加PLC控制器" @ok="handlePlcSubmit" width="500px">
      <a-form :model="plcForm" :label-col="{ span: 6 }">
        <a-form-item label="设备名称" required>
          <a-input v-model:value="plcForm.name" placeholder="请输入PLC名称" />
        </a-form-item>
        <a-form-item label="设备型号" required>
          <a-input v-model:value="plcForm.model" placeholder="如: 西门子 S7-1500" />
        </a-form-item>
        <a-form-item label="IP地址" required>
          <a-input v-model:value="plcForm.ip" placeholder="如: 192.168.1.10" />
        </a-form-item>
        <a-form-item label="通信协议">
          <a-select v-model:value="plcForm.protocol" :options="protocolOptions" />
        </a-form-item>
        <a-form-item label="Rack">
          <a-input v-model:value="plcForm.rack" placeholder="0" />
        </a-form-item>
        <a-form-item label="Slot">
          <a-input v-model:value="plcForm.slot" placeholder="1" />
        </a-form-item>
      </a-form>
    </a-modal>

    <!-- 添加独立设备模态框 -->
    <a-modal v-model:open="deviceModalVisible" title="添加独立设备" @ok="handleDeviceSubmit" width="500px">
      <a-form :model="deviceForm" :label-col="{ span: 6 }">
        <a-form-item label="设备名称" required>
          <a-input v-model:value="deviceForm.name" placeholder="请输入设备名称" />
        </a-form-item>
        <a-form-item label="设备类型">
          <a-select v-model:value="deviceForm.type" :options="deviceTypeOptions" placeholder="请选择设备类型" />
        </a-form-item>
        <a-form-item label="IP地址" required>
          <a-input v-model:value="deviceForm.ip" placeholder="如: 192.168.2.10" />
        </a-form-item>
        <a-form-item label="端口号">
          <a-input-number v-model:value="deviceForm.port" :min="1" :max="65535" style="width: 100%" />
        </a-form-item>
        <a-form-item label="通信协议">
          <a-select v-model:value="deviceForm.protocol" :options="protocolOptions" />
        </a-form-item>
        <a-form-item label="厂商">
          <a-input v-model:value="deviceForm.vendor" placeholder="如: FANUC, 西门子" />
        </a-form-item>
        <a-form-item label="固件版本">
          <a-input v-model:value="deviceForm.firmware" placeholder="如: v3.2" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { SearchOutlined, PlusOutlined } from "@ant-design/icons-vue";
import { useDeviceStore } from "@/store/modules/device";
import { message } from "ant-design-vue";
import type { PLCTag } from "@/data";
import dayjs from "dayjs";

const deviceStore = useDeviceStore();
const activeTab = ref("plc");
const searchText = ref("");
const searchTextIp = ref("");

// 模态框状态
const plcModalVisible = ref(false);
const deviceModalVisible = ref(false);
const plcForm = ref({
  name: "",
  model: "",
  ip: "",
  protocol: "Profinet",
  rack: "0",
  slot: "1",
});
const deviceForm = ref({
  name: "",
  type: "",
  ip: "",
  port: 502,
  protocol: "Modbus TCP",
  vendor: "",
  firmware: "",
});

const protocolOptions = [
  { label: "Profinet", value: "Profinet" },
  { label: "Modbus TCP", value: "Modbus TCP" },
  { label: "EtherNet/IP", value: "EtherNet/IP" },
  { label: "OPC UA", value: "OPC UA" },
  { label: "S7 Protocol", value: "S7 Protocol" },
];

const deviceTypeOptions = [
  { label: "PLC", value: "PLC" },
  { label: "机器人", value: "机器人" },
  { label: "AGV", value: "AGV" },
  { label: "视觉系统", value: "视觉系统" },
  { label: "变频器", value: "变频器" },
  { label: "传感器", value: "传感器" },
];

const filteredPlcList = computed(() => {
  if (!searchText.value) return deviceStore.plcList;
  const s = searchText.value.toLowerCase();
  return deviceStore.plcList.filter(
    (p) =>
      p.name.toLowerCase().includes(s) ||
      p.ip.includes(s) ||
      p.model.toLowerCase().includes(s)
  );
});

const filteredIpList = computed(() => {
  if (!searchTextIp.value) return deviceStore.ipList;
  const s = searchTextIp.value.toLowerCase();
  return deviceStore.ipList.filter(
    (d) =>
      d.name.toLowerCase().includes(s) ||
      d.ip.includes(s) ||
      d.protocol.toLowerCase().includes(s)
  );
});

function statusColor(status: string) {
  const map: Record<string, string> = { running: "success", stopped: "default", fault: "error" };
  return map[status] || "default";
}

function statusLabel(status: string) {
  const map: Record<string, string> = { running: "运行", stopped: "停止", fault: "故障" };
  return map[status] || status;
}

function formatTime(ts: number) {
  return dayjs(ts).format("MM-DD HH:mm:ss");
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

function handleAddPlc() {
  plcForm.value = { name: "", model: "", ip: "", protocol: "Profinet", rack: "0", slot: "1" };
  plcModalVisible.value = true;
}

function handleAddDevice() {
  deviceForm.value = { name: "", type: "", ip: "", port: 502, protocol: "Modbus TCP", vendor: "", firmware: "" };
  deviceModalVisible.value = true;
}

function handlePlcSubmit() {
  if (!plcForm.value.name || !plcForm.value.ip) {
    message.warning("请填写设备名称和IP地址");
    return;
  }
  message.success(`PLC ${plcForm.value.name} 添加成功`);
  plcModalVisible.value = false;
}

function handleDeviceSubmit() {
  if (!deviceForm.value.name || !deviceForm.value.ip) {
    message.warning("请填写设备名称和IP地址");
    return;
  }
  message.success(`设备 ${deviceForm.value.name} 添加成功`);
  deviceModalVisible.value = false;
}
</script>

<style scoped lang="scss">
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.plc-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.plc-card {
  background: #fafafa;
  border-radius: 6px;
  padding: 16px;
  border: 1px solid #f0f0f0;

  &.ip-card {
    border-color: #d6e4ff;
    background: #f0f5ff;
  }
}

.plc-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;

  .plc-name {
    font-size: 15px;
    font-weight: 500;
    color: #262626;
  }

  .plc-meta {
    font-size: 12px;
    color: #8c8c8c;
    margin-top: 4px;
  }
}

.plc-detail {
  display: flex;
  gap: 20px;
  font-size: 12px;
  color: #595959;
  margin-bottom: 12px;
}

.sub-device-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 8px;
}

.sub-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: #fff;
  border-radius: 4px;
  font-size: 13px;
  border: 1px solid #f0f0f0;

  .sub-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;

    &.dot-running { background: var(--success-color); }
    &.dot-stopped { background: var(--info-color); }
    &.dot-fault { background: var(--danger-color); }
  }

  .sub-name {
    flex: 1;
    color: #262626;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .sub-type {
    color: #8c8c8c;
    font-size: 12px;
  }

  .sub-io {
    color: #bfbfbf;
    font-size: 11px;
    font-family: monospace;
  }

  .tag-val {
    font-weight: 500;
    font-variant-numeric: tabular-nums;
    color: #262626;
    min-width: 50px;
    text-align: right;
  }
}
</style>
